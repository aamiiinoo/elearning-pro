<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

class CourseSeeder extends Seeder
{
    /** Dossier des fichiers de démonstration (images de couverture et PDF). */
    private const ASSETS = 'seeders/assets';

    public function run(): void
    {
        // On charge le contenu des formations depuis le fichier de données
        $courses = require database_path('seeders/data/courses.php');

        foreach ($courses as $index => $data) {
            // Les formations publiées sont plus anciennes que les autres
            $createdAt = now()->subMonths(7)->addDays($index * 14);

            $course = Course::create([
                'instructor_id' => User::where('email', $data['instructor'])->value('id'),
                'category_id' => Category::where('slug', $data['category'])->value('id'),
                'title' => $data['title'],
                'description' => $data['description'],
                'level' => $data['level'],
                'status' => $data['status'],
                // Copie l'image dans storage/app/public/covers (null si aucune image prévue)
                'cover_image' => $this->copyAsset('covers', $data['cover'] ?? null, 'public', 'covers'),
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);

            // Les leçons, numérotées dans l'ordre du fichier (position 1, 2, 3...)
            foreach ($data['lessons'] as $position => $lesson) {
                $pdf = $lesson['pdf'] ?? null;

                $course->lessons()->create([
                    'title' => $lesson['title'],
                    // Les paragraphes sont séparés par une ligne vide
                    'content' => implode("\n\n", $lesson['paragraphs']),
                    'video_url' => null, // pas d'URL YouTube inventée
                    // PDF copié sur le disque privé (lu ensuite via GET /api/lessons/{id}/pdf)
                    'pdf_path' => $this->copyAsset('pdfs', $pdf, Lesson::PDF_DISK, 'lesson-pdfs'),
                    'pdf_name' => $pdf,
                    'position' => $position + 1,
                    'duration_minutes' => $lesson['duration'],
                ]);
            }
        }
    }

    /**
     * Copie un fichier de database/seeders/assets/{folder} vers un disque de stockage.
     * Renvoie le chemin sur le disque (à enregistrer en base), ou null s'il n'y a pas de fichier.
     */
    private function copyAsset(string $folder, ?string $file, string $disk, string $target): ?string
    {
        if ($file === null) {
            return null;
        }

        $source = database_path(self::ASSETS."/{$folder}/{$file}");
        if (! is_file($source)) {
            $this->command?->warn("Fichier de démo introuvable : {$source}");

            return null;
        }

        $path = "{$target}/{$file}";
        Storage::disk($disk)->put($path, file_get_contents($source)); // écrase l'ancienne copie à chaque seed

        return $path;
    }
}
