# Docare — Backend

API REST en Laravel 12 para la aplicación Docare. Usa Laravel Sanctum para autenticación con tokens y expone el catálogo de enfermedades, ejercicios, consejos y el registro de mediciones de salud.

## Requisitos

- PHP 8.2 o superior
- Composer 2
- SQLite (por defecto) o MySQL/PostgreSQL

## Instalación

```bash
cd Docare-backend
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed
php artisan serve
```

La API queda disponible en `http://localhost:8000/api`.

## Pruebas

```bash
php artisan test
```

## Endpoints principales

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/register` | Registro de usuario y emisión de token |
| POST | `/api/login` | Inicio de sesión y emisión de token |
| GET | `/api/diseases` | Lista de enfermedades con campos, ejercicios y consejos |
| GET | `/api/diseases/{id}` | Detalle de una enfermedad |
| GET | `/api/diseases/slug/{slug}` | Detalle por slug |
| GET | `/api/consejos` | Lista todos los consejos |
| GET | `/api/consejos/{enfermedad}` | Consejos de una enfermedad |
| GET | `/api/user` | Perfil del usuario autenticado |
| PUT | `/api/user` | Actualiza perfil y enfermedades seleccionadas |
| POST | `/api/logout` | Revoca el token actual |
| POST | `/api/registros` | Guarda un registro de salud |
| GET | `/api/registros` | Historial de registros del usuario |

Consulta el [README principal](../README.md) para la puesta en marcha completa del proyecto.
