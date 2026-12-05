<?php

namespace App\Http\Controllers\Api\Instructor;

use App\Http\Controllers\Controller;
use App\Http\Requests\Instructor\CourseRequest;
use App\Http\Requests\Instructor\CoverRequest;
use App\Http\Resources\CourseResource;
use App\Http\Resources\ReviewResource;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\LessonCompletion;
use App\Services\ProgressService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;

/**
 * Espace formateur : gestion de SES formations.
 * Toutes les routes passent par le middleware role:instructor,
 * et chaque action vérifie la CoursePolicy (propriétaire sinon 403).
 */
class CourseController extends Controller
{
    /** GET /api/instructor/courses : mes formations (tous statuts). */
    public function index(Request $request): AnonymousResourceCollection
    {
        $courses = $request->user()->courses()
            ->with('category')
            ->withCount(['lessons', 'enrollments', 'reviews'])
            ->withAvg('reviews', 'rating')
            ->when(
                in_array($request->status, ['draft', 'pending', 'published', 'rejected'], true),
                fn ($q) => $q->where('status', $request->status),
            )
            ->latest('updated_at')
            ->paginate(12)
            ->withQueryString();

        return CourseResource::collection($courses);
    }

    /** POST /api/instructor/courses : nouvelle formation, toujours en brouillon. */
    public function store(CourseRequest $request): JsonResponse
    {
        $course = $request->user()->courses()->create([
            ...$request->validated(),       // title, description, level, category_id
            'status' => Course::STATUS_DRAFT,
        ]);

        return response()->json([
            'message' => 'Formation créée en brouillon. Ajoutez maintenant vos leçons.',
            'data' => new CourseResource($course->load('category')),
        ], 201);
    }

    /** GET /api/instructor/courses/{course} : pour l'éditeur. */
    public function show(Course $course): CourseResource
    {
        Gate::authorize('manage', $course);

        $course->load(['category', 'lessons'])
            ->loadCount(['lessons', 'enrollments', 'reviews'])
            ->loadAvg('reviews', 'rating')
            ->loadSum('lessons', 'duration_minutes');

        return new CourseResource($course);
    }

    /** PUT /api/instructor/courses/{course} */
    public function update(CourseRequest $request, Course $course): JsonResponse
    {
        Gate::authorize('update', $course);

        // fill() prépare les changements sans les enregistrer : isDirty() dit si quelque chose a vraiment changé
        $course->fill($request->validated());
        $contentChanged = $course->isDirty(['title', 'description', 'category_id', 'level']);
        $course->save();

        // Formation publiée dont le contenu change : retour en validation
        $backToReview = $contentChanged && $course->sendBackToReviewIfPublished();

        return response()->json([
            'message' => $backToReview
                ? 'Formation mise à jour. Elle repasse en validation avant de revenir dans le catalogue.'
                : 'Formation mise à jour.',
            'data' => new CourseResource($course->load('category')),
        ]);
    }

    /** DELETE /api/instructor/courses/{course} */
    public function destroy(Course $course): JsonResponse
    {
        Gate::authorize('delete', $course);

        // On supprime aussi l'image du disque pour ne pas laisser de fichier orphelin
        if ($course->cover_image) {
            Storage::disk('public')->delete($course->cover_image);
        }

        // Pareil pour les PDF des leçons (les lignes de la base partent en cascade, pas les fichiers)
        $pdfPaths = $course->lessons()->whereNotNull('pdf_path')->pluck('pdf_path')->all();
        Storage::disk(Lesson::PDF_DISK)->delete($pdfPaths);

        $course->delete(); // les leçons, inscriptions et avis partent en cascade

        return response()->json(['message' => 'Formation supprimée.']);
    }

    /** POST /api/instructor/courses/{course}/cover : upload de l'image de couverture. */
    public function uploadCover(CoverRequest $request, Course $course): JsonResponse
    {
        Gate::authorize('update', $course);

        // Enregistre le fichier dans storage/app/public/covers avec un nom unique
        $path = $request->file('cover')->store('covers', 'public');

        // Supprime l'ancienne image si elle existait
        if ($course->cover_image) {
            Storage::disk('public')->delete($course->cover_image);
        }

        $course->update(['cover_image' => $path]);

        return response()->json([
            'message' => 'Image de couverture enregistrée.',
            'data' => new CourseResource($course),
        ]);
    }

    /** POST /api/instructor/courses/{course}/submit : envoi en validation. */
    public function submit(Course $course): JsonResponse
    {
        Gate::authorize('submit', $course);

        // Une formation vide n'a pas de sens : au moins une leçon
        if ($course->lessons()->count() === 0) {
            return response()->json([
                'message' => 'Ajoutez au moins une leçon avant d’envoyer la formation en validation.',
            ], 422);
        }

        $course->update([
            'status' => Course::STATUS_PENDING,
            'rejection_reason' => null, // l'ancien motif de refus n'a plus lieu d'être
        ]);

        return response()->json([
            'message' => 'Formation envoyée en validation. Un administrateur va l’examiner.',
            'data' => new CourseResource($course),
        ]);
    }

    /** GET /api/instructor/courses/{course}/students : inscrits et leur progression. */
    public function students(Course $course, ProgressService $progress): JsonResponse
    {
        Gate::authorize('manage', $course);

        $totalLessons = $course->lessons()->count();

        $enrollments = $course->enrollments()
            ->with('user:id,name,email')
            ->latest()
            ->get();

        // Nombre de leçons terminées par étudiant, en UNE requête groupée
        $completedByUser = LessonCompletion::query()
            ->join('lessons', 'lessons.id', '=', 'lesson_completions.lesson_id')
            ->where('lessons.course_id', $course->id)
            ->groupBy('lesson_completions.user_id')
            ->selectRaw('lesson_completions.user_id, COUNT(*) as total')
            ->pluck('total', 'lesson_completions.user_id');

        // Les avis laissés sur cette formation (le formateur peut les consulter ici)
        $reviews = $course->reviews()->with('user:id,name')->latest()->get();

        $data = $enrollments->map(fn ($enrollment) => [
            'id' => $enrollment->id,
            'user' => [
                'id' => $enrollment->user->id,
                'name' => $enrollment->user->name,
                'email' => $enrollment->user->email,
            ],
            'enrolled_at' => $enrollment->created_at->toIso8601String(),
            'completed_at' => $enrollment->completed_at?->toIso8601String(),
            'progress' => $progress->make((int) ($completedByUser[$enrollment->user_id] ?? 0), $totalLessons),
        ]);

        return response()->json([
            'data' => $data,
            'meta' => [
                'course' => ['id' => $course->id, 'title' => $course->title, 'slug' => $course->slug],
                'total_lessons' => $totalLessons,
            ],
            'reviews' => ReviewResource::collection($reviews),
        ]);
    }
}
