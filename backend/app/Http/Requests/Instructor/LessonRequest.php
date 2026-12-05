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
            // Lien YouTube facultatif (youtube.com/watch?v=..., youtu.be/..., youtube.com/embed/...)
            'video_url' => ['nullable', 'url', 'max:255', 'regex:/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+/i'],
            'duration_minutes' => ['nullable', 'integer', 'min:1', 'max:600'],
        ];
    }

    /** Message plus clair que le message générique de la règle "regex". */
    public function messages(): array
    {
        return [
            'video_url.regex' => 'Le lien de la vidéo doit être une adresse YouTube (youtube.com ou youtu.be).',
        ];
    }
}
