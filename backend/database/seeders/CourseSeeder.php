<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Course;
use App\Models\User;
use Illuminate\Database\Seeder;

class CourseSeeder extends Seeder
{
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
                // N'invente pas d'image : la couverture est un dégradé côté frontend
                'cover_image' => null,
                'created_at' => $createdAt,
                'updated_at' => $createdAt,
            ]);

            // Les leçons, numérotées dans l'ordre du fichier (position 1, 2, 3...)
            foreach ($data['lessons'] as $position => $lesson) {
                $course->lessons()->create([
                    'title' => $lesson['title'],
                    // Les paragraphes sont séparés par une ligne vide
                    'content' => implode("\n\n", $lesson['paragraphs']),
                    'video_url' => null, // pas d'URL YouTube inventée
                    'position' => $position + 1,
                    'duration_minutes' => $lesson['duration'],
                ]);
            }
        }
    }
}
