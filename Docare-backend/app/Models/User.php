<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'nombre',
        'apellido',
        'email',
        'password',
        'fecha_nacimiento',
        'peso',
        'altura',
        'sexo',
        'enfermedades_seleccionadas'
    ];
    
    protected $hidden = ['password', 'remember_token'];
    
    protected $casts = [
        'enfermedades_seleccionadas' => 'array',
    ];
}
