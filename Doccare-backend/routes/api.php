<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ConsejoController;
use App\Http\Controllers\RegistroController;

// Rutas públicas
Route::post('/register', [UserController::class, 'register']);
Route::post('/login', [UserController::class, 'login']);

// Rutas públicas para consejos
Route::get('/consejos/{enfermedad}', [ConsejoController::class, 'getByEnfermedad']);
Route::get('/consejos', [ConsejoController::class, 'getAll']);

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
