<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Tous les comptes de démo ont le mot de passe "password"
        // (le cast "hashed" du model User le hache automatiquement).
        $password = 'password';

        // L'administrateur : il ne peut venir que des seeders
        User::create([
            'name' => 'Administrateur',
            'email' => 'admin@elearning.test',
            'password' => $password,
            'role' => User::ROLE_ADMIN,
        ]);

        // 3 formateurs
        $instructors = [
            ['Youssef El Amrani', 'formateur@elearning.test'],
            ['Sophie Martin', 'sophie.martin@elearning.test'],
            ['Nadia Bennani', 'nadia.bennani@elearning.test'],
        ];
        foreach ($instructors as [$name, $email]) {
            User::create([
                'name' => $name,
                'email' => $email,
                'password' => $password,
                'role' => User::ROLE_INSTRUCTOR,
                'created_at' => now()->subMonths(8),
            ]);
        }

        // 9 étudiants (le premier est le compte de démo principal)
        $students = [
            ['Sara Idrissi', 'etudiant@elearning.test'],
            ['Omar Tazi', 'omar.tazi@elearning.test'],
            ['Lina Haddad', 'lina.haddad@elearning.test'],
            ['Hamza Ouali', 'hamza.ouali@elearning.test'],
            ['Chloé Dubois', 'chloe.dubois@elearning.test'],
            ['Mehdi Alaoui', 'mehdi.alaoui@elearning.test'],
            ['Imane Berrada', 'imane.berrada@elearning.test'],
            ['Lucas Bernard', 'lucas.bernard@elearning.test'],
            ['Salma Kettani', 'salma.kettani@elearning.test'],
        ];
        foreach ($students as $index => [$name, $email]) {
            User::create([
                'name' => $name,
                'email' => $email,
                'password' => $password,
                'role' => User::ROLE_STUDENT,
                // Inscriptions sur la plateforme réparties dans le temps
                'created_at' => now()->subMonths(6)->addDays($index * 12),
            ]);
        }
    }
}
