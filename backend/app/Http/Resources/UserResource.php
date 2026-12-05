<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Forme JSON d'un utilisateur : on choisit exactement les champs renvoyés
 * (jamais le mot de passe ni le remember_token).
 */
class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role,
            'is_active' => $this->is_active,
            'created_at' => $this->created_at?->toIso8601String(),
            // Présents seulement si le controller les a calculés (withCount)
            'courses_count' => $this->whenCounted('courses'),
            'enrollments_count' => $this->whenCounted('enrollments'),
        ];
    }
}
