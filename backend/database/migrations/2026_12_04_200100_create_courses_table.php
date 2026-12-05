<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('courses', function (Blueprint $table) {
            $table->id();
            // Le formateur propriétaire : si son compte est supprimé, ses formations le sont aussi
            $table->foreignId('instructor_id')->constrained('users')->cascadeOnDelete();
            // On empêche de supprimer une catégorie qui contient encore des formations
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->text('description');
            $table->enum('level', ['beginner', 'intermediate', 'advanced'])->default('beginner');
            $table->string('cover_image')->nullable();
            // Cycle de vie : draft -> pending -> published ou rejected
            $table->enum('status', ['draft', 'pending', 'published', 'rejected'])->default('draft');
            $table->text('rejection_reason')->nullable();
            $table->timestamps();

            // Index utile : le catalogue filtre toujours sur le statut
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('courses');
    }
};
