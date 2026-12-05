<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Une inscription avec sa progression.
 * La progression est calculée par le controller puis passée avec ->withProgress().
 */
class EnrollmentResource extends JsonResource
{
    private ?array $progress = null;

    public function withProgress(array $progress): static
    {
        $this->progress = $progress;

        return $this;
    }

    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'enrolled_at' => $this->created_at?->toIso8601String(),
            'completed_at' => $this->completed_at?->toIso8601String(),
            'is_completed' => $this->completed_at !== null,
            // Dernière leçon ouverte (null si l'étudiant n'a encore rien ouvert)
            'last_lesson_id' => $this->last_lesson_id,
            'last_accessed_at' => $this->last_accessed_at?->toIso8601String(),
            'progress' => $this->progress,
            'course' => new CourseResource($this->whenLoaded('course')),
        ];
    }
}
