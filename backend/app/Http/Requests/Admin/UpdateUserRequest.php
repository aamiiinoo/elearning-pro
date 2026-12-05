<?php

namespace App\Http\Requests\Admin;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // route réservée aux admins
    }

    public function rules(): array
    {
        return [
            // "sometimes" : le champ n'est validé que s'il est envoyé
            // (on peut changer seulement le rôle, ou seulement le statut)
            'role' => ['sometimes', Rule::in(User::ROLES)],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
