<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Cycle d'une formation : draft -> pending -> published ou rejected -> pending...
 */
class CourseLifecycleTest extends TestCase
{
    use RefreshDatabase;

    public function test_an_instructor_creates_a_course_as_draft(): void
    {
        $instructor = User::factory()->instructor()->create();
        $category = Category::factory()->create();
        Sanctum::actingAs($instructor);

        $this->postJson('/api/instructor/courses', [
            'title' => 'Mon premier cours',
            'description' => 'Une description suffisamment longue pour être valide.',
            'level' => 'beginner',
            'category_id' => $category->id,
        ])->assertCreated()
            ->assertJsonPath('data.status', 'draft')
            ->assertJsonPath('data.slug', 'mon-premier-cours');

        $this->assertDatabaseHas('courses', ['title' => 'Mon premier cours', 'instructor_id' => $instructor->id]);
    }

    public function test_course_validation_errors(): void
    {
        Sanctum::actingAs(User::factory()->instructor()->create());

        $this->postJson('/api/instructor/courses', ['level' => 'expert'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'description', 'level', 'category_id']);
    }

    public function test_an_empty_course_cannot_be_submitted(): void
    {
        $course = Course::factory()->create();
        Sanctum::actingAs($course->instructor);

        $this->postJson("/api/instructor/courses/{$course->id}/submit")->assertUnprocessable();
        $this->assertSame('draft', $course->fresh()->status);
    }

    public function test_full_validation_cycle_with_rejection_then_approval(): void
    {
        $course = Course::factory()->create();
        Lesson::factory()->for($course)->create();
        $admin = User::factory()->admin()->create();

        // 1. Le formateur envoie en validation
        Sanctum::actingAs($course->instructor);
        $this->postJson("/api/instructor/courses/{$course->id}/submit")
            ->assertOk()->assertJsonPath('data.status', 'pending');

        // Pendant la validation, il peut encore corriger : la formation reste en attente
        $this->putJson("/api/instructor/courses/{$course->id}", [
            'title' => 'Titre modifié', 'description' => str_repeat('a', 30),
            'level' => 'beginner', 'category_id' => $course->category_id,
        ])->assertOk()->assertJsonPath('data.status', 'pending');

        // 2. L'admin refuse avec un motif
        Sanctum::actingAs($admin);
        $this->getJson('/api/admin/courses?status=pending')->assertJsonCount(1, 'data');
        $this->postJson("/api/admin/courses/{$course->id}/reject", ['reason' => 'Ajoutez plus d’exemples pratiques.'])
            ->assertOk()->assertJsonPath('data.status', 'rejected');
        $this->assertSame('Ajoutez plus d’exemples pratiques.', $course->fresh()->rejection_reason);

        // La formation refusée n'est pas dans le catalogue
        $this->getJson('/api/courses')->assertJsonCount(0, 'data');

        // 3. Le formateur corrige et renvoie
        Sanctum::actingAs($course->instructor);
        $this->postJson("/api/instructor/courses/{$course->id}/submit")
            ->assertOk()->assertJsonPath('data.status', 'pending')->assertJsonPath('data.rejection_reason', null);

        // 4. L'admin publie
        Sanctum::actingAs($admin);
        $this->postJson("/api/admin/courses/{$course->id}/approve")
            ->assertOk()->assertJsonPath('data.status', 'published');

        $this->getJson('/api/courses')->assertJsonCount(1, 'data');
    }

    public function test_reject_requires_a_reason(): void
    {
        $course = Course::factory()->pending()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson("/api/admin/courses/{$course->id}/reject", [])
            ->assertUnprocessable()->assertJsonValidationErrors('reason');
    }

    public function test_only_pending_courses_can_be_approved(): void
    {
        $course = Course::factory()->create(); // draft
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->postJson("/api/admin/courses/{$course->id}/approve")->assertUnprocessable();
    }

    public function test_a_published_course_cannot_be_submitted_again(): void
    {
        $course = Course::factory()->published()->create();
        Sanctum::actingAs($course->instructor);

        $this->postJson("/api/instructor/courses/{$course->id}/submit")->assertForbidden();
    }

