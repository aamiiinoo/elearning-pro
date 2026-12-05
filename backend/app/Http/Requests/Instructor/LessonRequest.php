<?php

namespace App\Http\Requests\Instructor;

use Illuminate\Foundation\Http\FormRequest;

class LessonRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'min:3', 'max:255'],
            'content' => ['required', 'string', 'min:10'],
            // Lien YouTube facultatif, validé strictement : HTTPS, domaine YouTube et identifiant de 11 caractères.
            // Formes acceptées : youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID, youtube.com/shorts/ID
            'video_url' => [
                'nullable', 'url', 'max:255',
                'regex:/^https:\/\/(www\.|m\.)?(youtube\.com\/(watch\?v=|embed\/|shorts\/)|youtu\.be\/)[A-Za-z0-9_-]{11}([?&#][^\s]*)?$/',
            ],
            'duration_minutes' => ['nullable', 'integer', 'min:1', 'max:600'],
        ];
    }

    /** Message plus clair que le message générique de la règle "regex". */
    public function messages(): array
    {
        return [
            'video_url.regex' => 'Le lien doit être une vidéo YouTube valide, par exemple https://www.youtube.com/watch?v=XXXXXXXXXXX.',
        ];
    }
}
