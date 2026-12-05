<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CourseResource;
use App\Http\Resources\ReviewResource;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\LessonCompletion;
use App\Models\Review;
use App\Models\User;
use App\Services\ProgressService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;

/**
 * Catalogue public : accessible sans être connecté.
 */
class CourseController extends Controller
{
    /**
     * GET /api/courses
     * Paramètres facultatifs : q (recherche), category (slug), level,
     * sort (recent | popular | rating | title), page, per_page.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Course::published()
            // Eager loading : formateur et catégorie chargés en 2 requêtes au total
            ->with(['instructor:id,name', 'category'])
            // Compteurs et moyennes calculés directement en SQL
            ->withCount(['lessons', 'enrollments', 'reviews'])
            ->withAvg('reviews', 'rating')
            ->withSum('lessons', 'duration_minutes');

        // Recherche dans le titre et la description
        if ($request->filled('q')) {
            $search = '%'.$request->string('q')->trim().'%';
            $query->where(function (Builder $q) use ($search) {
                $q->where('title', 'like', $search)->orWhere('description', 'like', $search);
            });
        }

        // Filtre par catégorie (slug)
        if ($request->filled('category')) {
            $query->whereHas('category', fn (Builder $q) => $q->where('slug', $request->category));
        }

        // Filtre par niveau (on ignore une valeur inconnue)
        if (in_array($request->level, Course::LEVELS, true)) {
            $query->where('level', $request->level);
        }

        // Tri
        match ($request->input('sort', 'recent')) {
            'popular' => $query->orderByDesc('enrollments_count'),
            'rating' => $query->orderByDesc('reviews_avg_rating'),
            'title' => $query->orderBy('title'),
            default => $query->latest(),
        };
        $query->orderBy('id'); // ordre stable entre deux pages

        // Pagination : 9 par page par défaut (grille de 3 colonnes), 50 maximum
        $perPage = min(max((int) $request->input('per_page', 9), 1), 50);

        return CourseResource::collection($query->paginate($perPage)->withQueryString());
    }

    /**
     * GET /api/courses/{slug}
     * Détail + programme (titres des leçons) + note moyenne + avis.
     * Si l'utilisateur envoie son token, on ajoute ses infos personnelles ("viewer").
     */
    public function show(Course $course, ProgressService $progress)
    {
        // Route publique : on lit le token s'il y en a un, sans l'exiger
        $user = auth('sanctum')->user();
        if ($user && ! $user->is_active) {
            $user = null;
        }

        // Une formation non publiée n'est visible que par son formateur ou un admin.
        // Pour les autres, on répond 404 : on ne révèle même pas son existence.
        if (! Gate::forUser($user)->allows('view', $course)) {
            abort(404);
        }

        $course->load([
            'instructor:id,name',
            'category',
            'lessons',
            'reviews' => fn ($q) => $q->with('user:id,name')->latest(),
        ])
            ->loadCount(['lessons', 'enrollments', 'reviews'])
            ->loadAvg('reviews', 'rating')
            ->loadSum('lessons', 'duration_minutes');

        return (new CourseResource($course))->additional([
            'viewer' => $this->viewerData($user, $course, $progress),
        ]);
    }

    /** Informations propres à l'utilisateur connecté (inscription, progression, son avis). */
    private function viewerData(?User $user, Course $course, ProgressService $progress): ?array
    {
        if (! $user) {
            return null;
        }

        $enrollment = Enrollment::where('user_id', $user->id)->where('course_id', $course->id)->first();
        $review = Review::with('user:id,name')->where('user_id', $user->id)->where('course_id', $course->id)->first();

        // Leçons déjà terminées, pour trouver la prochaine leçon à suivre
        $completedIds = LessonCompletion::where('user_id', $user->id)
            ->whereIn('lesson_id', $course->lessons->pluck('id'))
            ->pluck('lesson_id');
        $nextLesson = $course->lessons->first(fn ($lesson) => ! $completedIds->contains($lesson->id))
            ?? $course->lessons->first();

        return [
            'is_enrolled' => $enrollment !== null,
            'is_owner' => $user->id === $course->instructor_id,
            'can_access_content' => $enrollment !== null || $user->isAdmin() || $user->id === $course->instructor_id,
            'can_enroll' => $user->isStudent() && $enrollment === null && $course->isPublished(),
            'can_review' => $user->isStudent() && $enrollment !== null,
            'progress' => $enrollment ? $progress->make($completedIds->count(), $course->lessons->count()) : null,
            'completed_at' => $enrollment?->completed_at?->toIso8601String(),
            'next_lesson_id' => $nextLesson?->id,
            'my_review' => $review ? new ReviewResource($review) : null,
        ];
    }
}
