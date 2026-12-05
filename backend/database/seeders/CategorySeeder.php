<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        // Le slug est généré automatiquement à partir du nom (voir Category::booted)
        $names = [
            'Développement web',
            'Data science',
            'Design et UX',
            'Marketing digital',
            'Gestion de projet',
        ];

        foreach ($names as $name) {
            Category::create(['name' => $name]);
        }
    }
}
