<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;

/** Gestion des utilisateurs par l'admin (routes protégées par role:admin). */
class UserController extends Controller
{
    /** GET /api/admin/users?role=student&status=inactive&q=sara */
    public function index(Request $request): AnonymousResourceCollection
    {
        $users = User::query()
            ->withCount(['courses', 'enrollments'])
            ->when(
                in_array($request->role, User::ROLES, true),
                fn ($q) => $q->where('role', $request->role),
            )
            ->when($request->status === 'active', fn ($q) => $q->where('is_active', true))
            ->when($request->status === 'inactive', fn ($q) => $q->where('is_active', false))
            ->when($request->filled('q'), function ($q) use ($request) {
                $search = '%'.$request->q.'%';
                $q->where(fn ($q2) => $q2->where('name', 'like', $search)->orWhere('email', 'like', $search));
            })
            ->orderBy('name')
            ->paginate(15)
            ->withQueryString();

        return UserResource::collection($users);
    }

    public function show(User $user): UserResource
    {
        return new UserResource($user->loadCount(['courses', 'enrollments']));
    }

    /** PUT /api/admin/users/{user}  { "role": "instructor" } ou { "is_active": false } */
    public function update(UpdateUserRequest $request, User $user): JsonResponse
    {
        // Sécurité : l'admin ne peut pas se retirer ses propres droits ni se bloquer
        if ($user->id === $request->user()->id) {
            return response()->json([
                'message' => 'Vous ne pouvez pas modifier le rôle ou le statut de votre propre compte.',
            ], 422);
        }

        // On ne retire jamais le dernier administrateur actif (rôle changé ou compte désactivé)
        $losesAdminAccess = ($request->has('role') && $request->role !== User::ROLE_ADMIN)
            || ($request->has('is_active') && ! $request->boolean('is_active'));
        if ($losesAdminAccess && $this->isLastActiveAdmin($user)) {
            return response()->json([
                'message' => 'Impossible : la plateforme doit garder au moins un administrateur actif.',
            ], 422);
        }

        // Un formateur qui possède des formations doit rester formateur
        if ($request->has('role') && $request->role !== User::ROLE_INSTRUCTOR && $user->courses()->exists()) {
            return response()->json([
                'message' => 'Cet utilisateur possède des formations : il doit rester formateur.',
            ], 422);
        }

        $user->update($request->validated());

        // Compte désactivé : on supprime ses tokens, il est déconnecté immédiatement
        if ($request->has('is_active') && ! $user->is_active) {
            $user->tokens()->delete();
        }

        return response()->json([
            'message' => 'Utilisateur mis à jour.',
            'data' => new UserResource($user->loadCount(['courses', 'enrollments'])),
        ]);
    }

    /** DELETE /api/admin/users/{user} */
    public function destroy(Request $request, User $user): JsonResponse
    {
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'Vous ne pouvez pas supprimer votre propre compte.'], 422);
        }

        if ($this->isLastActiveAdmin($user)) {
            return response()->json([
                'message' => 'Impossible : la plateforme doit garder au moins un administrateur actif.',
            ], 422);
        }

        // Supprime les images de couverture de ses formations (les lignes partent en cascade)
        $covers = $user->courses()->whereNotNull('cover_image')->pluck('cover_image')->all();
        Storage::disk('public')->delete($covers);

        $user->tokens()->delete();
        $user->delete();

        return response()->json(['message' => 'Utilisateur supprimé.']);
    }

    /** Vrai si cet utilisateur est le seul administrateur actif de la plateforme. */
    private function isLastActiveAdmin(User $user): bool
    {
        if (! $user->isAdmin() || ! $user->is_active) {
            return false;
        }

        return User::where('role', User::ROLE_ADMIN)->where('is_active', true)->count() <= 1;
    }
}
