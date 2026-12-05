<?php

namespace App\Http\Requests\Instructor;

use App\Models\Course;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validation commune à la création (POST) et à la modification (PUT) d'une formation.
 * Les droits (propriétaire...) sont vérifiés par la CoursePolicy dans le controller.
 */
class CourseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'min:5', 'max:255'],
            'description' => ['required', 'string', 'min:20', 'max:5000'],
            'level' => ['required', Rule::in(Course::LEVELS)],
            'category_id' => ['required', 'integer', 'exists:categories,id'],
        ];
    }
}
