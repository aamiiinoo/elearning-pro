<?php

use Illuminate\Support\Facades\Route;

// Le backend est une API : la racine indique simplement où trouver l'API.
Route::get('/', function () {
    return response()->json([
        'name' => config('app.name'),
        'message' => 'API REST d’E-Learning Pro. Les routes sont disponibles sous /api.',
    ]);
});
