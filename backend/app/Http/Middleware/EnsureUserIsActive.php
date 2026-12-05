<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Laravel\Sanctum\PersonalAccessToken;
use Symfony\Component\HttpFoundation\Response;

/**
 * Bloque un utilisateur désactivé, même s'il possède encore un token valide
 * (par exemple s'il était connecté au moment où l'admin l'a désactivé).
 */
class EnsureUserIsActive
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && ! $user->is_active) {
            // On supprime son token : il devra se reconnecter (ce qui sera refusé)
            // (on vérifie le type : dans les tests, le token peut être un faux "TransientToken")
            $token = $user->currentAccessToken();
            if ($token instanceof PersonalAccessToken) {
                $token->delete();
            }

            return response()->json([
                'message' => 'Votre compte a été désactivé. Contactez un administrateur.',
            ], 403);
        }

        return $next($request);
    }
}
