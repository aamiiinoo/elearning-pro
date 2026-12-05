<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Review;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ReviewTest extends TestCase
{
    use RefreshDatabase;

    private function enrolledStudent(Course $course): User
    {
        $student = User::factory()->create();
        Enrollment::factory()->create(['user_id' => $student->id, 'course_id' => $course->id]);

        return $student;
    }

    public function test_an_enrolled_student_can_review_a_course(): void
    {
        $course = Course::factory()->published()->create();
        Sanctum::actingAs($this->enrolledStudent($course));

        $this->postJson("/api/courses/{$course->id}/reviews", ['rating' => 5, 'comment' => 'Excellent !'])
            ->assertCreated()
            ->assertJsonPath('data.rating', 5);

        // La note moyenne apparaît dans le détail de la formation
        $this->getJson("/api/courses/{$course->slug}")
            ->assertJsonPath('data.average_rating', 5)
            ->assertJsonPath('data.reviews.0.comment', 'Excellent !');
    }

    public function test_a_non_enrolled_student_cannot_review(): void
    {
        $course = Course::factory()->published()->create();
        Sanctum::actingAs(User::factory()->create());

        $this->postJson("/api/courses/{$course->id}/reviews", ['rating' => 4])->assertForbidden();
    }

    public function test_only_one_review_per_course(): void
    {
        $course = Course::factory()->published()->create();
        Sanctum::actingAs($this->enrolledStudent($course));

        $this->postJson("/api/courses/{$course->id}/reviews", ['rating' => 4])->assertCreated();
        $this->postJson("/api/courses/{$course->id}/reviews", ['rating' => 2])->assertUnprocessable();

        $this->assertDatabaseCount('reviews', 1);
    }

    public function test_rating_must_be_between_1_and_5(): void
    {
        $course = Course::factory()->published()->create();
        Sanctum::actingAs($this->enrolledStudent($course));

        $this->postJson("/api/courses/{$course->id}/reviews", ['rating' => 6])
            ->assertUnprocessable()->assertJsonValidationErrors('rating');
        $this->postJson("/api/courses/{$course->id}/reviews", ['rating' => 0])
            ->assertUnprocessable()->assertJsonValidationErrors('rating');
    }

    public function test_the_author_can_update_and_delete_his_review(): void
    {
        $course = Course::factory()->published()->create();
        $student = $this->enrolledStudent($course);
        $review = Review::factory()->create(['user_id' => $student->id, 'course_id' => $course->id, 'rating' => 2]);
        Sanctum::actingAs($student);

        $this->putJson("/api/reviews/{$review->id}", ['rating' => 4, 'comment' => 'Finalement très bien.'])
            ->assertOk()->assertJsonPath('data.rating', 4);
        $this->deleteJson("/api/reviews/{$review->id}")->assertOk();

        $this->assertDatabaseCount('reviews', 0);
    }

    public function test_a_student_cannot_modify_the_review_of_someone_else(): void
    {
        $review = Review::factory()->create();
        $other = $this->enrolledStudent($review->course);
        Sanctum::actingAs($other);

        $this->putJson("/api/reviews/{$review->id}", ['rating' => 1])->assertForbidden();
        $this->deleteJson("/api/reviews/{$review->id}")->assertForbidden();
    }

    public function test_an_admin_can_delete_any_review(): void
    {
        $review = Review::factory()->create();
        Sanctum::actingAs(User::factory()->admin()->create());

        $this->deleteJson("/api/reviews/{$review->id}")->assertOk();
    }
}
