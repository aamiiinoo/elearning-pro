<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * php artisan migrate:fresh --seed exécute ces seeders dans l'ordre :
     * les utilisateurs et catégories d'abord, car les formations en dépendent.
     */
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            InstructorAvatarSeeder::class,
            CategorySeeder::class,
            CourseSeeder::class,
            EnrollmentSeeder::class,
        ]);
    }
}
