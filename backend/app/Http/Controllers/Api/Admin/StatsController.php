<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Review;
use App\Models\User;
use App\Services\StatsService;
use Illuminate\Http\JsonResponse;

/** GET /api/admin/stats : statistiques globales de la plateforme. */
class StatsController extends Controller
{
    public function __invoke(StatsService $stats): JsonResponse
    {
        // Nombre d'utilisateurs par rôle en une requête : ['student' => 9, ...]
        $usersByRole = User::selectRaw('role, COUNT(*) as total')->groupBy('role')->pluck('total', 'role');
        $coursesByStatus = Course::selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status');

        $totalEnrollments = Enrollment::count();
        $completed = Enrollment::whereNotNull('completed_at')->count();
        $averageRating = Review::avg('rating');

        // Les 5 formations publiées les plus suivies
        $topCourses = Course::published()
            ->with('instructor:id,name')
            ->withCount('enrollments')
            ->withAvg('reviews', 'rating')
            ->orderByDesc('enrollments_count')
            ->limit(5)
            ->get()
            ->map(fn ($course) => [
                'id' => $course->id,
                'title' => $course->title,
                'slug' => $course->slug,
                'instructor' => $course->instructor->name,
                'students' => $course->enrollments_count,
                'average_rating' => $course->reviews_avg_rating !== null ? round((float) $course->reviews_avg_rating, 1) : null,
            ]);

        // Répartition des formations publiées par catégorie (graphique en anneau)
        $byCategory = Category::withCount(['courses' => fn ($q) => $q->published()])
            ->orderBy('name')
            ->get()
            ->map(fn ($category) => ['name' => $category->name, 'count' => $category->courses_count]);

        return response()->json([
            'data' => [
                'users' => [
                    'total' => (int) $usersByRole->sum(),
                    'students' => (int) ($usersByRole['student'] ?? 0),
                    'instructors' => (int) ($usersByRole['instructor'] ?? 0),
                    'admins' => (int) ($usersByRole['admin'] ?? 0),
                    'inactive' => User::where('is_active', false)->count(),
                ],
                'courses' => [
                    'total' => (int) $coursesByStatus->sum(),
                    'published' => (int) ($coursesByStatus['published'] ?? 0),
                    'pending' => (int) ($coursesByStatus['pending'] ?? 0),
                    'draft' => (int) ($coursesByStatus['draft'] ?? 0),
                    'rejected' => (int) ($coursesByStatus['rejected'] ?? 0),
                ],
                'enrollments' => [
                    'total' => $totalEnrollments,
                    'completed' => $completed,
                    'completion_rate' => $stats->percent($completed, $totalEnrollments),
                ],
                'reviews' => [
                    'total' => Review::count(),
                    'average_rating' => $averageRating !== null ? round((float) $averageRating, 1) : null,
                ],
                'signups_per_month' => $stats->perMonth(
                    User::where('created_at', '>=', $stats->since())->pluck('created_at')
                ),
                'enrollments_per_month' => $stats->perMonth(
                    Enrollment::where('created_at', '>=', $stats->since())->pluck('created_at')
                ),
                'top_courses' => $topCourses,
                'courses_by_category' => $byCategory,
                'recent_activity' => $this->recentActivity(),
            ],
        ]);
    }

    /**
     * Les 8 derniers événements de la plateforme, du plus récent au plus ancien.
     * On prend les 5 derniers de chaque type, on les mélange, on trie par date et on garde les 8 premiers.
     */
    private function recentActivity(): array
    {
        $newUsers = User::where('role', '!=', User::ROLE_ADMIN)->latest()->limit(5)->get()
            ->map(fn ($user) => [
                'type' => 'user',
                'text' => $user->name.' a créé un compte '.($user->isInstructor() ? 'formateur' : 'étudiant'),
                'date' => $user->created_at,
            ]);

        $enrollments = Enrollment::with(['user:id,name', 'course:id,title'])->latest()->limit(5)->get()
            ->map(fn ($enrollment) => [
                'type' => 'enrollment',
                'text' => $enrollment->user->name.' s’est inscrit à « '.$enrollment->course->title.' »',
                'date' => $enrollment->created_at,
            ]);

        $reviews = Review::with(['user:id,name', 'course:id,title'])->latest()->limit(5)->get()
            ->map(fn ($review) => [
                'type' => 'review',
                'text' => $review->user->name.' a donné '.$review->rating.'/5 à « '.$review->course->title.' »',
                'date' => $review->created_at,
            ]);

        $submissions = Course::where('status', Course::STATUS_PENDING)->with('instructor:id,name')
            ->latest('updated_at')->limit(5)->get()
            ->map(fn ($course) => [
                'type' => 'submission',
                'text' => $course->instructor->name.' a envoyé « '.$course->title.' » en validation',
                'date' => $course->updated_at,
            ]);

        return $newUsers->concat($enrollments)->concat($reviews)->concat($submissions)
            ->sortByDesc('date')
            ->take(8)
            ->map(fn ($item) => [...$item, 'date' => $item['date']->toIso8601String()])
            ->values()
            ->all();
    }
}
