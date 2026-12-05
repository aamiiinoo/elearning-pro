<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // route déjà réservée aux admins par le middleware role:admin
    }

    public function rules(): array
    {
        // En modification, on ignore la catégorie elle-même dans la règle "unique"
        $category = $this->route('category');

        return [
            'name' => ['required', 'string', 'min:2', 'max:100', Rule::unique('categories', 'name')->ignore($category?->id)],
        ];
    }
}
