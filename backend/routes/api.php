<?php

use App\Http\Controllers\Api\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Api\Admin\CourseController as AdminCourseController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\Instructor\CourseController as InstructorCourseController;
use App\Http\Controllers\Api\Instructor\LessonController as InstructorLessonController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Routes de l'API (préfixe automatique : /api)
|--------------------------------------------------------------------------
*/

// ---------- Authentification (publique, avec rate limiting) ----------
Route::middleware('throttle:auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
});

// ---------- Catalogue public (sans connexion) ----------
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/courses', [CourseController::class, 'index']);
// {course:slug} : Laravel cherche la formation par son slug au lieu de son id
Route::get('/courses/{course:slug}', [CourseController::class, 'show']);

// ---------- Routes réservées aux utilisateurs connectés et actifs ----------
Route::middleware(['auth:sanctum', 'active'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/me', [AuthController::class, 'updateProfile']);

    // ----- Espace formateur -----
    Route::middleware('role:instructor')->prefix('instructor')->name('instructor.')->group(function () {
        Route::apiResource('courses', InstructorCourseController::class);
        Route::post('courses/{course}/cover', [InstructorCourseController::class, 'uploadCover']);
        Route::post('courses/{course}/submit', [InstructorCourseController::class, 'submit']);
        Route::get('courses/{course}/students', [InstructorCourseController::class, 'students']);

        // "reorder" AVANT la resource, sinon il serait pris pour un {lesson}
        Route::put('courses/{course}/lessons/reorder', [InstructorLessonController::class, 'reorder']);
        // scoped() : la leçon doit appartenir à la formation de l'URL, sinon 404
        Route::apiResource('courses.lessons', InstructorLessonController::class)
            ->except('show')
            ->scoped();
    });

    // ----- Espace admin -----
    Route::middleware('role:admin')->prefix('admin')->name('admin.')->group(function () {
        Route::apiResource('categories', AdminCategoryController::class);
        Route::get('courses', [AdminCourseController::class, 'index']);
        Route::post('courses/{course}/approve', [AdminCourseController::class, 'approve']);
        Route::post('courses/{course}/reject', [AdminCourseController::class, 'reject']);
    });
});
