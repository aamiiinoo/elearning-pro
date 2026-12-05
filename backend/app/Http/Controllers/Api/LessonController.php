<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\LessonResource;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\LessonCompletion;
use App\Services\ProgressService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Lecteur de leçon et suivi de la progression. */
class LessonController extends Controller
{
    public function __construct(private ProgressService $progress)
    {
    }

    /**
     * GET /api/lessons/{lesson}
     * Contenu de la leçon + programme de la formation (avec les leçons terminées)
     * + leçon précédente/suivante + progression.
     */
    public function show(Request $request, Lesson $lesson): JsonResponse
    {
        Gate::authorize('view', $lesson);

        $user = $request->user();
        $course = $lesson->course()->with(['lessons', 'instructor:id,name'])->first();
        $lessons = $course->lessons; // déjà triées par position

        // Identifiants des leçons de cette formation terminées par l'utilisateur
        $completedIds = LessonCompletion::where('user_id', $user->id)
            ->whereIn('lesson_id', $lessons->pluck('id'))
            ->pluck('lesson_id');

        // Position de la leçon courante dans la liste, pour trouver ses voisines
        $index = $lessons->search(fn ($item) => $item->id === $lesson->id);
        $enrollment = Enrollment::where('user_id', $user->id)->where('course_id', $course->id)->first();
        $isEnrolled = $enrollment !== null;

        // On retient la dernière leçon ouverte : le tableau de bord étudiant propose de la reprendre
        if ($enrollment) {
            $enrollment->update(['last_lesson_id' => $lesson->id, 'last_accessed_at' => now()]);
        }

        return response()->json([
            'data' => new LessonResource($lesson),
            'course' => [
                'id' => $course->id,
                'title' => $course->title,
                'slug' => $course->slug,
                'instructor' => ['id' => $course->instructor->id, 'name' => $course->instructor->name],
                'lessons' => $lessons->map(fn ($item) => [
                    'id' => $item->id,
                    'title' => $item->title,
                    'position' => $item->position,
                    'duration_minutes' => $item->duration_minutes,
                    'is_completed' => $completedIds->contains($item->id),
                ]),
            ],
            'navigation' => [
                'previous_lesson_id' => $index > 0 ? $lessons[$index - 1]->id : null,
                'next_lesson_id' => $index < $lessons->count() - 1 ? $lessons[$index + 1]->id : null,
            ],
            'is_completed' => $completedIds->contains($lesson->id),
            // Seul un étudiant inscrit peut cocher la leçon (pas le formateur ni l'admin)
            'can_complete' => $user->isStudent() && $isEnrolled,
            'progress' => $isEnrolled ? $this->progress->make($completedIds->count(), $lessons->count()) : null,
        ]);
    }

    /**
     * GET /api/lessons/{lesson}/pdf : renvoie le fichier PDF de la leçon.
     * Mêmes droits que le contenu (LessonPolicy::view) : inscrit, formateur propriétaire ou admin.
     */
    public function pdf(Lesson $lesson): StreamedResponse|JsonResponse
    {
        Gate::authorize('view', $lesson);

        $disk = Storage::disk(Lesson::PDF_DISK);

        if (! $lesson->pdf_path || ! $disk->exists($lesson->pdf_path)) {
            return response()->json(['message' => 'Cette leçon n’a pas de fichier PDF.'], 404);
        }

        // "inline" : le navigateur peut l'afficher directement ; le nom sert si l'on télécharge
        return $disk->response($lesson->pdf_path, $lesson->pdf_name, ['Content-Type' => 'application/pdf'], 'inline');
    }

    /** POST /api/lessons/{lesson}/complete */
    public function complete(Request $request, Lesson $lesson): JsonResponse
    {
        Gate::authorize('complete', $lesson);

        // firstOrCreate : pas de doublon si on clique deux fois
        LessonCompletion::firstOrCreate([
            'user_id' => $request->user()->id,
            'lesson_id' => $lesson->id,
        ]);

        return $this->progressResponse($request, $lesson, 'Leçon marquée comme terminée.');
    }

    /** DELETE /api/lessons/{lesson}/complete : annuler (leçon à revoir). */
    public function uncomplete(Request $request, Lesson $lesson): JsonResponse
    {
        Gate::authorize('complete', $lesson);

        LessonCompletion::where('user_id', $request->user()->id)
            ->where('lesson_id', $lesson->id)
            ->delete();

        return $this->progressResponse($request, $lesson, 'La leçon n’est plus marquée comme terminée.');
    }

    /** Met à jour completed_at puis renvoie la nouvelle progression. */
    private function progressResponse(Request $request, Lesson $lesson, string $message): JsonResponse
    {
        $user = $request->user();
        $enrollment = Enrollment::where('user_id', $user->id)->where('course_id', $lesson->course_id)->firstOrFail();

        $this->progress->syncEnrollment($enrollment);
        $enrollment->refresh();

        return response()->json([
            'message' => $enrollment->completed_at ? 'Félicitations, vous avez terminé cette formation !' : $message,
            'data' => [
                'lesson_id' => $lesson->id,
                'is_completed' => LessonCompletion::where('user_id', $user->id)->where('lesson_id', $lesson->id)->exists(),
                'progress' => $this->progress->forUser($user, $lesson->course),
                'course_completed' => $enrollment->completed_at !== null,
                'completed_at' => $enrollment->completed_at?->toIso8601String(),
            ],
        ]);
    }
}
