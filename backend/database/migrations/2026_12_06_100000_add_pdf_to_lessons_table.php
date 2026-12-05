<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Support PDF facultatif pour chaque leçon (en plus du lien YouTube).
 * Le fichier est rangé sur le disque privé "local" : seul l'API peut le lire,
 * après avoir vérifié les droits (LessonPolicy).
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('lessons', function (Blueprint $table) {
            // Chemin du fichier sur le disque, ex. "lesson-pdfs/Ab12...pdf"
            $table->string('pdf_path')->nullable()->after('video_url');
            // Nom d'origine du fichier, affiché à l'étudiant (ex. "memo-html.pdf")
            $table->string('pdf_name')->nullable()->after('pdf_path');
        });
    }

    public function down(): void
    {
        Schema::table('lessons', function (Blueprint $table) {
            $table->dropColumn(['pdf_path', 'pdf_name']);
        });
    }
};
