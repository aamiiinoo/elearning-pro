<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\FeaturedReviewResource;
use App\Http\Resources\InstructorProfileResource;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Données publiques de la page d'accueil (lecture seule, sans connexion) :
 * chiffres clés, formateurs et avis mis en avant.
 * Uniquement de vraies données de la base, jamais d'e-mail ni d'information privée.
 */
class PlatformController extends Controller
{
    /** GET /api/stats : les chiffres clés de la plateforme. */
    public function stats(): JsonResponse
    {
        // Avis des formations publiées seulement (celles que tout le monde peut voir)
        $reviews = Review::query()->whereHas('course', fn (Builder $query) => $query->published());

        $averageRating = (clone $reviews)->avg('rating');

        return response()->json([
            'data' => [
                // Apprenants = comptes étudiants actifs
                'learners' => User::where('role', User::ROLE_STUDENT)->where('is_active', true)->count(),
                'published_courses' => Course::published()->count(),
                // Formateurs qui ont au moins une formation publiée
                'instructors' => User::where('role', User::ROLE_INSTRUCTOR)
                    ->whereHas('courses', fn (Builder $query) => $query->published())
                    ->count(),
                'enrollments' => Enrollment::count(),
                'completed_enrollments' => Enrollment::whereNotNull('completed_at')->count(),
                'reviews' => (clone $reviews)->count(),
                'average_rating' => $averageRating !== null ? round((float) $averageRating, 1) : null,
            ],
        ]);
    }

    /** GET /api/instructors : les formateurs actifs qui ont au moins une formation publiée. */
    public function instructors(): AnonymousResourceCollection
    {
        $instructors = User::query()
            ->where('role', User::ROLE_INSTRUCTOR)
            ->where('is_active', true)
            ->whereHas('courses', fn (Builder $query) => $query->published())
            // Eager loading : leurs formations publiées, avec catégorie, nombre d'inscrits,
            // nombre d'avis et somme des notes (calculés en SQL, pas de N+1)
            ->with(['courses' => fn ($query) => $query->published()
                ->with('category')
                ->withCount(['enrollments', 'reviews'])
                ->withSum('reviews', 'rating')])
            ->orderBy('name')
            ->get();

        return InstructorProfileResource::collection($instructors);
    }

    /** GET /api/reviews/featured : avis positifs (4 ou 5 étoiles) avec un commentaire. */
    public function featuredReviews(): AnonymousResourceCollection
    {
        $reviews = Review::query()
            ->where('rating', '>=', 4)
            ->whereNotNull('comment')
            ->where('comment', '!=', '')
            ->whereHas('course', fn (Builder $query) => $query->published())
            ->whereHas('user', fn (Builder $query) => $query->where('is_active', true))
            ->with(['user:id,name', 'course:id,title,slug'])
            ->latest()
            ->limit(9)
            ->get();

        return FeaturedReviewResource::collection($reviews);
    }
}
