<?php

namespace App\Http\Controllers\Api\Instructor;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Review;
use App\Services\StatsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** GET /api/instructor/stats : tableau de bord du formateur. */
class StatsController extends Controller
{
    public function __invoke(Request $request, StatsService $stats): JsonResponse
    {
        $instructor = $request->user();

        // Mes formations avec leurs compteurs, calculés en SQL
        $courses = Course::where('instructor_id', $instructor->id)
            ->withCount([
                'enrollments',
                'enrollments as completed_count' => fn ($q) => $q->whereNotNull('completed_at'),
                'reviews',
            ])
            ->withAvg('reviews', 'rating')
            ->orderBy('title')
            ->get();

        $courseIds = $courses->pluck('id');

        // Inscriptions à mes formations (pour les totaux et le graphique par mois)
        $enrollments = Enrollment::whereIn('course_id', $courseIds);
        $totalEnrollments = (clone $enrollments)->count();
        $completed = (clone $enrollments)->whereNotNull('completed_at')->count();

        return response()->json([
            'data' => [
                'totals' => [
                    'courses' => $courses->count(),
                    'published' => $courses->where('status', Course::STATUS_PUBLISHED)->count(),
                    'pending' => $courses->where('status', Course::STATUS_PENDING)->count(),
                    'draft' => $courses->where('status', Course::STATUS_DRAFT)->count(),
                    'rejected' => $courses->where('status', Course::STATUS_REJECTED)->count(),
                    // Un même étudiant inscrit à 2 formations ne compte qu'une fois
                    'students' => (clone $enrollments)->distinct()->count('user_id'),
                    'enrollments' => $totalEnrollments,
                    'completed' => $completed,
                    'completion_rate' => $stats->percent($completed, $totalEnrollments),
                    'reviews' => Review::whereIn('course_id', $courseIds)->count(),
                    'average_rating' => ($avg = Review::whereIn('course_id', $courseIds)->avg('rating')) !== null
                        ? round((float) $avg, 1) : null,
                ],
                'enrollments_per_month' => $stats->perMonth(
                    (clone $enrollments)->where('created_at', '>=', $stats->since())->pluck('created_at')
                ),
                'courses' => $courses->map(fn ($course) => [
                    'id' => $course->id,
                    'title' => $course->title,
                    'slug' => $course->slug,
                    'status' => $course->status,
                    'students' => $course->enrollments_count,
                    'completed' => $course->completed_count,
                    'completion_rate' => $stats->percent($course->completed_count, $course->enrollments_count),
                    'reviews' => $course->reviews_count,
                    'average_rating' => $course->reviews_avg_rating !== null ? round((float) $course->reviews_avg_rating, 1) : null,
                ])->values(),
            ],
        ]);
    }
}
