<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class RejectCourseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            // Le motif est obligatoire : le formateur doit savoir quoi corriger
            'reason' => ['required', 'string', 'min:10', 'max:1000'],
        ];
    }
}
