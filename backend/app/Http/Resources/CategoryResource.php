<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CategoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            // Nombre de formations (seulement si le controller l'a demandé avec withCount)
            'courses_count' => $this->whenCounted('courses'),
        ];
    }
}
