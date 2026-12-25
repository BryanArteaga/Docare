# Docare Frontend

Aplicación móvil de Docare construida con React Native y Expo (SDK 54).

## Requisitos

- Node.js 20+
- Expo Go o un emulador Android/iOS

## Instalación

```bash
npm install
cp .env.example .env
npx expo start
```

Configura `EXPO_PUBLIC_API_URL` en `.env` según el entorno:

```env
# Emulador Android
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000/api

# iOS, web o dispositivo con la IP de tu equipo
EXPO_PUBLIC_API_URL=http://localhost:8000/api
```

La URL se lee desde [`src/config/apiConfig.js`](src/config/apiConfig.js) y la usan los servicios de autenticación, enfermedades y registros de salud.

## Pantallas principales

- `PantallaWelcome`, `PantallaRegistroInicial`, `PantallaRegistroPersonal`, `PantallaRegistroSalud` y `PantallaLogin`: flujo de acceso y captura inicial.
- `PantallaInicio`, `PantallaSeleccionEnfermedad` y `PantallaEjercicios`: catálogo de enfermedades, ejercicios y consejos.
- `PantallaPerfil` y `PantallaPersonalizacion`: perfil del usuario, notificaciones y ajustes visuales.

## Estructura

```text
src/
├── config/       Configuración de la API
├── context/      Tema y estado visual
├── data/         Catálogo local de apoyo
├── screens/      Pantallas de navegación
└── services/     Llamadas HTTP y almacenamiento local
```

Para levantar el backend y ver la documentación completa, consulta el [README principal](../README.md).
