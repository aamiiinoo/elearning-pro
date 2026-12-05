<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CategoryRequest;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** Gestion des catégories par l'admin (routes protégées par role:admin). */
class CategoryController extends Controller
{
    /** GET /api/admin/categories : avec le nombre total de formations (tous statuts). */
    public function index(): AnonymousResourceCollection
    {
        return CategoryResource::collection(
            Category::withCount('courses')->orderBy('name')->get()
        );
    }

    public function store(CategoryRequest $request): JsonResponse
    {
        $category = Category::create($request->validated());

        return response()->json([
            'message' => 'Catégorie créée.',
            'data' => new CategoryResource($category),
        ], 201);
    }

    public function show(Category $category): CategoryResource
    {
        return new CategoryResource($category->loadCount('courses'));
    }

    public function update(CategoryRequest $request, Category $category): JsonResponse
    {
        $category->update($request->validated()); // le slug est recalculé par le model

        return response()->json([
            'message' => 'Catégorie mise à jour.',
            'data' => new CategoryResource($category),
        ]);
    }

    public function destroy(Category $category): JsonResponse
    {
        // On protège les formations : pas de suppression si la catégorie est utilisée
        if ($category->courses()->exists()) {
            return response()->json([
                'message' => 'Impossible de supprimer une catégorie qui contient des formations. Déplacez-les d’abord.',
            ], 422);
        }

        $category->delete();

        return response()->json(['message' => 'Catégorie supprimée.']);
    }
}
