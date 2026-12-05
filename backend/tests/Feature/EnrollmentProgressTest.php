<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class EnrollmentProgressTest extends TestCase
{
    use RefreshDatabase;

    private function courseWithLessons(int $count = 2): Course
    {
        $course = Course::factory()->published()->create();
        for ($i = 1; $i <= $count; $i++) {
            Lesson::factory()->for($course)->create(['position' => $i]);
        }

        return $course;
    }

    public function test_a_student_can_enroll_in_a_published_course(): void
    {
        $course = $this->courseWithLessons();
        $student = User::factory()->create();
        Sanctum::actingAs($student);

        $this->postJson("/api/courses/{$course->id}/enroll")
            ->assertCreated()
            ->assertJsonPath('data.progress.percent', 0)
            ->assertJsonPath('data.progress.total_lessons', 2);

        $this->assertDatabaseHas('enrollments', ['user_id' => $student->id, 'course_id' => $course->id]);
    }

    public function test_a_student_cannot_enroll_twice(): void
    {
        $course = $this->courseWithLessons();
        Sanctum::actingAs(User::factory()->create());

        $this->postJson("/api/courses/{$course->id}/enroll")->assertCreated();
        $this->postJson("/api/courses/{$course->id}/enroll")->assertUnprocessable();

        $this->assertDatabaseCount('enrollments', 1);
    }

    public function test_a_student_cannot_enroll_in_an_unpublished_course(): void
    {
        $course = Course::factory()->pending()->create();
        Sanctum::actingAs(User::factory()->create());

        $this->postJson("/api/courses/{$course->id}/enroll")->assertNotFound();
    }

    public function test_an_enrolled_student_can_read_a_lesson(): void
    {
        $course = $this->courseWithLessons(3);
        $student = User::factory()->create();
        Enrollment::factory()->create(['user_id' => $student->id, 'course_id' => $course->id]);
        $second = $course->lessons()->where('position', 2)->first();
        Sanctum::actingAs($student);

        $this->getJson("/api/lessons/{$second->id}")
            ->assertOk()
            ->assertJsonPath('data.content', $second->content)
            ->assertJsonPath('navigation.previous_lesson_id', $course->lessons()->where('position', 1)->value('id'))
            ->assertJsonPath('navigation.next_lesson_id', $course->lessons()->where('position', 3)->value('id'))
            ->assertJsonPath('can_complete', true)
            ->assertJsonCount(3, 'course.lessons');
    }

    public function test_the_last_opened_lesson_is_remembered_for_the_dashboard(): void
    {
        $course = $this->courseWithLessons(2);
        $student = User::factory()->create();
        Enrollment::factory()->create(['user_id' => $student->id, 'course_id' => $course->id]);
        $second = $course->lessons()->where('position', 2)->first();
        Sanctum::actingAs($student);

        $this->getJson("/api/lessons/{$second->id}")->assertOk();

        // « Reprendre l'apprentissage » renverra l'étudiant sur cette leçon
        $this->getJson('/api/my/enrollments')
            ->assertOk()
            ->assertJsonPath('data.0.last_lesson_id', $second->id)
            ->assertJsonPath('data.0.last_accessed_at', fn ($date) => $date !== null);
    }

    public function test_progress_and_completed_at_are_updated(): void
    {
        $course = $this->courseWithLessons(2);
        $student = User::factory()->create();
        Sanctum::actingAs($student);
        $this->postJson("/api/courses/{$course->id}/enroll");
        [$first, $second] = $course->lessons()->get()->all();

        // 1 leçon sur 2 = 50 %, formation pas terminée
        $this->postJson("/api/lessons/{$first->id}/complete")
            ->assertOk()
            ->assertJsonPath('data.progress.percent', 50)
            ->assertJsonPath('data.course_completed', false);

        // Cliquer deux fois ne crée pas de doublon
        $this->postJson("/api/lessons/{$first->id}/complete")->assertJsonPath('data.progress.percent', 50);

        // 2 sur 2 = 100 %, completed_at est rempli
        $this->postJson("/api/lessons/{$second->id}/complete")
            ->assertOk()
            ->assertJsonPath('data.progress.percent', 100)
            ->assertJsonPath('data.course_completed', true);
        $this->assertNotNull(Enrollment::first()->completed_at);

        // Mes formations affiche la progression et le statut "terminée"
        $this->getJson('/api/my/enrollments')
            ->assertOk()
            ->assertJsonPath('data.0.progress.percent', 100)
            ->assertJsonPath('data.0.is_completed', true)
            ->assertJsonPath('data.0.course.id', $course->id);

        // Décocher une leçon : la formation n'est plus terminée
        $this->deleteJson("/api/lessons/{$second->id}/complete")
            ->assertOk()
            ->assertJsonPath('data.progress.percent', 50);
        $this->assertNull(Enrollment::first()->completed_at);
    }

    public function test_adding_a_lesson_resets_completion(): void
    {
        $course = $this->courseWithLessons(1);
        $student = User::factory()->create();
        Sanctum::actingAs($student);
        $this->postJson("/api/courses/{$course->id}/enroll");
        $this->postJson('/api/lessons/'.$course->lessons()->first()->id.'/complete');
        $this->assertNotNull(Enrollment::first()->completed_at);

        // Le formateur ajoute une leçon : l'étudiant n'est plus à 100 %
        Sanctum::actingAs($course->instructor);
        $this->postJson("/api/instructor/courses/{$course->id}/lessons", [
            'title' => 'Bonus', 'content' => 'Une leçon supplémentaire.',
        ])->assertCreated();

        $this->assertNull(Enrollment::first()->completed_at);
    }

    public function test_a_non_enrolled_student_cannot_complete_a_lesson(): void
    {
        $course = $this->courseWithLessons(1);
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/lessons/'.$course->lessons()->first()->id.'/complete')->assertForbidden();
    }

    public function test_course_detail_contains_viewer_progress(): void
    {
        $course = $this->courseWithLessons(2);
        $student = User::factory()->create();
        Sanctum::actingAs($student);
        $this->postJson("/api/courses/{$course->id}/enroll");
        $first = $course->lessons()->first();
        $this->postJson("/api/lessons/{$first->id}/complete");

        $this->getJson("/api/courses/{$course->slug}")
            ->assertJsonPath('viewer.is_enrolled', true)
            ->assertJsonPath('viewer.progress.percent', 50)
            ->assertJsonPath('viewer.next_lesson_id', $course->lessons()->where('position', 2)->value('id'));
    }
}
