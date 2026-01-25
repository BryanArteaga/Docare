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
        Schema::table('users', function (Blueprint $table) {
            // Primero dropear la columna vieja si existe
            if (Schema::hasColumn('users', 'enfermedad_seleccionada')) {
                $table->dropColumn('enfermedad_seleccionada');
            }
            
            // Añadir columna nueva para almacenar JSON
            $table->json('enfermedades_seleccionadas')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('enfermedad_seleccionada')->nullable();
            $table->dropColumn('enfermedades_seleccionadas');
        });
    }
};
