<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ConsejoController;
use App\Http\Controllers\RegistroController;
use App\Http\Controllers\Api\DiseaseController;

// Rutas públicas
Route::post('/register', [UserController::class, 'register']);
Route::post('/login', [UserController::class, 'login']);

// Debug endpoint
Route::get('/debug/last-user', function () {
    $user = \App\Models\User::latest()->first();
    return response()->json(['user' => $user]);
});

// Rutas públicas para consejos
Route::get('/consejos/{enfermedad}', [ConsejoController::class, 'getByEnfermedad']);
Route::get('/consejos', [ConsejoController::class, 'getAll']);

// Rutas públicas para enfermedades
Route::get('/diseases', [DiseaseController::class, 'index']);
Route::get('/diseases/{id}', [DiseaseController::class, 'show']);
Route::get('/diseases/slug/{slug}', [DiseaseController::class, 'bySlug']);
Route::get('/diseases/{diseaseId}/fields', [DiseaseController::class, 'getFields']);
Route::get('/diseases/{diseaseId}/exercises', [DiseaseController::class, 'getExercises']);
Route::get('/diseases/{diseaseId}/advice', [DiseaseController::class, 'getAdvice']);

// Rutas protegidas
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [UserController::class, 'show']);
    Route::put('/user', [UserController::class, 'update']);
    Route::post('/logout', [UserController::class, 'logout']);
    
    // Registros de salud
    Route::post('/registros', [RegistroController::class, 'store']);
    Route::get('/registros', [RegistroController::class, 'index']);
    
    Route::get('/health-data', function () {
        return response()->json([
            'pressure' => '120/80',
            'glucose' => '95 mg/dL',
        ]);
    });
});
