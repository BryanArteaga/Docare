<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('disease_fields', function (Blueprint $table) {
            $table->id();
            $table->foreignId('disease_id')->constrained('diseases')->cascadeOnDelete();
            $table->string('field_id'); // colesterolTotal, presionSistolica, etc
            $table->string('label');
            $table->string('unit')->nullable();
            $table->string('type')->default('numero'); // numero, select, texto
            $table->json('options')->nullable(); // para select
            $table->integer('min')->nullable();
            $table->integer('max')->nullable();
            $table->boolean('required')->default(true);
            $table->boolean('recommended')->default(false);
            $table->boolean('automatic')->default(false);
            $table->boolean('visible')->default(true);
            $table->integer('order')->default(0);
            $table->timestamps();
            
            $table->unique(['disease_id', 'field_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('disease_fields');
    }
};
