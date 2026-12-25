<?php

namespace Database\Seeders;

use App\Models\Consejo;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class ConsejoSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $consejos = [
            // Colesterol
            ['enfermedad' => 'colesterol', 'texto' => 'Reduce grasas saturadas', 'icono' => '🧡'],
            ['enfermedad' => 'colesterol', 'texto' => 'Aumenta ejercicio moderado', 'icono' => '🧡'],
            ['enfermedad' => 'colesterol', 'texto' => 'Evita alimentos fritos', 'icono' => '🧡'],
            ['enfermedad' => 'colesterol', 'texto' => 'Consume pescado rico en Omega-3', 'icono' => '🧡'],
            
            // Sobrepeso
            ['enfermedad' => 'sobrepeso', 'texto' => 'Realiza actividad física diaria', 'icono' => '💙'],
            ['enfermedad' => 'sobrepeso', 'texto' => 'Mantén una dieta balanceada', 'icono' => '💙'],
            ['enfermedad' => 'sobrepeso', 'texto' => 'Bebe mucha agua', 'icono' => '💙'],
            ['enfermedad' => 'sobrepeso', 'texto' => 'Duerme 7-8 horas diarias', 'icono' => '💙'],
            
            // Hipertensión
            ['enfermedad' => 'hipertension', 'texto' => 'Reduce la ingesta de sodio', 'icono' => '❤️'],
            ['enfermedad' => 'hipertension', 'texto' => 'Practica técnicas de relajación', 'icono' => '❤️'],
            ['enfermedad' => 'hipertension', 'texto' => 'Realiza ejercicio regular', 'icono' => '❤️'],
            ['enfermedad' => 'hipertension', 'texto' => 'Evita el estrés excesivo', 'icono' => '❤️'],
            
            // Diabetes
            ['enfermedad' => 'diabetes', 'texto' => 'Controla ingesta de carbohidratos', 'icono' => '💜'],
            ['enfermedad' => 'diabetes', 'texto' => 'Monitorea tu glucosa diariamente', 'icono' => '💜'],
            ['enfermedad' => 'diabetes', 'texto' => 'Realiza actividad física regular', 'icono' => '💜'],
            ['enfermedad' => 'diabetes', 'texto' => 'Mantén un peso saludable', 'icono' => '💜'],
        ];

        foreach ($consejos as $consejo) {
            Consejo::create($consejo);
        }
    }
}
