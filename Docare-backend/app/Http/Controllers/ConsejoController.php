<?php

namespace App\Http\Controllers;

use App\Models\Consejo;
use Illuminate\Http\Request;

class ConsejoController extends Controller
{
    public function getByEnfermedad($enfermedad)
    {
        $consejos = Consejo::where('enfermedad', $enfermedad)->get();
        
        if ($consejos->isEmpty()) {
            return response()->json(['error' => 'Enfermedad no encontrada'], 404);
        }

        return response()->json([
            'enfermedad' => $enfermedad,
            'consejos' => $consejos
        ]);
    }

    public function getAll()
    {
        $consejos = Consejo::all();
        return response()->json($consejos);
    }
}
