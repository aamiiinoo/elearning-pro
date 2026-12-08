<?php

use App\Http\Controllers\Api\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Api\Admin\CourseController as AdminCourseController;
use App\Http\Controllers\Api\Admin\StatsController as AdminStatsController;
use App\Http\Controllers\Api\Admin\UserController as AdminUserController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CourseController;
use App\Http\Controllers\Api\EnrollmentController;
use App\Http\Controllers\Api\LessonController;
use App\Http\Controllers\Api\PlatformController;
use App\Http\Controllers\Api\ReviewController;
use App\Http\Controllers\Api\Instructor\CourseController as InstructorCourseController;
use App\Http\Controllers\Api\Instructor\LessonController as InstructorLessonController;
use App\Http\Controllers\Api\Instructor\StatsController as InstructorStatsController;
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

// ---------- Données publiques de l'accueil (lecture seule) ----------
Route::get('/stats', [PlatformController::class, 'stats']);
Route::get('/instructors', [PlatformController::class, 'instructors']);
Route::get('/reviews/featured', [PlatformController::class, 'featuredReviews']);

// ---------- Routes réservées aux utilisateurs connectés et actifs ----------
Route::middleware(['auth:sanctum', 'active'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/me', [AuthController::class, 'updateProfile']);

    // Lecture d'une leçon : étudiant inscrit, formateur propriétaire ou admin (LessonPolicy)
    Route::get('/lessons/{lesson}', [LessonController::class, 'show']);
    // Fichier PDF d'une leçon : mêmes droits que son contenu
    Route::get('/lessons/{lesson}/pdf', [LessonController::class, 'pdf']);
    // Supprimer un avis : son auteur ou un admin (ReviewPolicy)
    Route::delete('/reviews/{review}', [ReviewController::class, 'destroy']);

    // ----- Espace étudiant -----
    Route::middleware('role:student')->group(function () {
        Route::post('/courses/{course}/enroll', [EnrollmentController::class, 'store']);
        Route::get('/my/enrollments', [EnrollmentController::class, 'index']);
        Route::post('/lessons/{lesson}/complete', [LessonController::class, 'complete']);
        Route::delete('/lessons/{lesson}/complete', [LessonController::class, 'uncomplete']);
        Route::post('/courses/{course}/reviews', [ReviewController::class, 'store']);
        Route::put('/reviews/{review}', [ReviewController::class, 'update']);
    });

    // ----- Espace formateur -----
    Route::middleware('role:instructor')->prefix('instructor')->name('instructor.')->group(function () {
        Route::apiResource('courses', InstructorCourseController::class);
        Route::post('courses/{course}/cover', [InstructorCourseController::class, 'uploadCover']);
        Route::post('courses/{course}/submit', [InstructorCourseController::class, 'submit']);
        Route::get('courses/{course}/students', [InstructorCourseController::class, 'students']);
        Route::get('stats', InstructorStatsController::class)->name('stats');

        // "reorder" AVANT la resource, sinon il serait pris pour un {lesson}
        Route::put('courses/{course}/lessons/reorder', [InstructorLessonController::class, 'reorder']);
        // Support PDF d'une leçon (scopeBindings : la leçon doit appartenir à la formation, sinon 404)
        Route::post('courses/{course}/lessons/{lesson}/pdf', [InstructorLessonController::class, 'uploadPdf'])->scopeBindings();
        Route::delete('courses/{course}/lessons/{lesson}/pdf', [InstructorLessonController::class, 'deletePdf'])->scopeBindings();
        // scoped() : la leçon doit appartenir à la formation de l'URL, sinon 404
        Route::apiResource('courses.lessons', InstructorLessonController::class)
            ->except('show')
            ->scoped();
    });

    // ----- Espace admin -----
    Route::middleware('role:admin')->prefix('admin')->name('admin.')->group(function () {
        Route::get('stats', AdminStatsController::class)->name('stats');
        Route::apiResource('users', AdminUserController::class)->except('store');
        Route::apiResource('categories', AdminCategoryController::class);
        Route::get('courses', [AdminCourseController::class, 'index']);
        Route::post('courses/{course}/approve', [AdminCourseController::class, 'approve']);
        Route::post('courses/{course}/reject', [AdminCourseController::class, 'reject']);
    });
});
