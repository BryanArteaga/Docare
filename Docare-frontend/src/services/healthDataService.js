import AsyncStorage from '@react-native-async-storage/async-storage';
import apiConfig from '../config/apiConfig';

const API_BASE_URL = apiConfig.API_BASE_URL;

/**
 * Realizar una solicitud HTTP sin token
 */
async function apiCall(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      timeout: 10000,
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw errorData;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    throw error;
  }
}

/**
 * Realizar una solicitud HTTP con token
 */
async function apiCallConToken(endpoint, options = {}) {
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

    if (!response.ok) {
      const errorData = await response.json();
      throw errorData;
    }

    const data = await response.json();
    return data;
  } catch (error) {
    throw error;
  }
}

const healthDataService = {
  /**
   * Guardar registro de salud en la base de datos
   */
  async guardarRegistro(enfermedad, valores) {
    try {
      const response = await apiCallConToken('/registros', {
        method: 'POST',
        body: JSON.stringify({
          enfermedad,
          valores,
          fecha: new Date().toISOString(),
        }),
      });
      return response;
    } catch (error) {
      console.log('Error al guardar registro:', error);
      throw error;
    }
  },

  /**
   * Obtener registros del usuario
   */
  async obtenerRegistros() {
    try {
      const response = await apiCallConToken('/registros');
      return response.registros || [];
    } catch (error) {
      console.log('Error al obtener registros:', error);
      return [];
    }
  },

  /**
   * Obtener consejos por enfermedad
   */
  async getConsejos(enfermedad) {
    try {
      const response = await apiCall(`/consejos/${enfermedad}`);
      return response.consejos || [];
    } catch (error) {
      console.log('Error al obtener consejos:', error);
      return [];
    }
  },

  /**
   * Obtener todos los consejos
   */
  async getTodosConsejos() {
    try {
      const response = await apiCall('/consejos');
      return response;
    } catch (error) {
      console.log('Error al obtener todos los consejos:', error);
      return [];
    }
  },
};

export default healthDataService;
