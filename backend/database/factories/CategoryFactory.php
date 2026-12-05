<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Category>
 */
class CategoryFactory extends Factory
{
    public function definition(): array
    {
        // Le slug est calculé automatiquement par le model (voir Category::booted)
        return [
            'name' => ucfirst(fake()->unique()->words(2, true)),
        ];
    }
}
