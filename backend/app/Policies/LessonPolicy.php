<?php

namespace App\Policies;

use App\Models\Lesson;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class LessonPolicy
{
    /**
     * Lire le contenu d'une leçon : étudiant inscrit, formateur propriétaire ou admin.
     * On ne peut s'inscrire qu'à une formation publiée : un inscrit garde donc l'accès
     * même si la formation repasse en validation après une modification du formateur.
     */
    public function view(User $user, Lesson $lesson): Response
    {
        $course = $lesson->course;

        if ($user->isAdmin() || $user->id === $course->instructor_id) {
            return Response::allow();
        }

        if ($user->isEnrolledIn($course)) {
            return Response::allow();
        }

        return Response::deny('Inscrivez-vous à cette formation pour accéder au contenu des leçons.');
    }

    /** Marquer une leçon comme terminée : seulement un étudiant inscrit. */
    public function complete(User $user, Lesson $lesson): Response
    {
        $course = $lesson->course;

        if ($user->isStudent() && $user->isEnrolledIn($course)) {
            return Response::allow();
        }

        return Response::deny('Vous devez être inscrit à cette formation pour suivre votre progression.');
    }
}
