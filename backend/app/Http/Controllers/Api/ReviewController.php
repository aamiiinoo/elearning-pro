<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReviewRequest;
use App\Http\Resources\ReviewResource;
use App\Models\Course;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class ReviewController extends Controller
{
    /** POST /api/courses/{course}/reviews */
    public function store(ReviewRequest $request, Course $course): JsonResponse
    {
        // [Review::class, $course] : on appelle ReviewPolicy::create($user, $course)
        Gate::authorize('create', [Review::class, $course]);

        // Un seul avis par formation : s'il existe déjà, il faut le modifier
        $alreadyReviewed = Review::where('user_id', $request->user()->id)
            ->where('course_id', $course->id)
            ->exists();

        if ($alreadyReviewed) {
            return response()->json([
                'message' => 'Vous avez déjà laissé un avis sur cette formation. Vous pouvez le modifier.',
            ], 422);
        }

        $review = Review::create([
            ...$request->validated(),
            'user_id' => $request->user()->id,
            'course_id' => $course->id,
        ]);

        return response()->json([
            'message' => 'Merci pour votre avis !',
            'data' => new ReviewResource($review->load('user:id,name')),
        ], 201);
    }

    /** PUT /api/reviews/{review} */
    public function update(ReviewRequest $request, Review $review): JsonResponse
    {
        Gate::authorize('update', $review);

        $review->update($request->validated());

        return response()->json([
            'message' => 'Votre avis a été modifié.',
            'data' => new ReviewResource($review->load('user:id,name')),
        ]);
    }

    /** DELETE /api/reviews/{review} */
    public function destroy(Review $review): JsonResponse
    {
        Gate::authorize('delete', $review);

        $review->delete();

        return response()->json(['message' => 'Avis supprimé.']);
    }
}
