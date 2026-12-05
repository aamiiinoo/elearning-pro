<?php

namespace App\Policies;

use App\Models\Course;
use App\Models\User;
use Illuminate\Auth\Access\Response;

/**
 * Règles d'accès aux formations.
 * Laravel trouve cette Policy tout seul grâce au nom : Course -> CoursePolicy.
 * Dans un controller : Gate::authorize('update', $course) -> 403 si refusé.
 */
class CoursePolicy
{
    /**
     * Voir la page d'une formation : publiée, ou bien propriétaire / admin (aperçu),
     * ou étudiant déjà inscrit (la formation peut être repassée en validation après une modification).
     */
    public function view(?User $user, Course $course): bool
    {
        if ($course->isPublished()) {
            return true;
        }

        return $user !== null && ($this->owns($user, $course) || $user->isAdmin() || $user->isEnrolledIn($course));
    }

    /** Gérer la formation (éditeur, leçons, inscrits) : seulement le propriétaire. */
    public function manage(User $user, Course $course): Response
    {
        return $this->owns($user, $course)
            ? Response::allow()
            : Response::deny('Cette formation ne vous appartient pas.');
    }

    /**
     * Modifier : seulement le propriétaire, quel que soit le statut.
     * Une formation en attente reste modifiable : l'admin examine toujours la dernière version.
     */
    public function update(User $user, Course $course): Response
    {
        return $this->manage($user, $course);
    }

    /** Supprimer : seulement le propriétaire. */
    public function delete(User $user, Course $course): Response
    {
        return $this->manage($user, $course);
    }

    /** Envoyer en validation : propriétaire, et seulement depuis "brouillon" ou "refusée". */
    public function submit(User $user, Course $course): Response
    {
        if (! $this->owns($user, $course)) {
            return Response::deny('Cette formation ne vous appartient pas.');
        }

        if (! in_array($course->status, [Course::STATUS_DRAFT, Course::STATUS_REJECTED], true)) {
            return Response::deny('Seule une formation en brouillon ou refusée peut être envoyée en validation.');
        }

        return Response::allow();
    }

    private function owns(User $user, Course $course): bool
    {
        return $user->id === $course->instructor_id;
    }
}
