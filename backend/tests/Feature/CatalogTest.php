<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\Review;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_published_courses_are_listed(): void
    {
        Course::factory()->published()->count(2)->create();
        Course::factory()->create();            // draft
        Course::factory()->pending()->create();
        Course::factory()->rejected()->create();

        $this->getJson('/api/courses')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.total', 2);
    }

    public function test_catalog_can_be_searched_and_filtered(): void
    {
        $web = Category::factory()->create(['name' => 'Développement web']);
        Course::factory()->published()->create(['title' => 'Laravel avancé', 'category_id' => $web->id, 'level' => 'advanced']);
        Course::factory()->published()->create(['title' => 'Python pour tous', 'level' => 'beginner']);

        $this->getJson('/api/courses?q=laravel')->assertJsonCount(1, 'data')->assertJsonPath('data.0.title', 'Laravel avancé');
        $this->getJson('/api/courses?category=developpement-web')->assertJsonCount(1, 'data');
        $this->getJson('/api/courses?level=beginner')->assertJsonCount(1, 'data')->assertJsonPath('data.0.title', 'Python pour tous');
    }

    public function test_catalog_returns_average_rating_and_counts(): void
    {
        $course = Course::factory()->published()->create();
        Lesson::factory()->count(3)->for($course)->create();
        Review::factory()->for($course)->create(['rating' => 4]);
        Review::factory()->for($course)->create(['rating' => 5]);

        $this->getJson('/api/courses')
            ->assertJsonPath('data.0.average_rating', 4.5)
            ->assertJsonPath('data.0.lessons_count', 3)
            ->assertJsonPath('data.0.reviews_count', 2);
    }

    public function test_course_detail_shows_the_program_without_lesson_content(): void
    {
        $course = Course::factory()->published()->create();
        Lesson::factory()->for($course)->create(['title' => 'Introduction', 'content' => 'Contenu secret de la leçon']);

        $response = $this->getJson('/api/courses/'.$course->slug)
            ->assertOk()
            ->assertJsonPath('data.lessons.0.title', 'Introduction')
            ->assertJsonPath('viewer', null);

        $this->assertStringNotContainsString('Contenu secret', $response->getContent());
    }

    public function test_an_unpublished_course_is_hidden_from_visitors(): void
    {
        $course = Course::factory()->create(); // draft

        $this->getJson('/api/courses/'.$course->slug)->assertNotFound();
    }

    public function test_the_owner_can_preview_his_unpublished_course(): void
    {
        $course = Course::factory()->create();
        Sanctum::actingAs($course->instructor);

        $this->getJson('/api/courses/'.$course->slug)
            ->assertOk()
            ->assertJsonPath('viewer.is_owner', true);
    }

    public function test_categories_are_public(): void
    {
        Category::factory()->count(3)->create();

        $this->getJson('/api/categories')->assertOk()->assertJsonCount(3, 'data');
    }

    public function test_lesson_content_is_forbidden_to_a_non_enrolled_student(): void
    {
        $lesson = Lesson::factory()->for(Course::factory()->published())->create();
        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/lessons/'.$lesson->id)->assertForbidden();
    }
}
