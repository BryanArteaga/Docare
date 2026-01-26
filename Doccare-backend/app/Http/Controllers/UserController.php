<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class UserController extends Controller
{
    /**
     * Registrar un nuevo usuario
     */
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nombre' => 'required|string|max:255',
            'apellido' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:6',
            'fecha_nacimiento' => 'nullable|date',
            'peso' => 'nullable|numeric',
            'altura' => 'nullable|numeric',
            'sexo' => 'nullable|string|in:Hombre,Mujer',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        \Log::info('Datos de registro recibidos:', $request->all());

        // Hash de la contraseña
        $hashedPassword = Hash::make($request->password);
        
        \Log::info('Contraseña hasheada:', [
            'original' => $request->password,
            'hash' => substr($hashedPassword, 0, 20) . '...'
        ]);

        $user = User::create([
            'nombre' => $request->nombre,
            'apellido' => $request->apellido,
            'email' => $request->email,
            'password' => $hashedPassword,
            'fecha_nacimiento' => $request->fecha_nacimiento,
            'peso' => $request->peso,
            'altura' => $request->altura,
            'sexo' => $request->sexo,
        ]);

        \Log::info('Usuario creado:', ['id' => $user->id, 'email' => $user->email]);

        $token = $user->createToken('doccare')->plainTextToken;

        return response()->json([
            'message' => 'Usuario registrado exitosamente',
            'user' => $user,
            'token' => $token
        ], 201);
    }

    /**
     * Obtener datos del usuario autenticado
     */
    public function show(Request $request)
    {
        return response()->json($request->user());
    }

    /**
     * Actualizar datos del usuario
     */
    public function update(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nombre' => 'sometimes|string|max:255',
            'apellido' => 'sometimes|string|max:255',
            'email' => 'sometimes|string|email|max:255|unique:users,email,' . $request->user()->id,
            'peso' => 'sometimes|numeric',
            'altura' => 'sometimes|numeric',
            'sexo' => 'sometimes|string|in:Hombre,Mujer',
            'enfermedades_seleccionadas' => 'sometimes|array',
            'enfermedades_seleccionadas.*' => 'string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $user = $request->user();
        
        $data = $request->only([
            'nombre',
            'apellido',
            'email',
            'peso',
            'altura',
            'sexo',
        ]);
        
        // Actualizar enfermedades si se proporcionan
        if ($request->has('enfermedades_seleccionadas')) {
            $data['enfermedades_seleccionadas'] = $request->enfermedades_seleccionadas;
        }
        
        $user->update($data);

        return response()->json([
            'message' => 'Usuario actualizado exitosamente',
            'user' => $user
        ], 200);
    }

    /**
     * Login de usuario
     */
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        \Log::info('Intento de login:', ['email' => $request->email]);

        $user = User::where('email', $request->email)->first();

        if (!$user) {
            \Log::warning('Usuario no encontrado:', ['email' => $request->email]);
            return response()->json(['message' => 'Credenciales incorrectas'], 401);
        }

        \Log::info('Usuario encontrado, verificando contraseña:', [
            'email' => $request->email,
            'password_ingresada' => $request->password,
            'password_hash' => substr($user->password, 0, 20) . '...'
        ]);

        if (!Hash::check($request->password, $user->password)) {
            \Log::warning('Contraseña incorrecta para:', ['email' => $request->email]);
            return response()->json(['message' => 'Credenciales incorrectas'], 401);
        }

        \Log::info('Login exitoso:', ['email' => $user->email, 'id' => $user->id]);

        $token = $user->createToken('doccare')->plainTextToken;

        return response()->json([
            'message' => 'Login exitoso',
            'user' => $user,
            'token' => $token
        ], 200);
    }

    /**
     * Logout de usuario
     */
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logout exitoso'], 200);
    }
}
