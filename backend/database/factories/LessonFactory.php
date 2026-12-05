<?php

namespace Database\Factories;

use App\Models\Course;
use App\Models\Lesson;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Lesson>
 */
class LessonFactory extends Factory
{
    public function definition(): array
    {
        return [
            'course_id' => Course::factory(),
            'title' => rtrim(fake()->sentence(3), '.'),
            'content' => fake()->paragraphs(3, true),
            'video_url' => null,
            'position' => 1,
            'duration_minutes' => fake()->numberBetween(5, 30),
        ];
    }
}
