<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Review;
use App\Models\User;
use Database\Seeders\InstructorAvatarSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

/**
 * Données publiques de l'accueil : chiffres clés, formateurs, avis mis en avant.
 * Ces routes sont accessibles sans connexion et ne renvoient que de vraies données publiques.
 */
class PlatformTest extends TestCase
{
    use RefreshDatabase;

    public function test_stats_count_only_public_and_real_data(): void
    {
        $published = Course::factory()->published()->create();
        $draft = Course::factory()->create(); // brouillon : ne compte pas

        $students = User::factory()->count(3)->create(); // rôle étudiant par défaut
        User::factory()->inactive()->create();           // étudiant désactivé : ne compte pas

        Enrollment::factory()->for($students[0])->for($published)->create(['completed_at' => now()]);
        Enrollment::factory()->for($students[1])->for($published)->create();

        Review::factory()->for($students[0])->for($published)->create(['rating' => 5]);
        Review::factory()->for($students[1])->for($published)->create(['rating' => 4]);
        Review::factory()->for($students[2])->for($draft)->create(['rating' => 1]); // formation non publiée

        $this->getJson('/api/stats')
            ->assertOk()
            ->assertJsonPath('data.learners', 3)
            ->assertJsonPath('data.published_courses', 1)
            ->assertJsonPath('data.instructors', 1)
            ->assertJsonPath('data.enrollments', 2)
            ->assertJsonPath('data.completed_enrollments', 1)
            ->assertJsonPath('data.reviews', 2)
            ->assertJsonPath('data.average_rating', 4.5);
    }

    public function test_instructors_list_shows_public_profiles_only(): void
    {
        $web = Category::factory()->create(['name' => 'Développement web']);
        $data = Category::factory()->create(['name' => 'Data science']);

        $teacher = User::factory()->instructor()->create(['name' => 'Youssef El Amrani']);
        $courseA = Course::factory()->published()->for($teacher, 'instructor')->for($web)->create();
        Course::factory()->published()->for($teacher, 'instructor')->for($web)->create();
        Course::factory()->published()->for($teacher, 'instructor')->for($data)->create();
        Review::factory()->for($courseA)->create(['rating' => 5]);
        Review::factory()->for($courseA)->create(['rating' => 3]);
        Enrollment::factory()->for($courseA)->count(2)->create();

        // Formateur sans formation publiée : absent de la liste
        $newcomer = User::factory()->instructor()->create();
        Course::factory()->for($newcomer, 'instructor')->create();

        $response = $this->getJson('/api/instructors')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Youssef El Amrani')
            ->assertJsonPath('data.0.main_category.name', 'Développement web') // 2 formations sur 3
            ->assertJsonPath('data.0.courses_count', 3)
            ->assertJsonPath('data.0.students_count', 2)
            ->assertJsonPath('data.0.reviews_count', 2)
            ->assertJsonPath('data.0.average_rating', 4)
            ->assertJsonPath('data.0.avatar_url', null);

        // Aucune donnée privée
        $this->assertArrayNotHasKey('email', $response->json('data.0'));
    }

    public function test_instructor_avatar_seeder_sets_a_public_photo(): void
    {
        Storage::fake('public');
        $teacher = User::factory()->instructor()->create(['email' => 'formateur@elearning.test']);
        Course::factory()->published()->for($teacher, 'instructor')->create();

        $this->seed(InstructorAvatarSeeder::class);

        Storage::disk('public')->assertExists('avatars/youssef-el-amrani.webp');
        $this->assertStringEndsWith('/avatars/youssef-el-amrani.webp', $this->getJson('/api/instructors')->json('data.0.avatar_url'));
    }

    public function test_featured_reviews_are_positive_with_a_comment_on_published_courses(): void
    {
        $published = Course::factory()->published()->create(['title' => 'JavaScript moderne']);
        $draft = Course::factory()->create();

        $author = User::factory()->create(['name' => 'Sara Idrissi']);
        Review::factory()->for($author)->for($published)->create(['rating' => 5, 'comment' => 'Très clair.']);
        Review::factory()->for($published)->create(['rating' => 2, 'comment' => 'Trop rapide.']);  // note trop basse
        Review::factory()->for($published)->create(['rating' => 4, 'comment' => null]);            // sans commentaire
        Review::factory()->for($draft)->create(['rating' => 5, 'comment' => 'Brouillon.']);        // non publiée
        Review::factory()->for(User::factory()->inactive())->for($published)->create(['rating' => 5, 'comment' => 'Compte désactivé.']);

        $response = $this->getJson('/api/reviews/featured')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.comment', 'Très clair.')
            ->assertJsonPath('data.0.author.name', 'Sara Idrissi')
            ->assertJsonPath('data.0.course.title', 'JavaScript moderne');

        $this->assertArrayNotHasKey('email', $response->json('data.0.author'));
    }
}
