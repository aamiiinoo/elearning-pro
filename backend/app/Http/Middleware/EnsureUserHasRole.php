<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Middleware de rôle. Utilisation dans les routes :
 *   ->middleware('role:admin')            seulement les admins
 *   ->middleware('role:instructor,admin') formateurs OU admins
 */
class EnsureUserHasRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user || ! in_array($user->role, $roles, true)) {
            return response()->json([
                'message' => 'Vous n’avez pas les droits nécessaires pour accéder à cette ressource.',
            ], 403);
        }

        return $next($request);
    }
}
