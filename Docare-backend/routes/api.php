<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ConsejoController;
use App\Http\Controllers\RegistroController;
use App\Http\Controllers\Api\DiseaseController;

// Autenticación
Route::post('/register', [UserController::class, 'register']);
Route::post('/login', [UserController::class, 'login']);

// Catálogo público de consejos
Route::get('/consejos/{enfermedad}', [ConsejoController::class, 'getByEnfermedad']);
Route::get('/consejos', [ConsejoController::class, 'getAll']);

// Catálogo público de enfermedades
Route::get('/diseases', [DiseaseController::class, 'index']);
Route::get('/diseases/{id}', [DiseaseController::class, 'show']);
Route::get('/diseases/slug/{slug}', [DiseaseController::class, 'bySlug']);
Route::get('/diseases/{diseaseId}/fields', [DiseaseController::class, 'getFields']);
Route::get('/diseases/{diseaseId}/exercises', [DiseaseController::class, 'getExercises']);
Route::get('/diseases/{diseaseId}/advice', [DiseaseController::class, 'getAdvice']);

// Rutas protegidas con token Sanctum
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [UserController::class, 'show']);
    Route::put('/user', [UserController::class, 'update']);
    Route::post('/logout', [UserController::class, 'logout']);

    Route::post('/registros', [RegistroController::class, 'store']);
    Route::get('/registros', [RegistroController::class, 'index']);
});
