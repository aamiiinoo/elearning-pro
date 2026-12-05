<?php

namespace App\Http\Requests\Instructor;

use Illuminate\Foundation\Http\FormRequest;

/** Validation du support PDF d'une leçon. */
class LessonPdfRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // les droits sont vérifiés dans le controller (CoursePolicy)
    }

    public function rules(): array
    {
        return [
            // Uniquement un vrai PDF (le type est lu dans le contenu du fichier), 10 Mo maximum (max en kilo-octets)
            'pdf' => ['required', 'file', 'mimes:pdf', 'max:10240'],
        ];
    }
}
