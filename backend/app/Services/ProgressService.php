<?php

namespace App\Services;

use App\Models\Course;
use App\Models\Enrollment;
use App\Models\LessonCompletion;
use App\Models\User;
use Illuminate\Support\Collection;

/**
 * Tout le calcul de progression est regroupé ici, pour ne pas le répéter
 * dans plusieurs controllers.
 *
 * Progression = leçons terminées / nombre total de leçons, en %.
 */
class ProgressService
{
    /** Construit le tableau de progression renvoyé à l'API. */
    public function make(int $completed, int $total): array
    {
        return [
            'completed_lessons' => $completed,
            'total_lessons' => $total,
            // On évite la division par zéro si la formation n'a pas de leçon
            'percent' => $total > 0 ? (int) round($completed * 100 / $total) : 0,
        ];
    }

    /** Progression d'un utilisateur dans une formation (2 petites requêtes). */
    public function forUser(User $user, Course $course): array
    {
        $total = $course->lessons()->count();
        $completed = $this->completedCount($user->id, $course->id);

        return $this->make($completed, $total);
    }

    /** Nombre de leçons de la formation terminées par l'utilisateur. */
    public function completedCount(int $userId, int $courseId): int
    {
        return LessonCompletion::where('user_id', $userId)
            ->whereHas('lesson', fn ($q) => $q->where('course_id', $courseId))
            ->count();
    }

    /**
     * Pour plusieurs formations à la fois : [course_id => nombre de leçons terminées].
     * Une seule requête SQL groupée, au lieu d'une requête par formation (pas de N+1).
     */
    public function completedCountsByCourse(int $userId, array $courseIds): Collection
    {
        return LessonCompletion::query()
            ->join('lessons', 'lessons.id', '=', 'lesson_completions.lesson_id')
            ->where('lesson_completions.user_id', $userId)
            ->whereIn('lessons.course_id', $courseIds)
            ->groupBy('lessons.course_id')
            ->selectRaw('lessons.course_id, COUNT(*) as total')
            ->pluck('total', 'lessons.course_id');
    }

    /**
     * Met à jour completed_at d'une inscription :
     * rempli à 100 %, remis à null sinon (ex. leçon "dé-cochée" ou nouvelle leçon ajoutée).
     */
    public function syncEnrollment(Enrollment $enrollment): void
    {
        $progress = $this->make(
            $this->completedCount($enrollment->user_id, $enrollment->course_id),
            Course::find($enrollment->course_id)->lessons()->count(),
        );

        $isComplete = $progress['total_lessons'] > 0 && $progress['percent'] === 100;

        if ($isComplete && $enrollment->completed_at === null) {
            $enrollment->update(['completed_at' => now()]);
        } elseif (! $isComplete && $enrollment->completed_at !== null) {
            $enrollment->update(['completed_at' => null]);
        }
    }

    /** Recalcule toutes les inscriptions d'une formation (après ajout/suppression de leçon). */
    public function syncCourse(Course $course): void
    {
        foreach ($course->enrollments()->get() as $enrollment) {
            $this->syncEnrollment($enrollment);
        }
    }
}
