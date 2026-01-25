import AsyncStorage from '@react-native-async-storage/async-storage';

// Cambia esto por la URL de tu servidor backend
// Para emulador Android usa: 10.0.2.2:8000
// Para dispositivo físico o web usa: Tu IP local (ej: 192.168.0.190:8000)
const API_BASE_URL = 'http://192.168.0.190:8000/api';

/**
 * Realizar una solicitud HTTP con manejo de tokens
 */
async function apiCall(endpoint, options = {}) {
  const token = await AsyncStorage.getItem('authToken');
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      timeout: 10000,
      ...options,
      headers,
    });

    // Si la respuesta no es ok, parsear el error
    if (!response.ok) {
      if (response.status === 401) {
        // Token expirado o inválido
        await AsyncStorage.removeItem('authToken');
        await AsyncStorage.removeItem('datosPaciente');
      }
      
      const errorData = await response.json();
      throw errorData;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    throw error;
  }
}

const authService = {
  /**
   * Registrar un nuevo usuario
   */
  async register(datosPaciente) {
    try {
      const response = await apiCall('/register', {
        method: 'POST',
        body: JSON.stringify({
          nombre: datosPaciente.nombre,
          apellido: datosPaciente.apellido,
          email: datosPaciente.email,
          password: datosPaciente.password,
          fecha_nacimiento: datosPaciente.fechaNacimiento,
          peso: parseFloat(datosPaciente.peso),
          altura: parseFloat(datosPaciente.altura),
          sexo: datosPaciente.sexo,
        }),
      });

      // Guardar el token y datos del usuario
      if (response.token) {
        await AsyncStorage.setItem('authToken', response.token);
        await AsyncStorage.setItem('datosPaciente', JSON.stringify(response.user));
        
        // Si el usuario tiene enfermedad seleccionada, guardarla también
        if (response.user?.enfermedad_seleccionada) {
          await AsyncStorage.setItem('enfermedadSeleccionada', response.user.enfermedad_seleccionada);
        }
      }

      return response;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Login de usuario
   */
  async login(email, password) {
    try {
      const response = await apiCall('/login', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password,
        }),
      });

      // Guardar el token y datos del usuario
      if (response.token) {
        await AsyncStorage.setItem('authToken', response.token);
        await AsyncStorage.setItem('datosPaciente', JSON.stringify(response.user));
        
        // Si el usuario tiene enfermedad seleccionada, guardarla también
        if (response.user?.enfermedad_seleccionada) {
          await AsyncStorage.setItem('enfermedadSeleccionada', response.user.enfermedad_seleccionada);
        }
      }

      return response;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtener datos del usuario autenticado
   */
  async getUser() {
    try {
      const response = await apiCall('/user', {
        method: 'GET',
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Actualizar datos del usuario
   */
  async updateUser(datos) {
    try {
      const response = await apiCall('/user', {
        method: 'PUT',
        body: JSON.stringify(datos),
      });

      // Actualizar datos locales
      if (response.user) {
        await AsyncStorage.setItem('datosPaciente', JSON.stringify(response.user));
      }

      return response;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Actualizar enfermedad seleccionada (DEPRECATED - usarenfermedad si es solo 1)
   */
  async updateEnfermedad(enfermedad_seleccionada) {
    return this.updateEnfermedades([enfermedad_seleccionada]);
  },

  /**
   * Actualizar múltiples enfermedades seleccionadas
   */
  async updateEnfermedades(enfermedades = []) {
    try {
      const response = await apiCall('/user', {
        method: 'PUT',
        body: JSON.stringify({
          enfermedades_seleccionadas: enfermedades,
        }),
      });

      // Actualizar datos locales
      if (response.user) {
        await AsyncStorage.setItem('datosPaciente', JSON.stringify(response.user));
        // Guardar las enfermedades seleccionadas
        await AsyncStorage.setItem('enfermedadesSeleccionadas', JSON.stringify(enfermedades));
        // Mantener compatibilidad: guardar la primera como seleccionada actual
        await AsyncStorage.setItem('enfermedadSeleccionada', enfermedades[0] || '');
      }

      return response;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Logout de usuario
   */
  async logout() {
    try {
      await apiCall('/logout', {
        method: 'POST',
      });
      
      // Limpiar datos locales
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('datosPaciente');
      await AsyncStorage.removeItem('enfermedadSeleccionada');
    } catch (error) {
      // Aunque falle la solicitud, limpiar datos locales
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('datosPaciente');
      throw error;
    }
  },

  /**
   * Verificar si hay sesión activa
   */
  async isLoggedIn() {
    const token = await AsyncStorage.getItem('authToken');
    return !!token;
  },

  /**
   * Obtener el token actual
   */
  async getToken() {
    return await AsyncStorage.getItem('authToken');
  },
};

export default authService;
