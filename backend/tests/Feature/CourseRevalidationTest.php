<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Règle métier : une formation publiée dont le contenu change repasse en validation,
 * mais les étudiants déjà inscrits gardent l'accès à leurs leçons.
 */
class CourseRevalidationTest extends TestCase
{
    use RefreshDatabase;

    /** Les données actuelles de la formation, prêtes à être renvoyées (avec des changements). */
    private function payload(Course $course, array $changes = []): array
    {
        return [
            'title' => $course->title,
            'description' => $course->description,
            'level' => $course->level,
            'category_id' => $course->category_id,
            ...$changes,
        ];
    }

    public function test_changing_the_content_of_a_published_course_sends_it_back_to_review(): void
    {
        $course = Course::factory()->published()->create();
        Sanctum::actingAs($course->instructor);

        $this->putJson("/api/instructor/courses/{$course->id}", $this->payload($course, ['title' => 'Nouveau titre']))
            ->assertOk()
            ->assertJsonPath('data.status', 'pending');

        // Elle n'est plus dans le catalogue public
        $this->getJson('/api/courses')->assertJsonCount(0, 'data');
    }

    public function test_saving_without_any_change_keeps_the_course_published(): void
    {
        $course = Course::factory()->published()->create();
        Sanctum::actingAs($course->instructor);

        $this->putJson("/api/instructor/courses/{$course->id}", $this->payload($course))
            ->assertOk()
            ->assertJsonPath('data.status', 'published');
    }

    public function test_adding_editing_or_deleting_a_lesson_sends_a_published_course_back_to_review(): void
    {
        $course = Course::factory()->published()->create();
        $lesson = Lesson::factory()->for($course)->create();
        Sanctum::actingAs($course->instructor);

        // Ajout
        $this->postJson("/api/instructor/courses/{$course->id}/lessons", [
            'title' => 'Nouvelle leçon', 'content' => 'Un contenu pédagogique complet.',
        ])->assertCreated();
        $this->assertSame('pending', $course->fresh()->status);

        // Modification (après une nouvelle publication)
        $course->update(['status' => 'published']);
        $this->putJson("/api/instructor/courses/{$course->id}/lessons/{$lesson->id}", [
            'title' => 'Titre corrigé', 'content' => $lesson->content,
        ])->assertOk();
        $this->assertSame('pending', $course->fresh()->status);

        // Suppression
        $course->update(['status' => 'published']);
        $this->deleteJson("/api/instructor/courses/{$course->id}/lessons/{$lesson->id}")->assertOk();
        $this->assertSame('pending', $course->fresh()->status);
    }

    public function test_enrolled_students_keep_access_while_the_course_is_under_review(): void
    {
        $course = Course::factory()->published()->create();
        $lesson = Lesson::factory()->for($course)->create();
        $enrolled = Enrollment::factory()->create(['course_id' => $course->id])->user;
        $outsider = User::factory()->create();

        $course->update(['status' => 'pending']); // le formateur vient de la modifier

        // L'inscrit continue de suivre la formation
        Sanctum::actingAs($enrolled);
        $this->getJson("/api/courses/{$course->slug}")->assertOk();
        $this->getJson("/api/lessons/{$lesson->id}")->assertOk();
        $this->postJson("/api/lessons/{$lesson->id}/complete")->assertOk();

        // Un étudiant non inscrit ne voit rien et ne peut plus s'inscrire
        Sanctum::actingAs($outsider);
        $this->getJson("/api/courses/{$course->slug}")->assertNotFound();
        $this->getJson("/api/lessons/{$lesson->id}")->assertForbidden();
        $this->postJson("/api/courses/{$course->id}/enroll")->assertNotFound();
    }
}
