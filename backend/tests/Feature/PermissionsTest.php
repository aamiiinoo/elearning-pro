<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Lesson;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Vérifie que chaque rôle ne peut faire que ce qui lui est permis (sinon 403).
 */
class PermissionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_student_cannot_access_instructor_routes(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/instructor/courses')->assertForbidden();
        $this->postJson('/api/instructor/courses', [])->assertForbidden();
        $this->getJson('/api/instructor/stats')->assertForbidden();
    }

    public function test_a_student_cannot_access_admin_routes(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/admin/users')->assertForbidden();
        $this->getJson('/api/admin/courses')->assertForbidden();
        $this->getJson('/api/admin/stats')->assertForbidden();
    }

    public function test_an_instructor_cannot_access_admin_routes(): void
    {
        $course = Course::factory()->pending()->create();
        Sanctum::actingAs($course->instructor);

        // Un formateur ne peut pas publier lui-même sa formation
        $this->postJson("/api/admin/courses/{$course->id}/approve")->assertForbidden();
        $this->postJson('/api/admin/categories', ['name' => 'Test'])->assertForbidden();
    }

    public function test_an_admin_cannot_use_instructor_routes(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson('/api/instructor/courses')->assertForbidden();
    }

    public function test_an_instructor_cannot_touch_the_course_of_another_instructor(): void
    {
        $course = Course::factory()->create();
        Lesson::factory()->for($course)->create();
        $other = User::factory()->instructor()->create();
        Sanctum::actingAs($other);

        $payload = [
            'title' => 'Piratage', 'description' => str_repeat('x', 30),
            'level' => 'beginner', 'category_id' => $course->category_id,
        ];

        $this->getJson("/api/instructor/courses/{$course->id}")->assertForbidden();
        $this->putJson("/api/instructor/courses/{$course->id}", $payload)
            ->assertForbidden()
            ->assertJsonPath('message', 'Cette formation ne vous appartient pas.');
        $this->deleteJson("/api/instructor/courses/{$course->id}")->assertForbidden();
        $this->postJson("/api/instructor/courses/{$course->id}/submit")->assertForbidden();
        $this->getJson("/api/instructor/courses/{$course->id}/students")->assertForbidden();
        $this->getJson("/api/instructor/courses/{$course->id}/lessons")->assertForbidden();
        $this->postJson("/api/instructor/courses/{$course->id}/lessons", ['title' => 'Leçon', 'content' => 'Contenu de test.'])->assertForbidden();
        $this->putJson("/api/instructor/courses/{$course->id}/lessons/reorder", ['lessons' => []])->assertForbidden();

        $this->assertDatabaseHas('courses', ['id' => $course->id, 'title' => $course->title]);
    }

    public function test_an_instructor_only_sees_his_own_courses(): void
    {
        $mine = Course::factory()->create();
        Course::factory()->count(2)->create(); // formations d'autres formateurs
        Sanctum::actingAs($mine->instructor);

        $this->getJson('/api/instructor/courses')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $mine->id);
    }

    public function test_an_instructor_cannot_enroll_in_a_course(): void
    {
        $course = Course::factory()->published()->create();
        Sanctum::actingAs(User::factory()->instructor()->create());

        $this->postJson("/api/courses/{$course->id}/enroll")->assertForbidden();
    }

    public function test_guests_get_401_on_protected_routes(): void
    {
        $course = Course::factory()->published()->create();

        $this->postJson("/api/courses/{$course->id}/enroll")->assertUnauthorized();
        $this->getJson('/api/my/enrollments')->assertUnauthorized();
        $this->getJson('/api/instructor/courses')->assertUnauthorized();
        $this->getJson('/api/admin/users')->assertUnauthorized();
    }

    public function test_the_owner_and_the_admin_can_read_lesson_content(): void
    {
        $lesson = Lesson::factory()->for(Course::factory()->pending())->create(['content' => 'Contenu complet.']);

        Sanctum::actingAs($lesson->course->instructor);
        $this->getJson("/api/lessons/{$lesson->id}")->assertOk()->assertJsonPath('data.content', 'Contenu complet.');

        Sanctum::actingAs(User::factory()->admin()->create());
        $this->getJson("/api/lessons/{$lesson->id}")->assertOk();
    }
}
