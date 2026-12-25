# Docare

Aplicación móvil de seguimiento de salud desarrollada con **React Native (Expo)** y **Laravel 12**. Permite registrar datos clínicos asociados a enfermedades crónicas, consultar ejercicios y consejos, y revisar el historial de mediciones del usuario.

El proyecto está dividido en dos aplicaciones:

- [`Docare-frontend`](Docare-frontend): app móvil en Expo/React Native.
- [`Docare-backend`](Docare-backend): API REST en Laravel con autenticación por tokens (Sanctum).

## Funcionalidades

- Registro e inicio de sesión con tokens de Laravel Sanctum.
- Catálogo de enfermedades con campos de medición configurables: colesterol, hipertensión, diabetes y sobrepeso/obesidad.
- Registro de mediciones de salud y consulta del historial del usuario.
- Ejercicios recomendados y consejos por enfermedad, almacenados en base de datos.
- Perfil de usuario con peso, altura, fecha de nacimiento y enfermedades seleccionadas.
- Pantallas de personalización visual, notificaciones locales y carga de imágenes.
- Interfaz en español con navegación por pestañas y pantallas de registro guiadas.

## Estructura

```text
Docare/
├── Docare-backend/     API Laravel + migraciones, seeders y pruebas
└── Docare-frontend/    Aplicación Expo + pantallas, servicios y recursos
```

## Puesta en marcha

### 1. Backend

Requisitos: PHP 8.2+, Composer 2 y SQLite (o MySQL/PostgreSQL).

```bash
cd Docare-backend
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed
php artisan serve
```

La API queda disponible en `http://localhost:8000/api`. El archivo `.env.example` usa SQLite por defecto; para MySQL o PostgreSQL ajusta las variables `DB_*`.

### 2. Frontend

Requisitos: Node.js 20+ y la app Expo Go o un emulador/dispositivo Android o iOS.

```bash
cd Docare-frontend
npm install
cp .env.example .env
npx expo start
```

Configura la URL de la API en `Docare-frontend/.env`:

- Emulador Android: `EXPO_PUBLIC_API_URL=http://10.0.2.2:8000/api`
- iOS o web: `EXPO_PUBLIC_API_URL=http://localhost:8000/api`
- Dispositivo físico: `EXPO_PUBLIC_API_URL=http://<IP_LOCAL_DE_TU_EQUIPO>:8000/api`

## Endpoints principales

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/register` | Registro de usuario y emisión de token |
| POST | `/api/login` | Inicio de sesión y emisión de token |
| GET | `/api/diseases` | Lista de enfermedades con campos, ejercicios y consejos |
| GET | `/api/diseases/{id}` | Detalle de una enfermedad |
| GET | `/api/diseases/slug/{slug}` | Detalle por slug |
| GET | `/api/diseases/{id}/fields` | Campos de medición de una enfermedad |
| GET | `/api/diseases/{id}/exercises` | Ejercicios recomendados |
| GET | `/api/diseases/{id}/advice` | Consejos asociados |
| GET | `/api/consejos` | Todos los consejos |
| GET | `/api/consejos/{enfermedad}` | Consejos de una enfermedad |
| GET | `/api/user` | Perfil del usuario autenticado |
| PUT | `/api/user` | Actualizar perfil y enfermedades seleccionadas |
| POST | `/api/logout` | Revocar el token actual |
| POST | `/api/registros` | Guardar un registro de salud |
| GET | `/api/registros` | Historial de registros del usuario |

Las rutas de usuario y registros requieren la cabecera `Authorization: Bearer <token>`.

## Pruebas

```bash
cd Docare-backend
php artisan test
```

Las pruebas usan SQLite en memoria y cubren el catálogo público, el flujo de registro/login/logout y el almacenamiento de registros de salud.

## Seguridad y configuración

- No se versionan archivos `.env` ni la base SQLite local.
- Usa `.env.example` como plantilla y define credenciales propias en cada entorno.
- El contenido médico del catálogo es educativo y no reemplaza la valoración de un profesional de la salud.

## Licencia

Proyecto académico y de portafolio. Consulta el repositorio para el detalle de uso.
