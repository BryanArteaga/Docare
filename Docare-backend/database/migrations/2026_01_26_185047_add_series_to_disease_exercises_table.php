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
        Schema::table('disease_exercises', function (Blueprint $table) {
            $table->integer('series')->nullable()->default(null);
            $table->decimal('tiempo_serie', 5, 2)->nullable()->default(null);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('disease_exercises', function (Blueprint $table) {
            $table->dropColumn(['series', 'tiempo_serie']);
        });
    }
};
