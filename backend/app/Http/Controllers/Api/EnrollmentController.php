<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\EnrollmentResource;
use App\Models\Course;
use App\Models\Enrollment;
use App\Services\ProgressService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Inscriptions de l'étudiant connecté (routes protégées par role:student). */
class EnrollmentController extends Controller
{
    public function __construct(private ProgressService $progress)
    {
    }

    /** GET /api/my/enrollments : mes formations avec leur progression. */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $enrollments = Enrollment::where('user_id', $user->id)
            ->with(['course' => fn ($q) => $q
                ->with(['instructor:id,name', 'category'])
                ->withCount('lessons')
                ->withAvg('reviews', 'rating')
                ->withSum('lessons', 'duration_minutes'),
            ])
            ->latest()
            ->get();

        // Leçons terminées pour toutes les formations en UNE requête (pas de N+1)
        $completed = $this->progress->completedCountsByCourse($user->id, $enrollments->pluck('course_id')->all());

        $data = $enrollments->map(fn (Enrollment $enrollment) => (new EnrollmentResource($enrollment))->withProgress(
            $this->progress->make((int) ($completed[$enrollment->course_id] ?? 0), $enrollment->course->lessons_count)
        ));

        return response()->json(['data' => $data]);
    }

    /** POST /api/courses/{course}/enroll */
    public function store(Request $request, Course $course): JsonResponse
    {
        // On ne peut s'inscrire qu'à une formation publiée (sinon elle est "introuvable")
        if (! $course->isPublished()) {
            return response()->json(['message' => 'Ressource introuvable.'], 404);
        }

        $user = $request->user();

        if ($user->isEnrolledIn($course)) {
            return response()->json(['message' => 'Vous êtes déjà inscrit à cette formation.'], 422);
        }

        $enrollment = Enrollment::create([
            'user_id' => $user->id,
            'course_id' => $course->id,
        ]);

        $lessonsCount = $course->lessons()->count();

        return response()->json([
            'message' => 'Inscription réussie ! Vous pouvez commencer la première leçon.',
            'data' => (new EnrollmentResource($enrollment))->withProgress($this->progress->make(0, $lessonsCount)),
        ], 201);
    }
}
