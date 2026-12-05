<?php

namespace App\Http\Requests\Instructor;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Validator;

/**
 * Corps attendu : { "lessons": [12, 10, 11] }
 * = les identifiants des leçons dans le nouvel ordre.
 */
class ReorderLessonsRequest extends FormRequest
{
    /**
     * On vérifie les droits AVANT la validation : un formateur qui n'est pas
     * propriétaire reçoit une 403 (avec le message de la Policy), pas une 422.
     */
    public function authorize(): bool
    {
        Gate::authorize('update', $this->route('course'));

        return true;
    }

    public function rules(): array
    {
        return [
            'lessons' => ['required', 'array'],
            'lessons.*' => ['integer', 'distinct'],
        ];
    }

    /** Vérification supplémentaire : la liste doit contenir exactement les leçons de la formation. */
    public function after(): array
    {
        return [
            function (Validator $validator) {
                $course = $this->route('course');
                $expected = $course->lessons()->pluck('id')->sort()->values()->all();
                $received = collect($this->input('lessons', []))->map(fn ($id) => (int) $id)->sort()->values()->all();

                if ($expected !== $received) {
                    $validator->errors()->add('lessons', 'La liste doit contenir toutes les leçons de cette formation, une seule fois.');
                }
            },
        ];
    }
}
