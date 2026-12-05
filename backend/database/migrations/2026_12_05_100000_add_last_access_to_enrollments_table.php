<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Retient la dernière leçon ouverte par l'étudiant dans chaque formation.
 * Sert au tableau de bord étudiant : « Dernière formation consultée » et « Reprendre l'apprentissage ».
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('enrollments', function (Blueprint $table) {
            // Si la leçon est supprimée par le formateur, on remet simplement la valeur à NULL
            $table->foreignId('last_lesson_id')->nullable()->after('course_id')
                ->constrained('lessons')->nullOnDelete();
            $table->timestamp('last_accessed_at')->nullable()->after('completed_at');
        });
    }

    public function down(): void
    {
        Schema::table('enrollments', function (Blueprint $table) {
            $table->dropConstrainedForeignId('last_lesson_id');
            $table->dropColumn('last_accessed_at');
        });
    }
};
