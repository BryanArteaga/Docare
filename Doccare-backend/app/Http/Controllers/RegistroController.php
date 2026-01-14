<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RegistroController extends Controller
{
    /**
     * Guardar un nuevo registro de salud
     */
    public function store(Request $request)
    {
        try {
            $validated = $request->validate([
                'enfermedad' => 'required|string',
                'valores' => 'required|array',
                'fecha' => 'required|string',
            ]);

            // Convertir fecha ISO a datetime
            $fecha = \DateTime::createFromFormat('Y-m-d\TH:i:s.u\Z', $validated['fecha']);
            if (!$fecha) {
                // Si falla el formato con microsegundos, intentar sin ellos
                $fecha = \DateTime::createFromFormat('Y-m-d\TH:i:s\Z', $validated['fecha']);
            }
            if (!$fecha) {
                // Si aún falla, usar la fecha como string y dejar que se convierta
                $fecha = $validated['fecha'];
            } else {
                $fecha = $fecha->format('Y-m-d H:i:s');
            }

            // Guardar el registro en la base de datos
            $registro = DB::table('registros')->insert([
                'user_id' => auth()->id(),
                'enfermedad' => $validated['enfermedad'],
                'valores' => json_encode($validated['valores']),
                'fecha' => $fecha,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            return response()->json([
                'message' => 'Registro guardado correctamente',
                'registro' => $validated,
            ], 201);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al guardar el registro',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Obtener registros del usuario autenticado
     */
    public function index(Request $request)
    {
        try {
            $registros = DB::table('registros')
                ->where('user_id', auth()->id())
                ->orderBy('fecha', 'desc')
                ->get();

            // Decodificar valores JSON
            $registros = $registros->map(function ($registro) {
                $registro->valores = json_decode($registro->valores, true);
                return $registro;
            });

            return response()->json([
                'registros' => $registros,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al obtener registros',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
