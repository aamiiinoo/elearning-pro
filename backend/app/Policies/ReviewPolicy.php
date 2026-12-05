<?php

namespace App\Policies;

use App\Models\Course;
use App\Models\Review;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class ReviewPolicy
{
    /** Laisser un avis : étudiant inscrit à la formation. */
    public function create(User $user, Course $course): Response
    {
        return $user->isStudent() && $user->isEnrolledIn($course)
            ? Response::allow()
            : Response::deny('Seuls les étudiants inscrits à cette formation peuvent laisser un avis.');
    }

    /** Modifier : seulement l'auteur. */
    public function update(User $user, Review $review): Response
    {
        return $user->id === $review->user_id
            ? Response::allow()
            : Response::deny('Vous ne pouvez modifier que vos propres avis.');
    }

    /** Supprimer : l'auteur, ou un admin (modération). */
    public function delete(User $user, Review $review): Response
    {
        return $user->id === $review->user_id || $user->isAdmin()
            ? Response::allow()
            : Response::deny('Vous ne pouvez supprimer que vos propres avis.');
    }
}
