<?php

namespace Database\Seeders;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\LessonCompletion;
use App\Models\Review;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

/**
 * Crée des inscriptions, des leçons terminées et des avis,
 * pour que les tableaux de bord aient des données à afficher.
 */
class EnrollmentSeeder extends Seeder
{
    /** Quelques commentaires réalistes, associés à une note. */
    private array $comments = [
        5 => [
            'Formation très claire, les explications sont progressives et les exemples concrets.',
            'Excellent contenu, j’ai enfin compris des notions qui me bloquaient depuis longtemps.',
            'Parfait pour démarrer. Le formateur va droit au but.',
        ],
        4 => [
            'Très bonne formation, j’aurais aimé un ou deux exercices de plus.',
            'Contenu de qualité et bien structuré. Je recommande.',
            'Bonne progression, quelques passages un peu rapides.',
        ],
        3 => [
            'Correct dans l’ensemble, mais certaines leçons mériteraient plus d’exemples.',
            'Utile pour réviser les bases, un peu léger sur la pratique.',
        ],
        2 => [
            'Le contenu est intéressant mais trop théorique à mon goût.',
        ],
    ];

    public function run(): void
    {
        // Graine fixe : les données générées sont identiques à chaque exécution
        mt_srand(2026);

        $courses = Course::published()->with('lessons')->orderBy('id')->get();
        $students = User::where('role', User::ROLE_STUDENT)->orderBy('id')->get();

        // --- Le compte de démo principal : un parcours connu et facile à montrer ---
        $demo = $students->firstWhere('email', 'etudiant@elearning.test');
        $this->enroll($demo, $courses[0], now()->subMonths(3), $courses[0]->lessons->count(), 5);  // terminée + avis
        $this->enroll($demo, $courses[1], now()->subMonths(2), 3, null);                            // en cours
        $this->enroll($demo, $courses[3], now()->subWeeks(2), 1, null);                             // commencée

        // --- Les autres étudiants : inscriptions variées ---
        foreach ($students->where('email', '!=', 'etudiant@elearning.test') as $student) {
            // Chaque étudiant suit entre 2 et 4 formations au hasard
            // (on trie par un nombre aléatoire = mélange reproductible grâce à mt_srand)
            $picked = $courses->sortBy(fn () => mt_rand())->take(mt_rand(2, 4));

            foreach ($picked as $course) {
                // Date d'inscription dans les 6 derniers mois
                $date = now()->subDays(mt_rand(3, 180));
                $total = $course->lessons->count();
                // Nombre de leçons terminées : 35 % des étudiants finissent, les autres sont en cours
                $done = mt_rand(1, 100) <= 35 ? $total : mt_rand(0, $total - 1);
                // Un étudiant avancé laisse souvent un avis
                $rating = ($done >= $total / 2 && mt_rand(1, 10) <= 8) ? $this->randomRating() : null;

                $this->enroll($student, $course, $date, $done, $rating);
            }
        }
    }

    /**
     * Inscrit un étudiant, marque les $done premières leçons comme terminées
     * et ajoute éventuellement un avis.
     */
    private function enroll(User $student, Course $course, Carbon $date, int $done, ?int $rating): void
    {
        $total = $course->lessons->count();

        $enrollment = Enrollment::create([
            'user_id' => $student->id,
            'course_id' => $course->id,
            // Formation terminée = 100 % des leçons
            'completed_at' => $done === $total ? $this->notInFuture($date->copy()->addDays(10)) : null,
            'created_at' => $date,
            'updated_at' => $date,
        ]);

        foreach ($course->lessons->take($done) as $i => $lesson) {
            LessonCompletion::create([
                'user_id' => $student->id,
                'lesson_id' => $lesson->id,
                'created_at' => $this->notInFuture($date->copy()->addDays($i + 1)),
                'updated_at' => $this->notInFuture($date->copy()->addDays($i + 1)),
            ]);
        }

        // Dernière leçon consultée = la dernière terminée (pour « Reprendre l'apprentissage »)
        if ($done > 0) {
            $enrollment->update([
                'last_lesson_id' => $course->lessons[$done - 1]->id,
                'last_accessed_at' => $this->notInFuture($date->copy()->addDays($done)),
            ]);
        }

        if ($rating !== null) {
            $comments = $this->comments[$rating];
            Review::create([
                'user_id' => $student->id,
                'course_id' => $course->id,
                'rating' => $rating,
                'comment' => $comments[mt_rand(0, count($comments) - 1)],
                'created_at' => $this->notInFuture($enrollment->created_at->copy()->addDays(12)),
                'updated_at' => $this->notInFuture($enrollment->created_at->copy()->addDays(12)),
            ]);
        }
    }

    /** Une date de démo ne doit jamais être dans le futur : on la limite à « maintenant ». */
    private function notInFuture(Carbon $date): Carbon
    {
        return $date->isFuture() ? now() : $date;
    }

    /** Note entre 2 et 5, avec plus de bonnes notes que de mauvaises. */
    private function randomRating(): int
    {
        $pool = [5, 5, 5, 4, 4, 4, 4, 3, 3, 2];

        return $pool[mt_rand(0, count($pool) - 1)];
    }
}
