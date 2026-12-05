<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Version "programme" d'une leçon : SANS le contenu.
 * C'est ce que voient les visiteurs sur la page d'une formation.
 */
class LessonSummaryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'position' => $this->position,
            'duration_minutes' => $this->duration_minutes,
            'has_video' => ! empty($this->video_url),
            'has_pdf' => $this->pdf_path !== null, // juste l'information, pas le fichier
        ];
    }
}
