<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Disease;
use Illuminate\Http\Request;

class DiseaseController extends Controller
{
    /**
     * Obtener todas las enfermedades con sus campos, ejercicios y consejos
     */
    public function index()
    {
        $diseases = Disease::with(['fields', 'exercises', 'advice'])->get();
        
        return response()->json([
            'success' => true,
            'data' => $diseases,
        ]);
    }

    /**
     * Obtener una enfermedad específica por ID
     */
    public function show($id)
    {
        $disease = Disease::with(['fields', 'exercises', 'advice'])->find($id);
        
        if (!$disease) {
            return response()->json([
                'success' => false,
                'message' => 'Enfermedad no encontrada',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $disease,
        ]);
    }

    /**
     * Obtener una enfermedad por su slug
     */
    public function bySlug($slug)
    {
        $disease = Disease::where('slug', $slug)->with(['fields', 'exercises', 'advice'])->first();
        
        if (!$disease) {
            return response()->json([
                'success' => false,
                'message' => 'Enfermedad no encontrada',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $disease,
        ]);
    }

    /**
     * Obtener solo los campos de una enfermedad
     */
    public function getFields($diseaseId)
    {
        $disease = Disease::find($diseaseId);
        
        if (!$disease) {
            return response()->json([
                'success' => false,
                'message' => 'Enfermedad no encontrada',
            ], 404);
        }

        $fields = $disease->fields;

        return response()->json([
            'success' => true,
            'data' => $fields,
        ]);
    }

    /**
     * Obtener solo los ejercicios de una enfermedad
     */
    public function getExercises($diseaseId)
    {
        $disease = Disease::find($diseaseId);
        
        if (!$disease) {
            return response()->json([
                'success' => false,
                'message' => 'Enfermedad no encontrada',
            ], 404);
        }

        $exercises = $disease->exercises;

        return response()->json([
            'success' => true,
            'data' => $exercises,
        ]);
    }

    /**
     * Obtener solo los consejos de una enfermedad
     */
    public function getAdvice($diseaseId)
    {
        $disease = Disease::find($diseaseId);
        
        if (!$disease) {
            return response()->json([
                'success' => false,
                'message' => 'Enfermedad no encontrada',
            ], 404);
        }

        $advice = $disease->advice;

        return response()->json([
            'success' => true,
            'data' => $advice,
        ]);
    }
}
