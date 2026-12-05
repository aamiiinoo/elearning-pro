<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Course>
 */
class CourseFactory extends Factory
{
    public function definition(): array
    {
        return [
            // Si on ne précise rien, la factory crée aussi un formateur et une catégorie
            'instructor_id' => User::factory()->instructor(),
            'category_id' => Category::factory(),
            'title' => rtrim(fake()->sentence(4), '.'),
            'description' => fake()->paragraphs(2, true),
            'level' => fake()->randomElement(Course::LEVELS),
            'status' => Course::STATUS_DRAFT,
        ];
    }

    public function published(): static
    {
        return $this->state(fn () => ['status' => Course::STATUS_PUBLISHED]);
    }

    public function pending(): static
    {
        return $this->state(fn () => ['status' => Course::STATUS_PENDING]);
    }

    public function rejected(): static
    {
        return $this->state(fn () => [
            'status' => Course::STATUS_REJECTED,
            'rejection_reason' => 'Le contenu des leçons est trop court.',
        ]);
    }
}
