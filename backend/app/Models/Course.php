<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class Course extends Model
{
    use HasFactory;

    // Statuts possibles d'une formation
    public const STATUS_DRAFT = 'draft';

    public const STATUS_PENDING = 'pending';

    public const STATUS_PUBLISHED = 'published';

    public const STATUS_REJECTED = 'rejected';

    public const LEVELS = ['beginner', 'intermediate', 'advanced'];

    protected $fillable = [
        'instructor_id', 'category_id', 'title', 'slug', 'description',
        'level', 'cover_image', 'status', 'rejection_reason',
    ];

    /**
     * À la création, on génère un slug unique à partir du titre.
     * Le slug ne change plus ensuite : les liens partagés restent valides.
     */
    protected static function booted(): void
    {
        static::creating(function (Course $course) {
            if (empty($course->slug)) {
                $course->slug = static::uniqueSlug($course->title);
            }
        });
    }

    /** "Laravel pour débutants" -> "laravel-pour-debutants" (ou "-2", "-3"... si déjà pris). */
    public static function uniqueSlug(string $title): string
    {
        $base = Str::slug($title) ?: 'formation';
        $slug = $base;
        $i = 2;

        while (static::where('slug', $slug)->exists()) {
            $slug = $base.'-'.$i;
            $i++;
        }

        return $slug;
    }

    // ----- Relations -----

    public function instructor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'instructor_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /** Les leçons, toujours triées par position. */
    public function lessons(): HasMany
    {
        return $this->hasMany(Lesson::class)->orderBy('position');
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }

    /** Les étudiants inscrits (via la table enrollments). */
    public function students(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'enrollments')
            ->withPivot('completed_at')
            ->withTimestamps();
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    // ----- Scopes (filtres réutilisables) -----

    /** Course::published() = seulement les formations visibles dans le catalogue. */
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_PUBLISHED);
    }

    // ----- Méthodes pratiques -----

    public function isPublished(): bool
    {
        return $this->status === self::STATUS_PUBLISHED;
    }

    /**
     * Règle métier : quand le contenu d'une formation PUBLIÉE change (infos ou leçons),
     * elle repasse en validation et quitte le catalogue jusqu'à la décision de l'admin.
     * Renvoie true si le statut a changé (pour adapter le message de réponse).
     */
    public function sendBackToReviewIfPublished(): bool
    {
        if (! $this->isPublished()) {
            return false;
        }

        $this->update(['status' => self::STATUS_PENDING, 'rejection_reason' => null]);

        return true;
    }

    /** URL publique complète de l'image de couverture (ou null). */
    public function coverUrl(): ?string
    {
        return $this->cover_image ? Storage::disk('public')->url($this->cover_image) : null;
    }
}
