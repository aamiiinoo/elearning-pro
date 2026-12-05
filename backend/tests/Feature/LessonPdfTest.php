<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Lesson;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** Support PDF d'une leçon : upload par le formateur, lecture réservée aux personnes autorisées. */
class LessonPdfTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // Disque privé factice : aucun vrai fichier n'est écrit pendant les tests
        Storage::fake(Lesson::PDF_DISK);
    }

    /** Faux fichier PDF (nom, taille en Ko). */
    private function fakePdf(string $name = 'memo.pdf', int $kilobytes = 300): UploadedFile
    {
        return UploadedFile::fake()->create($name, $kilobytes, 'application/pdf');
    }

    /** URL d'upload du PDF d'une leçon. */
    private function pdfUrl(Lesson $lesson): string
    {
        return "/api/instructor/courses/{$lesson->course_id}/lessons/{$lesson->id}/pdf";
    }

    public function test_the_owner_can_attach_a_pdf_to_a_lesson(): void
    {
        $lesson = Lesson::factory()->create();
        Sanctum::actingAs($lesson->course->instructor);

        $this->postJson($this->pdfUrl($lesson), ['pdf' => $this->fakePdf('memo-html.pdf')])
            ->assertOk()
            ->assertJsonPath('data.has_pdf', true)
            ->assertJsonPath('data.pdf_name', 'memo-html.pdf')
            ->assertJsonMissingPath('data.pdf_path'); // le chemin interne n'est jamais exposé

        Storage::disk(Lesson::PDF_DISK)->assertExists($lesson->fresh()->pdf_path);
    }

    public function test_replacing_or_removing_the_pdf_deletes_the_old_file(): void
    {
        $lesson = Lesson::factory()->create();
        Sanctum::actingAs($lesson->course->instructor);

        $this->postJson($this->pdfUrl($lesson), ['pdf' => $this->fakePdf()]);
        $firstPath = $lesson->fresh()->pdf_path;

        // Remplacement : l'ancien fichier disparaît
        $this->postJson($this->pdfUrl($lesson), ['pdf' => $this->fakePdf('v2.pdf')])->assertOk();
        Storage::disk(Lesson::PDF_DISK)->assertMissing($firstPath);
        $secondPath = $lesson->fresh()->pdf_path;

        // Retrait : plus de fichier ni de valeur en base
        $this->deleteJson($this->pdfUrl($lesson))->assertOk()->assertJsonPath('data.has_pdf', false);
        Storage::disk(Lesson::PDF_DISK)->assertMissing($secondPath);
        $this->assertNull($lesson->fresh()->pdf_path);
    }

    public function test_only_pdf_files_up_to_10mb_are_accepted(): void
    {
        $lesson = Lesson::factory()->create();
        Sanctum::actingAs($lesson->course->instructor);

        // Une image n'est pas un PDF
        $this->postJson($this->pdfUrl($lesson), [
            'pdf' => UploadedFile::fake()->create('photo.jpg', 100, 'image/jpeg'),
        ])->assertUnprocessable()->assertJsonValidationErrors('pdf');

        // Trop lourd : 11 Mo
        $this->postJson($this->pdfUrl($lesson), ['pdf' => $this->fakePdf('gros.pdf', 11 * 1024)])
            ->assertUnprocessable()->assertJsonValidationErrors('pdf');
    }

    public function test_another_instructor_cannot_attach_a_pdf(): void
    {
        $lesson = Lesson::factory()->create();
        Sanctum::actingAs(User::factory()->instructor()->create());

        $this->postJson($this->pdfUrl($lesson), ['pdf' => $this->fakePdf()])->assertForbidden();
    }

    public function test_attaching_a_pdf_sends_a_published_course_back_to_review(): void
    {
        $course = Course::factory()->published()->create();
        $lesson = Lesson::factory()->for($course)->create();
        Sanctum::actingAs($course->instructor);

        $this->postJson($this->pdfUrl($lesson), ['pdf' => $this->fakePdf()])->assertOk();

        $this->assertSame('pending', $course->fresh()->status);
    }

    public function test_an_enrolled_student_can_read_the_pdf_but_not_an_outsider(): void
    {
        $course = Course::factory()->published()->create();
        $lesson = Lesson::factory()->for($course)->create();
        Storage::disk(Lesson::PDF_DISK)->put('lesson-pdfs/memo.pdf', '%PDF-1.4 contenu de test');
        $lesson->update(['pdf_path' => 'lesson-pdfs/memo.pdf', 'pdf_name' => 'memo.pdf']);

        // Étudiant inscrit : reçoit le fichier
        $enrolled = Enrollment::factory()->create(['course_id' => $course->id])->user;
        Sanctum::actingAs($enrolled);
        $response = $this->get("/api/lessons/{$lesson->id}/pdf")->assertOk();
        $this->assertSame('application/pdf', $response->headers->get('Content-Type'));

        // Étudiant non inscrit : 403
        Sanctum::actingAs(User::factory()->create());
        $this->getJson("/api/lessons/{$lesson->id}/pdf")->assertForbidden();
    }

    public function test_a_visitor_cannot_read_the_pdf(): void
    {
        $lesson = Lesson::factory()->create(['pdf_path' => 'lesson-pdfs/memo.pdf', 'pdf_name' => 'memo.pdf']);

        $this->getJson("/api/lessons/{$lesson->id}/pdf")->assertUnauthorized();
    }

    public function test_a_lesson_without_pdf_returns_404(): void
    {
        $lesson = Lesson::factory()->create();
        Sanctum::actingAs($lesson->course->instructor);

        $this->getJson("/api/lessons/{$lesson->id}/pdf")->assertNotFound();
    }

    public function test_deleting_a_lesson_or_a_course_deletes_its_pdf_files(): void
    {
        $course = Course::factory()->create();
        [$first, $second] = Lesson::factory()->count(2)->for($course)->create();
        Sanctum::actingAs($course->instructor);

        $this->postJson($this->pdfUrl($first), ['pdf' => $this->fakePdf('a.pdf')]);
        $this->postJson($this->pdfUrl($second), ['pdf' => $this->fakePdf('b.pdf')]);
        $firstPath = $first->fresh()->pdf_path;
        $secondPath = $second->fresh()->pdf_path;

        // Suppression d'une leçon
        $this->deleteJson("/api/instructor/courses/{$course->id}/lessons/{$first->id}")->assertOk();
        Storage::disk(Lesson::PDF_DISK)->assertMissing($firstPath);

        // Suppression de la formation entière
        $this->deleteJson("/api/instructor/courses/{$course->id}")->assertOk();
        Storage::disk(Lesson::PDF_DISK)->assertMissing($secondPath);
    }
}
