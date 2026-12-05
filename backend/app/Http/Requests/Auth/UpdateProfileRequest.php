<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // la route est déjà protégée par auth:sanctum
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            // L'e-mail doit rester unique, sauf pour l'utilisateur lui-même
            'email' => ['required', 'email', 'max:255', Rule::unique('users')->ignore($this->user()->id)],
            // Changement de mot de passe facultatif : il faut alors le mot de passe actuel
            'current_password' => ['nullable', 'required_with:password', 'current_password:sanctum'],
            'password' => ['nullable', 'confirmed', Password::min(8)],
        ];
    }
}
