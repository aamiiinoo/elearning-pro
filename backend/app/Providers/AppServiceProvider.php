<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // En développement et en test, Laravel lève une erreur si on oublie
        // l'eager loading (problème N+1). En production, on ne bloque rien.
        Model::preventLazyLoading(! $this->app->isProduction());

        // Rate limiting pour login/register : 10 tentatives par minute
        // pour un même couple (e-mail + adresse IP). Protège contre la force brute.
        RateLimiter::for('auth', function (Request $request) {
            return Limit::perMinute(10)->by(strtolower((string) $request->input('email')).'|'.$request->ip());
        });

        // Limite générale de l'API : 120 requêtes par minute par utilisateur (ou IP)
        RateLimiter::for('api', function (Request $request) {
            return Limit::perMinute(120)->by($request->user()?->id ?: $request->ip());
        });
    }
}