    public function test_instructor_manages_lessons_and_their_order(): void
    {
        $course = Course::factory()->create();
        Sanctum::actingAs($course->instructor);

        $first = $this->postJson("/api/instructor/courses/{$course->id}/lessons", [
            'title' => 'Première leçon', 'content' => 'Contenu de la première leçon.',
        ])->assertCreated()->assertJsonPath('data.position', 1)->json('data.id');

        $second = $this->postJson("/api/instructor/courses/{$course->id}/lessons", [
            'title' => 'Deuxième leçon', 'content' => 'Contenu de la deuxième leçon.',
            'video_url' => 'https://www.youtube.com/watch?v=abcdefghijk', 'duration_minutes' => 12,
        ])->assertCreated()->assertJsonPath('data.position', 2)->json('data.id');

        // Inverser l'ordre
        $this->putJson("/api/instructor/courses/{$course->id}/lessons/reorder", ['lessons' => [$second, $first]])
            ->assertOk()->assertJsonPath('data.0.id', $second);

        // Une liste incomplète est refusée
        $this->putJson("/api/instructor/courses/{$course->id}/lessons/reorder", ['lessons' => [$second]])
            ->assertUnprocessable();

        // Modifier puis supprimer : les positions sont renumérotées
        $this->putJson("/api/instructor/courses/{$course->id}/lessons/{$first}", [
            'title' => 'Leçon modifiée', 'content' => 'Nouveau contenu de la leçon.',
        ])->assertOk();
        $this->deleteJson("/api/instructor/courses/{$course->id}/lessons/{$second}")->assertOk();
        $this->assertSame(1, Lesson::find($first)->position);
    }

    public function test_video_url_must_be_youtube(): void
    {
        $course = Course::factory()->create();
        Sanctum::actingAs($course->instructor);

        // Mauvais site, identifiant trop court, http non sécurisé, chemin inconnu : tous refusés
        $invalidUrls = [
            'https://vimeo.com/123',
            'https://www.youtube.com/watch?v=abc123',
            'http://www.youtube.com/watch?v=abcdefghijk',
            'https://www.youtube.com/channel/abcdefghijk',
            'https://youtube.com.evil.test/watch?v=abcdefghijk',
        ];
        foreach ($invalidUrls as $url) {
            $this->postJson("/api/instructor/courses/{$course->id}/lessons", [
                'title' => 'Leçon', 'content' => 'Contenu de la leçon.', 'video_url' => $url,
            ])->assertUnprocessable()->assertJsonValidationErrors('video_url');
        }

        // Formes valides
        foreach (['https://youtu.be/abcdefghijk', 'https://www.youtube.com/watch?v=abcdefghijk&t=30s'] as $url) {
            $this->postJson("/api/instructor/courses/{$course->id}/lessons", [
                'title' => 'Leçon', 'content' => 'Contenu de la leçon.', 'video_url' => $url,
            ])->assertCreated();
        }
    }

    public function test_a_lesson_of_another_course_returns_404(): void
    {
        $course = Course::factory()->create();
        $otherLesson = Lesson::factory()->create(); // autre formation
        Sanctum::actingAs($course->instructor);

        $this->deleteJson("/api/instructor/courses/{$course->id}/lessons/{$otherLesson->id}")->assertNotFound();
    }

    public function test_admin_manages_categories(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());

        $id = $this->postJson('/api/admin/categories', ['name' => 'Cybersécurité'])
            ->assertCreated()->assertJsonPath('data.slug', 'cybersecurite')->json('data.id');
        $this->postJson('/api/admin/categories', ['name' => 'Cybersécurité'])->assertUnprocessable();
        $this->putJson("/api/admin/categories/{$id}", ['name' => 'Sécurité'])->assertOk()->assertJsonPath('data.slug', 'securite');
        $this->deleteJson("/api/admin/categories/{$id}")->assertOk();
    }

    public function test_a_category_with_courses_cannot_be_deleted(): void
    {
        $course = Course::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->deleteJson("/api/admin/categories/{$course->category_id}")->assertUnprocessable();
    }
}
