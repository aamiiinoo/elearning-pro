<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Forme JSON d'une formation.
 * Les champs "when..." n'apparaissent que si le controller a chargé les données
 * correspondantes : on évite ainsi les requêtes SQL cachées (N+1).
 */
class CourseResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'description' => $this->description,
            'level' => $this->level,
            'status' => $this->status,
            'rejection_reason' => $this->rejection_reason,
            'cover_url' => $this->coverUrl(),

            // Relations (si chargées avec ->with(...))
            'instructor' => $this->whenLoaded('instructor', fn () => [
                'id' => $this->instructor->id,
                'name' => $this->instructor->name,
            ]),
            'category' => new CategoryResource($this->whenLoaded('category')),
            'lessons' => LessonSummaryResource::collection($this->whenLoaded('lessons')),
            'reviews' => ReviewResource::collection($this->whenLoaded('reviews')),

            // Compteurs et moyennes (si calculés avec withCount / withAvg / withSum)
            'lessons_count' => $this->whenCounted('lessons'),
            'students_count' => $this->whenCounted('enrollments'),
            'reviews_count' => $this->whenCounted('reviews'),
            // (array_key_exists et pas isset : une formation sans avis a une moyenne null,
            //  et on veut quand même renvoyer "average_rating": null)
            'average_rating' => $this->when(
                array_key_exists('reviews_avg_rating', $this->resource->getAttributes()),
                fn () => $this->reviews_avg_rating !== null ? round((float) $this->reviews_avg_rating, 1) : null,
            ),
            'total_duration' => $this->when(
                array_key_exists('lessons_sum_duration_minutes', $this->resource->getAttributes()),
                fn () => (int) $this->lessons_sum_duration_minutes,
            ),

            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
