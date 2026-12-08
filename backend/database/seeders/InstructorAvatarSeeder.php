<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Storage;

/**
 * Photos de profil des 3 formateurs de démo (photos Unsplash, voir docs/PHOTOS.md).
 * Les fichiers versionnés de database/seeders/assets/avatars sont copiés sur le disque public.
 *
 * Ce seeder peut être relancé seul sans rien effacer :
 * php artisan db:seed --class=InstructorAvatarSeeder
 */
class InstructorAvatarSeeder extends Seeder
{
    /** E-mail du formateur => fichier de sa photo. */
    private const AVATARS = [
        'formateur@elearning.test' => 'youssef-el-amrani.webp',
        'sophie.martin@elearning.test' => 'sophie-martin.webp',
        'nadia.bennani@elearning.test' => 'nadia-bennani.webp',
    ];

    public function run(): void
    {
        foreach (self::AVATARS as $email => $file) {
            $source = database_path("seeders/assets/avatars/{$file}");
            $user = User::where('email', $email)->first();

            if (! $user || ! is_file($source)) {
                $this->command?->warn("Photo de profil ignorée : {$email}");

                continue;
            }

            $path = "avatars/{$file}";
            Storage::disk('public')->put($path, file_get_contents($source)); // écrase l'ancienne copie
            $user->update(['avatar_path' => $path]);
        }
    }
}
