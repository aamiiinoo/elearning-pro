<?php

namespace App\Http\Controllers\Api\Instructor;

use App\Http\Controllers\Controller;
use App\Http\Requests\Instructor\LessonPdfRequest;
use App\Http\Requests\Instructor\LessonRequest;
use App\Http\Requests\Instructor\ReorderLessonsRequest;
use App\Http\Resources\LessonResource;
use App\Models\Course;
use App\Models\Lesson;
use App\Services\ProgressService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;

/**
 * Leçons d'une formation, gérées par son formateur.
 * Grâce à scopeBindings() dans les routes, une leçon qui n'appartient pas
 * à la formation de l'URL renvoie une 404.
 */
class LessonController extends Controller
{
    public function __construct(private ProgressService $progress)
    {
    }

    /** GET /api/instructor/courses/{course}/lessons (avec le contenu complet). */
    public function index(Course $course): AnonymousResourceCollection
    {
        Gate::authorize('manage', $course);

        return LessonResource::collection($course->lessons);
    }

    /** POST /api/instructor/courses/{course}/lessons : ajoutée à la fin du programme. */
    public function store(LessonRequest $request, Course $course): JsonResponse
    {
        Gate::authorize('update', $course);

        $lesson = $course->lessons()->create([
            ...$request->validated(),
            'position' => (int) $course->lessons()->max('position') + 1,
        ]);

        // Une nouvelle leçon : les étudiants qui avaient fini ne sont plus à 100 %
        $this->progress->syncCourse($course);

        return response()->json([
            'message' => $this->message('Leçon ajoutée.', $course->sendBackToReviewIfPublished()),
            'data' => new LessonResource($lesson),
        ], 201);
    }

    /** PUT /api/instructor/courses/{course}/lessons/{lesson} */
    public function update(LessonRequest $request, Course $course, Lesson $lesson): JsonResponse
    {
        Gate::authorize('update', $course);

        $lesson->fill($request->validated());
        $changed = $lesson->isDirty(); // vrai seulement si un champ a réellement changé
        $lesson->save();

        $backToReview = $changed && $course->sendBackToReviewIfPublished();

        return response()->json([
            'message' => $this->message('Leçon mise à jour.', $backToReview),
            'data' => new LessonResource($lesson),
        ]);
    }

    /** DELETE /api/instructor/courses/{course}/lessons/{lesson} */
    public function destroy(Course $course, Lesson $lesson): JsonResponse
    {
        Gate::authorize('update', $course);

        // On supprime aussi le PDF du disque pour ne pas laisser de fichier orphelin
        if ($lesson->pdf_path) {
            Storage::disk(Lesson::PDF_DISK)->delete($lesson->pdf_path);
        }

        DB::transaction(function () use ($course, $lesson) {
            $lesson->delete();

            // On renumérote les leçons restantes : 1, 2, 3... sans trou
            foreach ($course->lessons()->get() as $index => $remaining) {
                $remaining->update(['position' => $index + 1]);
            }
        });

        $this->progress->syncCourse($course);

        return response()->json([
            'message' => $this->message('Leçon supprimée.', $course->sendBackToReviewIfPublished()),
        ]);
    }

    /** POST /api/instructor/courses/{course}/lessons/{lesson}/pdf : ajoute ou remplace le support PDF. */
    public function uploadPdf(LessonPdfRequest $request, Course $course, Lesson $lesson): JsonResponse
    {
        Gate::authorize('update', $course);

        $file = $request->file('pdf');

        // Rangé dans storage/app/private/lesson-pdfs avec un nom aléatoire (pas d'accès direct par URL)
        $path = $file->store('lesson-pdfs', Lesson::PDF_DISK);

        // Supprime l'ancien PDF s'il y en avait un
        if ($lesson->pdf_path) {
            Storage::disk(Lesson::PDF_DISK)->delete($lesson->pdf_path);
        }

        $lesson->update([
            'pdf_path' => $path,
            'pdf_name' => $file->getClientOriginalName(), // nom choisi par le formateur, pour l'affichage
        ]);

        return response()->json([
            'message' => $this->message('Fichier PDF enregistré.', $course->sendBackToReviewIfPublished()),
            'data' => new LessonResource($lesson),
        ]);
    }

    /** DELETE /api/instructor/courses/{course}/lessons/{lesson}/pdf : retire le support PDF. */
    public function deletePdf(Course $course, Lesson $lesson): JsonResponse
    {
        Gate::authorize('update', $course);

        if (! $lesson->pdf_path) {
            return response()->json(['message' => 'Cette leçon n’a pas de fichier PDF.'], 404);
        }

        Storage::disk(Lesson::PDF_DISK)->delete($lesson->pdf_path);
        $lesson->update(['pdf_path' => null, 'pdf_name' => null]);

        return response()->json([
            'message' => $this->message('Fichier PDF retiré.', $course->sendBackToReviewIfPublished()),
            'data' => new LessonResource($lesson),
        ]);
    }

    /** Ajoute une précision au message quand la formation vient de repasser en validation. */
    private function message(string $text, bool $backToReview): string
    {
        return $backToReview
            ? $text.' La formation repasse en validation avant de revenir dans le catalogue.'
            : $text;
    }

    /** PUT /api/instructor/courses/{course}/lessons/reorder  { "lessons": [ids dans l'ordre] } */
    public function reorder(ReorderLessonsRequest $request, Course $course): AnonymousResourceCollection
    {
        // (les droits ont été vérifiés dans ReorderLessonsRequest::authorize)

        // Transaction : soit toutes les positions changent, soit aucune
        DB::transaction(function () use ($request, $course) {
            foreach ($request->lessons as $index => $lessonId) {
                $course->lessons()->whereKey($lessonId)->update(['position' => $index + 1]);
            }
        });

        return LessonResource::collection($course->lessons()->get())
            ->additional(['message' => 'Ordre des leçons enregistré.']);
    }
}
