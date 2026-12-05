<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Auth\UpdateProfileRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{
    /** POST /api/register : crée le compte et renvoie directement un token. */
    public function register(RegisterRequest $request): JsonResponse
    {
        // validated() = uniquement les champs validés (name, email, password, role)
        $user = User::create($request->validated());

        $token = $user->createToken('api')->plainTextToken;

        return response()->json([
            'message' => 'Votre compte a été créé avec succès.',
            'data' => [
                'token' => $token,
                'user' => new UserResource($user),
            ],
        ], 201);
    }

    /** POST /api/login */
    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->email)->first();

        // Même message si l'e-mail n'existe pas ou si le mot de passe est faux :
        // on ne révèle pas quels e-mails sont inscrits.
        if (! $user || ! Hash::check($request->password, $user->password)) {
            return response()->json([
                'message' => 'Ces identifiants ne correspondent à aucun compte.',
                'errors' => ['email' => ['Ces identifiants ne correspondent à aucun compte.']],
            ], 422);
        }

        // Règle métier : un compte désactivé ne peut pas se connecter
        if (! $user->is_active) {
            return response()->json([
                'message' => 'Votre compte a été désactivé. Contactez un administrateur.',
            ], 403);
        }

        $token = $user->createToken('api')->plainTextToken;

        return response()->json([
            'message' => 'Connexion réussie.',
            'data' => [
                'token' => $token,
                'user' => new UserResource($user),
            ],
        ]);
    }

    /** POST /api/logout : supprime uniquement le token utilisé pour cette requête. */
    public function logout(Request $request): JsonResponse
    {
        $token = $request->user()->currentAccessToken();

        // Un vrai token en base : on le supprime pour qu'il ne soit plus utilisable
        if ($token instanceof PersonalAccessToken) {
            $token->delete();
        }

        return response()->json(['message' => 'Vous êtes déconnecté.']);
    }

    /** GET /api/me : l'utilisateur connecté. */
    public function me(Request $request): UserResource
    {
        return new UserResource($request->user());
    }

    /** PUT /api/me : modifier son nom, son e-mail et éventuellement son mot de passe. */
    public function updateProfile(UpdateProfileRequest $request): JsonResponse
    {
        $user = $request->user();
        $user->name = $request->name;
        $user->email = $request->email;

        // On ne change le mot de passe que s'il a été rempli
        if ($request->filled('password')) {
            $user->password = $request->password; // haché par le cast "hashed"
        }

        $user->save();

        return response()->json([
            'message' => 'Votre profil a été mis à jour.',
            'data' => new UserResource($user),
        ]);
    }
}
