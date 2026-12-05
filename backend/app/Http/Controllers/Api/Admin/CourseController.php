<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\RejectCourseRequest;
use App\Http\Resources\CourseResource;
use App\Models\Course;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** Validation des formations par l'admin. */
class CourseController extends Controller
{
    /** GET /api/admin/courses?status=pending&q=... */
    public function index(Request $request): AnonymousResourceCollection
    {
        $courses = Course::query()
            ->with(['instructor:id,name', 'category'])
            ->withCount(['lessons', 'enrollments'])
            ->when(
                in_array($request->status, ['draft', 'pending', 'published', 'rejected'], true),
                fn ($q) => $q->where('status', $request->status),
            )
            ->when($request->filled('q'), fn ($q) => $q->where('title', 'like', '%'.$request->q.'%'))
            ->latest('updated_at')
            ->paginate(15)
            ->withQueryString();

        return CourseResource::collection($courses);
    }

    /** POST /api/admin/courses/{course}/approve : pending -> published */
    public function approve(Course $course): JsonResponse
    {
        if ($course->status !== Course::STATUS_PENDING) {
            return response()->json(['message' => 'Seule une formation en attente de validation peut être publiée.'], 422);
        }

        $course->update([
            'status' => Course::STATUS_PUBLISHED,
            'rejection_reason' => null,
        ]);

        return response()->json([
            'message' => 'Formation publiée : elle est maintenant visible dans le catalogue.',
            'data' => new CourseResource($course),
        ]);
    }

    /** POST /api/admin/courses/{course}/reject  { "reason": "..." } : pending -> rejected */
    public function reject(RejectCourseRequest $request, Course $course): JsonResponse
    {
        if ($course->status !== Course::STATUS_PENDING) {
            return response()->json(['message' => 'Seule une formation en attente de validation peut être refusée.'], 422);
        }

        $course->update([
            'status' => Course::STATUS_REJECTED,
            'rejection_reason' => $request->reason,
        ]);

        return response()->json([
            'message' => 'Formation refusée. Le formateur verra le motif du refus.',
            'data' => new CourseResource($course),
        ]);
    }
}
