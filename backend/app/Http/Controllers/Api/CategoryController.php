<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CategoryController extends Controller
{
    /** GET /api/categories : toutes les catégories avec leur nombre de formations publiées. */
    public function index(): AnonymousResourceCollection
    {
        $categories = Category::query()
            ->withCount(['courses' => fn ($query) => $query->published()])
            ->orderBy('name')
            ->get();

        return CategoryResource::collection($categories);
    }
}
