<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Disease;
use App\Models\DiseaseField;
use App\Models\DiseaseExercise;
use App\Models\DiseaseAdvice;

class DiseaseSeeder extends Seeder
{
    public function run(): void
    {
        // COLESTEROL
        $colesterol = Disease::create([
            'name' => 'Colesterol',
            'slug' => 'colesterol',
            'color' => '#f6953bff',
            'color_dark' => '#af561eff',
            'color_light' => '#fff7efff',
            'icon' => '🧡',
            'description' => 'Mantén tu colesterol bajo control',
        ]);

        $colesterolFields = [
            ['field_id' => 'colesterolTotal', 'label' => 'Colesterol Total (mg/dL)', 'unit' => 'mg/dL', 'type' => 'numero', 'min' => 0, 'max' => 400, 'required' => true, 'order' => 1],
            ['field_id' => 'calorias', 'label' => 'Calorías Consumidas (kcal)', 'unit' => 'kcal', 'type' => 'numero', 'min' => 0, 'max' => 10000, 'required' => true, 'order' => 2],
            ['field_id' => 'tiempoEjercicio', 'label' => 'Tiempo de Ejercicio (min)', 'unit' => 'min', 'type' => 'numero', 'min' => 0, 'max' => 300, 'required' => true, 'order' => 3],
            ['field_id' => 'animo', 'label' => 'Estado de Ánimo', 'type' => 'select', 'options' => json_encode(['Bueno', 'Regular', 'Malo']), 'required' => true, 'order' => 4],
            ['field_id' => 'ldl', 'label' => 'LDL (mg/dL)', 'unit' => 'mg/dL', 'type' => 'numero', 'min' => 0, 'max' => 400, 'required' => false, 'recommended' => true, 'order' => 5],
            ['field_id' => 'hdl', 'label' => 'HDL (mg/dL)', 'unit' => 'mg/dL', 'type' => 'numero', 'min' => 0, 'max' => 100, 'required' => false, 'recommended' => true, 'order' => 6],
            ['field_id' => 'presionSistolica', 'label' => 'Presión Sistólica (mmHg)', 'unit' => 'mmHg', 'type' => 'numero', 'min' => 60, 'max' => 250, 'required' => false, 'recommended' => true, 'order' => 7],
            ['field_id' => 'presionDiastolica', 'label' => 'Presión Diastólica (mmHg)', 'unit' => 'mmHg', 'type' => 'numero', 'min' => 40, 'max' => 150, 'required' => false, 'recommended' => true, 'order' => 8],
            ['field_id' => 'pulso', 'label' => 'Pulso (lpm)', 'unit' => 'lpm', 'type' => 'numero', 'min' => 40, 'max' => 200, 'required' => false, 'recommended' => true, 'order' => 9],
        ];

        foreach ($colesterolFields as $field) {
            $colesterol->fields()->create($field);
        }

        $colesterolExercises = [
            ['name' => 'Caminar', 'duration' => '30 min', 'intensity' => 'Moderado', 'frequency' => 'Diario', 'order' => 1],
            ['name' => 'Nadar', 'duration' => '45 min', 'intensity' => 'Moderado-Alto', 'frequency' => '3x semana', 'order' => 2],
            ['name' => 'Ciclismo', 'duration' => '40 min', 'intensity' => 'Moderado', 'frequency' => '4x semana', 'order' => 3],
            ['name' => 'Trote ligero', 'duration' => '30 min', 'intensity' => 'Moderado-Alto', 'frequency' => '3x semana', 'order' => 4],
        ];

        foreach ($colesterolExercises as $exercise) {
            $colesterol->exercises()->create($exercise);
        }

        $colesterolAdvice = [
            ['advice' => 'Reduce grasas saturadas en tu dieta', 'order' => 1],
            ['advice' => 'Aumenta ejercicio moderado a 150 min/semana', 'order' => 2],
            ['advice' => 'Evita alimentos fritos y ultra procesados', 'order' => 3],
            ['advice' => 'Consume pescado rico en Omega-3 (2-3 veces/semana)', 'order' => 4],
            ['advice' => 'Aumenta fibra soluble (avena, manzana)', 'order' => 5],
            ['advice' => 'Limita sal a 5g diarios', 'order' => 6],
        ];

        foreach ($colesterolAdvice as $advice) {
            $colesterol->advice()->create($advice);
        }

        // HIPERTENSIÓN
        $hipertension = Disease::create([
            'name' => 'Hipertensión',
            'slug' => 'hipertension',
            'color' => '#EF4444',
            'color_dark' => '#7F1D1D',
            'color_light' => '#FEF2F2',
            'icon' => '❤️',
            'description' => 'Controla tu presión arterial',
        ]);

        $hipertensionFields = [
            ['field_id' => 'presionSistolica', 'label' => 'Presión Sistólica (mmHg)', 'unit' => 'mmHg', 'type' => 'numero', 'min' => 60, 'max' => 250, 'required' => true, 'order' => 1],
            ['field_id' => 'presionDiastolica', 'label' => 'Presión Diastólica (mmHg)', 'unit' => 'mmHg', 'type' => 'numero', 'min' => 40, 'max' => 150, 'required' => true, 'order' => 2],
            ['field_id' => 'calorias', 'label' => 'Calorías Consumidas (kcal)', 'unit' => 'kcal', 'type' => 'numero', 'min' => 0, 'max' => 10000, 'required' => true, 'order' => 3],
            ['field_id' => 'tiempoEjercicio', 'label' => 'Tiempo de Ejercicio (min)', 'unit' => 'min', 'type' => 'numero', 'min' => 0, 'max' => 300, 'required' => true, 'order' => 4],
            ['field_id' => 'animo', 'label' => 'Estado de Ánimo', 'type' => 'select', 'options' => json_encode(['Bueno', 'Regular', 'Malo']), 'required' => true, 'order' => 5],
            ['field_id' => 'pulso', 'label' => 'Pulso (lpm)', 'unit' => 'lpm', 'type' => 'numero', 'min' => 40, 'max' => 200, 'required' => false, 'recommended' => true, 'order' => 6],
            ['field_id' => 'peso', 'label' => 'Peso Actual (kg)', 'unit' => 'kg', 'type' => 'numero', 'min' => 20, 'max' => 300, 'required' => false, 'recommended' => true, 'order' => 7],
        ];

        foreach ($hipertensionFields as $field) {
            $hipertension->fields()->create($field);
        }

        $hipertensionExercises = [
            ['name' => 'Yoga', 'duration' => '45 min', 'intensity' => 'Bajo', 'frequency' => '5x semana', 'order' => 1],
            ['name' => 'Meditación', 'duration' => '15 min', 'intensity' => 'Bajo', 'frequency' => 'Diario', 'order' => 2],
            ['name' => 'Caminar al aire libre', 'duration' => '45 min', 'intensity' => 'Bajo', 'frequency' => 'Diario', 'order' => 3],
            ['name' => 'Tai Chi', 'duration' => '30 min', 'intensity' => 'Bajo', 'frequency' => '3x semana', 'order' => 4],
        ];

        foreach ($hipertensionExercises as $exercise) {
            $hipertension->exercises()->create($exercise);
        }

        $hipertensionAdvice = [
            ['advice' => 'Reduce la ingesta de sodio a menos de 2.3g/día', 'order' => 1],
            ['advice' => 'Practica técnicas de relajación diariamente', 'order' => 2],
            ['advice' => 'Realiza ejercicio aeróbico 150 min/semana', 'order' => 3],
            ['advice' => 'Evita el estrés excesivo y duerme 7-8 horas', 'order' => 4],
            ['advice' => 'Limita consumo de alcohol', 'order' => 5],
            ['advice' => 'Mantén un peso saludable (IMC 18.5-24.9)', 'order' => 6],
        ];

        foreach ($hipertensionAdvice as $advice) {
            $hipertension->advice()->create($advice);
        }

        // DIABETES
        $diabetes = Disease::create([
            'name' => 'Diabetes',
            'slug' => 'diabetes',
            'color' => '#e4c633ff',
            'color_dark' => '#af9c0bff',
            'color_light' => '#FAF5FF',
            'icon' => '💛',
            'description' => 'Monitorea tu glucosa regularmente',
        ]);

        $diabetesFields = [
            ['field_id' => 'glucosa', 'label' => 'Glucosa en Sangre (mg/dL)', 'unit' => 'mg/dL', 'type' => 'numero', 'min' => 40, 'max' => 600, 'required' => true, 'order' => 1],
            ['field_id' => 'calorias', 'label' => 'Calorías Consumidas (kcal)', 'unit' => 'kcal', 'type' => 'numero', 'min' => 0, 'max' => 10000, 'required' => true, 'order' => 2],
            ['field_id' => 'tiempoEjercicio', 'label' => 'Tiempo de Ejercicio (min)', 'unit' => 'min', 'type' => 'numero', 'min' => 0, 'max' => 300, 'required' => true, 'order' => 3],
            ['field_id' => 'animo', 'label' => 'Estado de Ánimo', 'type' => 'select', 'options' => json_encode(['Bueno', 'Regular', 'Malo']), 'required' => true, 'order' => 4],
            ['field_id' => 'pulso', 'label' => 'Pulso (lpm)', 'unit' => 'lpm', 'type' => 'numero', 'min' => 40, 'max' => 200, 'required' => false, 'recommended' => true, 'order' => 5],
            ['field_id' => 'presionSistolica', 'label' => 'Presión Sistólica (mmHg)', 'unit' => 'mmHg', 'type' => 'numero', 'min' => 60, 'max' => 250, 'required' => false, 'recommended' => true, 'order' => 6],
            ['field_id' => 'presionDiastolica', 'label' => 'Presión Diastólica (mmHg)', 'unit' => 'mmHg', 'type' => 'numero', 'min' => 40, 'max' => 150, 'required' => false, 'recommended' => true, 'order' => 7],
            ['field_id' => 'ingestaHidratos', 'label' => 'Ingesta de Hidratos (g)', 'unit' => 'g', 'type' => 'numero', 'min' => 0, 'max' => 500, 'required' => false, 'recommended' => true, 'order' => 8],
        ];

        foreach ($diabetesFields as $field) {
            $diabetes->fields()->create($field);
        }

        $diabetesExercises = [
            ['name' => 'Caminar después de comer', 'duration' => '15 min', 'intensity' => 'Bajo', 'frequency' => 'Diario', 'order' => 1],
            ['name' => 'Pilates', 'duration' => '30 min', 'intensity' => 'Moderado', 'frequency' => '3x semana', 'order' => 2],
            ['name' => 'Entrenamiento de resistencia', 'duration' => '30 min', 'intensity' => 'Moderado', 'frequency' => '2x semana', 'order' => 3],
            ['name' => 'Natación', 'duration' => '30 min', 'intensity' => 'Moderado', 'frequency' => '2x semana', 'order' => 4],
        ];

        foreach ($diabetesExercises as $exercise) {
            $diabetes->exercises()->create($exercise);
        }

        $diabetesAdvice = [
            ['advice' => 'Controla la ingesta de azúcares simples', 'order' => 1],
            ['advice' => 'Come carbohidratos complejos de bajo índice glucémico', 'order' => 2],
            ['advice' => 'Realiza pruebas de glucosa regularmente', 'order' => 3],
            ['advice' => 'Mantén un horario regular de comidas', 'order' => 4],
            ['advice' => 'Realiza ejercicio moderado después de comer', 'order' => 5],
            ['advice' => 'Bebe agua y evita bebidas azucaradas', 'order' => 6],
        ];

        foreach ($diabetesAdvice as $advice) {
            $diabetes->advice()->create($advice);
        }

        // SOBREPESO/OBESIDAD
        $sobrepeso = Disease::create([
            'name' => 'Sobrepeso/Obesidad',
            'slug' => 'sobrepeso',
            'color' => '#16cbf9ff',
            'color_dark' => '#0e5792ff',
            'color_light' => '#FFF7ED',
            'icon' => '💙',
            'description' => 'Controla tu peso de forma saludable',
        ]);

        $sobrepesoFields = [
            ['field_id' => 'peso', 'label' => 'Peso Actual (kg)', 'unit' => 'kg', 'type' => 'numero', 'min' => 20, 'max' => 300, 'required' => true, 'order' => 1],
            ['field_id' => 'altura', 'label' => 'Altura (cm)', 'unit' => 'cm', 'type' => 'numero', 'min' => 100, 'max' => 250, 'required' => true, 'order' => 2],
            ['field_id' => 'imc', 'label' => 'IMC', 'type' => 'numero', 'required' => false, 'automatic' => true, 'visible' => true, 'order' => 3],
            ['field_id' => 'calorias', 'label' => 'Calorías Consumidas (kcal)', 'unit' => 'kcal', 'type' => 'numero', 'min' => 0, 'max' => 10000, 'required' => true, 'order' => 4],
            ['field_id' => 'tiempoEjercicio', 'label' => 'Tiempo de Ejercicio (min)', 'unit' => 'min', 'type' => 'numero', 'min' => 0, 'max' => 300, 'required' => true, 'order' => 5],
            ['field_id' => 'animo', 'label' => 'Estado de Ánimo', 'type' => 'select', 'options' => json_encode(['Bueno', 'Regular', 'Malo']), 'required' => true, 'order' => 6],
            ['field_id' => 'pulso', 'label' => 'Pulso (lpm)', 'unit' => 'lpm', 'type' => 'numero', 'min' => 40, 'max' => 200, 'required' => false, 'recommended' => true, 'order' => 7],
            ['field_id' => 'presionSistolica', 'label' => 'Presión Sistólica (mmHg)', 'unit' => 'mmHg', 'type' => 'numero', 'min' => 60, 'max' => 250, 'required' => false, 'recommended' => true, 'order' => 8],
            ['field_id' => 'presionDiastolica', 'label' => 'Presión Diastólica (mmHg)', 'unit' => 'mmHg', 'type' => 'numero', 'min' => 40, 'max' => 150, 'required' => false, 'recommended' => true, 'order' => 9],
            ['field_id' => 'perimetroCintura', 'label' => 'Perímetro Cintura (cm)', 'unit' => 'cm', 'type' => 'numero', 'min' => 30, 'max' => 200, 'required' => false, 'recommended' => true, 'order' => 10],
        ];

        foreach ($sobrepesoFields as $field) {
            $sobrepeso->fields()->create($field);
        }

        $sobrepesoExercises = [
            ['name' => 'Sentadillas', 'duration' => '3 series', 'intensity' => 'Alto', 'frequency' => '4x semana', 'order' => 1],
            ['name' => 'Flexiones en pared', 'duration' => '3 series', 'intensity' => 'Alto', 'frequency' => '3x semana', 'order' => 2],
            ['name' => 'Burpees', 'duration' => '3 series', 'intensity' => 'Muy Alto', 'frequency' => '2x semana', 'order' => 3],
            ['name' => 'Saltar cuerda', 'duration' => '15 min', 'intensity' => 'Alto', 'frequency' => '3x semana', 'order' => 4],
            ['name' => 'HIIT', 'duration' => '20 min', 'intensity' => 'Muy Alto', 'frequency' => '2x semana', 'order' => 5],
        ];

        foreach ($sobrepesoExercises as $exercise) {
            $sobrepeso->exercises()->create($exercise);
        }

        $sobrepesoAdvice = [
            ['advice' => 'Realiza actividad física diaria (al menos 30 min)', 'order' => 1],
            ['advice' => 'Mantén una dieta balanceada y variada', 'order' => 2],
            ['advice' => 'Bebe al menos 8 vasos de agua diarios', 'order' => 3],
            ['advice' => 'Duerme 7-8 horas diarias', 'order' => 4],
            ['advice' => 'Evita alimentos ultraprocesados', 'order' => 5],
            ['advice' => 'Come despacio y mastica bien los alimentos', 'order' => 6],
        ];

        foreach ($sobrepesoAdvice as $advice) {
            $sobrepeso->advice()->create($advice);
        }
    }
}
