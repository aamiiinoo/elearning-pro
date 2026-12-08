<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Profil public d'un formateur (section « Nos formateurs » de l'accueil).
 * Le controller a déjà chargé ses formations publiées (avec catégorie et compteurs) :
 * on calcule ici les totaux, sans nouvelle requête SQL. Jamais d'e-mail.
 */
class InstructorProfileResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $courses = $this->courses;

        // Note moyenne pondérée : somme de toutes les notes / nombre total d'avis
        $reviewsCount = $courses->sum('reviews_count');
        $ratingSum = $courses->sum(fn ($course) => (int) $course->reviews_sum_rating);

        // Spécialité = la catégorie qui revient le plus souvent dans ses formations publiées
        $mainCategory = $courses->groupBy('category_id')
            ->sortByDesc(fn ($group) => $group->count())
            ->first()
            ?->first()
            ?->category;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'avatar_url' => $this->avatarUrl(),
            'main_category' => $mainCategory ? [
                'name' => $mainCategory->name,
                'slug' => $mainCategory->slug,
            ] : null,
            'courses_count' => $courses->count(),
            'students_count' => $courses->sum('enrollments_count'),
            'reviews_count' => $reviewsCount,
            'average_rating' => $reviewsCount > 0 ? round($ratingSum / $reviewsCount, 1) : null,
        ];
    }
}
