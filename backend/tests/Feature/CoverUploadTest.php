<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CoverUploadTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Fausse image. On utilise create() avec un type MIME plutôt que image(),
     * car image() a besoin de l'extension PHP GD (non activée ici).
     */
    private function fakeImage(string $name = 'cover.jpg', int $kilobytes = 200): UploadedFile
    {
        return UploadedFile::fake()->create($name, $kilobytes, 'image/jpeg');
    }

    public function test_the_owner_can_upload_a_cover_image(): void
    {
        // Storage::fake : les fichiers sont écrits dans un disque temporaire, pas dans le vrai dossier
        Storage::fake('public');
        $course = Course::factory()->create();
        Sanctum::actingAs($course->instructor);

        $response = $this->postJson("/api/instructor/courses/{$course->id}/cover", [
            'cover' => $this->fakeImage(),
        ])->assertOk();

        $path = $course->fresh()->cover_image;
        $this->assertNotNull($path);
        Storage::disk('public')->assertExists($path);
        $this->assertStringContainsString($path, $response->json('data.cover_url'));
    }

    public function test_the_old_cover_is_deleted_when_replaced(): void
    {
        Storage::fake('public');
        $course = Course::factory()->create();
        Sanctum::actingAs($course->instructor);

        $this->postJson("/api/instructor/courses/{$course->id}/cover", ['cover' => $this->fakeImage()]);
        $oldPath = $course->fresh()->cover_image;

        $this->postJson("/api/instructor/courses/{$course->id}/cover", ['cover' => $this->fakeImage('new.jpg')]);

        Storage::disk('public')->assertMissing($oldPath);
        Storage::disk('public')->assertExists($course->fresh()->cover_image);
    }

    public function test_a_non_image_file_is_rejected(): void
    {
        Storage::fake('public');
        $course = Course::factory()->create();
        Sanctum::actingAs($course->instructor);

        $this->postJson("/api/instructor/courses/{$course->id}/cover", [
            'cover' => UploadedFile::fake()->create('virus.pdf', 100, 'application/pdf'),
        ])->assertUnprocessable()->assertJsonValidationErrors('cover');
    }

    public function test_an_image_over_2mb_is_rejected(): void
    {
        Storage::fake('public');
        $course = Course::factory()->create();
        Sanctum::actingAs($course->instructor);

        $this->postJson("/api/instructor/courses/{$course->id}/cover", [
            'cover' => $this->fakeImage('big.jpg', 3000),
        ])->assertUnprocessable()->assertJsonValidationErrors('cover');
    }

    public function test_another_instructor_cannot_upload_a_cover(): void
    {
        Storage::fake('public');
        $course = Course::factory()->create();
        Sanctum::actingAs(User::factory()->instructor()->create());

        $this->postJson("/api/instructor/courses/{$course->id}/cover", ['cover' => $this->fakeImage()])
            ->assertForbidden();
    }
}
