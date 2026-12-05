<?php

namespace App\Http\Requests\Auth;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class RegisterRequest extends FormRequest
{
    /** Tout le monde peut s'inscrire. */
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            // "confirmed" : il faut aussi envoyer password_confirmation identique
            'password' => ['required', 'confirmed', Password::min(8)],
            // On ne peut PAS s'inscrire comme admin : seulement étudiant ou formateur
            'role' => ['required', Rule::in([User::ROLE_STUDENT, User::ROLE_INSTRUCTOR])],
        ];
    }
}
