<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Avis mis en avant sur l'accueil : note, commentaire, prénom et nom de l'auteur,
 * et la formation concernée. Jamais l'e-mail de l'auteur.
 */
class FeaturedReviewResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'rating' => $this->rating,
            'comment' => $this->comment,
            'author' => ['name' => $this->user->name],
            'course' => [
                'title' => $this->course->title,
                'slug' => $this->course->slug,
            ],
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
