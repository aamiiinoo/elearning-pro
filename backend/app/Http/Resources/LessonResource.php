<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Version complète d'une leçon, AVEC le contenu.
 * Renvoyée seulement aux personnes autorisées (inscrit, formateur propriétaire, admin).
 */
class LessonResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'course_id' => $this->course_id,
            'title' => $this->title,
            'content' => $this->content,
            'video_url' => $this->video_url,
            // On n'expose jamais le chemin du fichier : le PDF se lit via GET /api/lessons/{id}/pdf
            'has_pdf' => $this->pdf_path !== null,
            'pdf_name' => $this->pdf_name,
            'position' => $this->position,
            'duration_minutes' => $this->duration_minutes,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
