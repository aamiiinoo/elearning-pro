<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Category extends Model
{
    use HasFactory;

    protected $fillable = ['name', 'slug'];

    /**
     * booted() est appelé une fois par Laravel : on y branche des "events".
     * Ici, avant chaque enregistrement, on calcule le slug à partir du nom.
     */
    protected static function booted(): void
    {
        static::saving(function (Category $category) {
            if ($category->isDirty('name') || empty($category->slug)) {
                $category->slug = Str::slug($category->name);
            }
        });
    }

    public function courses(): HasMany
    {
        return $this->hasMany(Course::class);
    }
}
