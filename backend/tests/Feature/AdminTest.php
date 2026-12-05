<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Review;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** Gestion des utilisateurs et statistiques (admin et formateur). */
class AdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_lists_and_filters_users(): void
    {
        $admin = User::factory()->admin()->create();
        User::factory()->count(3)->create();
        User::factory()->instructor()->count(2)->create();
        Sanctum::actingAs($admin);

        $this->getJson('/api/admin/users')->assertOk()->assertJsonPath('meta.total', 6);
        $this->getJson('/api/admin/users?role=instructor')->assertJsonPath('meta.total', 2);
    }

    public function test_admin_changes_a_role(): void
    {
        $student = User::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->putJson("/api/admin/users/{$student->id}", ['role' => 'instructor'])
            ->assertOk()->assertJsonPath('data.role', 'instructor');
    }

    public function test_admin_deactivates_a_user_who_is_then_blocked(): void
    {
        $student = User::factory()->create();
        $token = $student->createToken('api')->plainTextToken;
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->putJson("/api/admin/users/{$student->id}", ['is_active' => false])
            ->assertOk()->assertJsonPath('data.is_active', false);

        // Ses tokens ont été supprimés et il ne peut plus se connecter
        $this->assertSame(0, $student->tokens()->count());
        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/me')->assertUnauthorized();
        $this->postJson('/api/login', ['email' => $student->email, 'password' => 'password'])->assertForbidden();
    }

    public function test_admin_cannot_modify_or_delete_himself(): void
    {
        $admin = User::factory()->admin()->create();
        Sanctum::actingAs($admin);

        $this->putJson("/api/admin/users/{$admin->id}", ['is_active' => false])->assertUnprocessable();
        $this->deleteJson("/api/admin/users/{$admin->id}")->assertUnprocessable();
    }

    public function test_admin_can_demote_another_admin_while_an_active_admin_remains(): void
    {
        $other = User::factory()->admin()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        // Il reste un administrateur actif (celui qui agit) : l'opération est permise
        $this->putJson("/api/admin/users/{$other->id}", ['is_active' => false])->assertOk();
        $this->putJson("/api/admin/users/{$other->id}", ['role' => 'student'])->assertOk();
    }

    public function test_an_instructor_with_courses_must_stay_instructor(): void
    {
        $course = Course::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->putJson("/api/admin/users/{$course->instructor_id}", ['role' => 'student'])->assertUnprocessable();
    }

    public function test_admin_deletes_a_user(): void
    {
        $student = User::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->deleteJson("/api/admin/users/{$student->id}")->assertOk();
        $this->assertDatabaseMissing('users', ['id' => $student->id]);
    }

    public function test_admin_stats(): void
    {
        Course::factory()->published()->count(2)->create();
        Course::factory()->pending()->create();
        $enrollment = Enrollment::factory()->create(['completed_at' => now()]);
        Review::factory()->create(['course_id' => $enrollment->course_id, 'rating' => 4]);
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->getJson('/api/admin/stats')
            ->assertOk()
            ->assertJsonPath('data.courses.pending', 1)
            ->assertJsonPath('data.enrollments.total', 1)
            ->assertJsonPath('data.enrollments.completion_rate', 100)
            ->assertJsonPath('data.reviews.average_rating', 4)
            ->assertJsonCount(6, 'data.enrollments_per_month')
            ->assertJsonStructure(['data' => [
                'users', 'top_courses', 'courses_by_category', 'signups_per_month',
                'recent_activity' => [['type', 'text', 'date']],
            ]]);
    }

    public function test_instructor_stats_only_count_his_courses(): void
    {
        $course = Course::factory()->published()->create();
        Enrollment::factory()->count(2)->create(['course_id' => $course->id]);
        Enrollment::factory()->create(); // inscription à la formation d'un autre formateur
        Sanctum::actingAs($course->instructor);

        $this->getJson('/api/instructor/stats')
            ->assertOk()
            ->assertJsonPath('data.totals.courses', 1)
            ->assertJsonPath('data.totals.students', 2)
            ->assertJsonPath('data.courses.0.students', 2);
    }

    public function test_instructor_sees_his_students_with_progress(): void
    {
        $course = Course::factory()->published()->create();
        $enrollment = Enrollment::factory()->create(['course_id' => $course->id]);
        Sanctum::actingAs($course->instructor);

        $this->getJson("/api/instructor/courses/{$course->id}/students")
            ->assertOk()
            ->assertJsonPath('data.0.user.id', $enrollment->user_id)
            ->assertJsonPath('data.0.progress.percent', 0);
    }

    public function test_instructor_sees_the_reviews_of_his_course(): void
    {
        $course = Course::factory()->published()->create();
        $enrollment = Enrollment::factory()->create(['course_id' => $course->id]);
        Review::factory()->create(['course_id' => $course->id, 'user_id' => $enrollment->user_id, 'rating' => 5]);
        Sanctum::actingAs($course->instructor);

        $this->getJson("/api/instructor/courses/{$course->id}/students")
            ->assertOk()
            ->assertJsonCount(1, 'reviews')
            ->assertJsonPath('reviews.0.rating', 5);
    }
}
