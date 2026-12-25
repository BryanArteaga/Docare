import AsyncStorage from '@react-native-async-storage/async-storage';
import { ENFERMEDADES } from '../data/enfermedades_nueva';
import apiConfig from '../config/apiConfig';

const API_BASE_URL = apiConfig.API_BASE_URL;

export const diseaseService = {
  /**
   * Obtener todas las enfermedades desde la API
   */
  async getAllDiseases() {
    try {
      const response = await fetch(`${API_BASE_URL}/diseases`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        return data.data;
      }
      throw new Error('Error al obtener enfermedades: success=false');
    } catch (error) {
      throw error;
    }
  },

  /**
   * Obtener una enfermedad por ID
   */
  async getDiseaseById(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/diseases/${id}`);
      const data = await response.json();
      if (data.success) {
        return data.data;
      }
      throw new Error('Enfermedad no encontrada');
    } catch (error) {
      console.error('Error en diseaseService.getDiseaseById:', error);
      throw error;
    }
  },

  /**
   * Obtener una enfermedad por slug
   */
  async getDiseaseBySlug(slug) {
    try {
      const response = await fetch(`${API_BASE_URL}/diseases/slug/${slug}`);
      const data = await response.json();
      if (data.success) {
        return data.data;
      }
      throw new Error('Enfermedad no encontrada');
    } catch (error) {
      console.error('Error en diseaseService.getDiseaseBySlug:', error);
      throw error;
    }
  },

  /**
   * Obtener los campos de una enfermedad
   */
  async getFields(diseaseId) {
    try {
      const response = await fetch(`${API_BASE_URL}/diseases/${diseaseId}/fields`);
      const data = await response.json();
      if (data.success) {
        return data.data;
      }
      throw new Error('No se pudieron obtener los campos');
    } catch (error) {
      console.error('Error en diseaseService.getFields:', error);
      throw error;
    }
  },

  /**
   * Obtener los ejercicios de una enfermedad
   */
  async getExercises(diseaseId) {
    try {
      const response = await fetch(`${API_BASE_URL}/diseases/${diseaseId}/exercises`);
      const data = await response.json();
      if (data.success) {
        return data.data;
      }
      throw new Error('No se pudieron obtener los ejercicios');
    } catch (error) {
      console.error('Error en diseaseService.getExercises:', error);
      throw error;
    }
  },

  /**
   * Obtener los consejos de una enfermedad
   */
  async getAdvice(diseaseId) {
    try {
      const response = await fetch(`${API_BASE_URL}/diseases/${diseaseId}/advice`);
      const data = await response.json();
      if (data.success) {
        return data.data;
      }
      throw new Error('No se pudieron obtener los consejos');
    } catch (error) {
      console.error('Error en diseaseService.getAdvice:', error);
      throw error;
    }
  },

  /**
   * Convertir datos de BD al formato de ENFERMEDADES.js
   */
  async convertDiseaseToEnfermedadFormat(dbDisease) {
    // Intentar obtener campos del local primero como referencia
    const enfLocal = ENFERMEDADES[dbDisease.slug.toUpperCase()];
    
    const fields = dbDisease.fields.map(f => {
      // Limpiar etiqueta removiendo paréntesis
      let etiquetaLimpia = f.label.replace(/\s*\([^)]*\)\s*/g, '');
      
      // Si existe en local, usar la etiqueta del local para consistencia
      if (enfLocal && enfLocal.campos) {
        const campoLocal = enfLocal.campos.find(c => c.id === f.field_id);
        if (campoLocal && campoLocal.etiqueta) {
          etiquetaLimpia = campoLocal.etiqueta;
        }
      }
      
      const field = {
        id: f.field_id,
        etiqueta: etiquetaLimpia,
        unidad: f.unit || '',
        tipo: f.type,
        min: f.min,
        max: f.max,
        obligatorio: f.required,
        automatico: f.automatic,
      };
      if (f.visible !== undefined) field.visible = f.visible;
      // Parsear opciones si es string JSON
      if (f.options) {
        try {
          field.opciones = typeof f.options === 'string' ? JSON.parse(f.options) : f.options;
        } catch (e) {
          console.warn('Error parseando opciones:', e);
          field.opciones = f.options;
        }
      }
      if (f.recommended) field.recomendado = f.recommended;
      return field;
    });

    const exercises = dbDisease.exercises.map(e => ({
      id: e.id,
      nombre: e.name,
      duracion: e.duration,
      intensidad: e.intensity,
      repeticiones: e.frequency,
      descripcion: e.description,
    }));

    const consejos = dbDisease.advice.map(a => ({ texto: a.advice }));

    // Obtener iconoImagen del local ENFERMEDADES si existe
    let iconoImagen = null;
    if (enfLocal && enfLocal.iconoImagen) {
      iconoImagen = enfLocal.iconoImagen;
    }

    return {
      id: dbDisease.slug,
      nombre: dbDisease.name,
      color: dbDisease.color,
      colorOscuro: dbDisease.color_dark,
      colorClaro: dbDisease.color_light,
      icono: dbDisease.icon,
      iconoImagen: iconoImagen,
      descripcion: dbDisease.description,
      campos: fields,
      ejercicios: exercises,
      consejos: consejos,
      // Agregar umbrales si es necesario
      umbrales: {
        bien: { max: 200, color: '#10B981' },
        advertencia: { max: 240, color: '#F59E0B' },
        peligro: { max: 500, color: '#EF4444' },
      },
    };
  },

  /**
   * Cargar y cachear todas las enfermedades
   */
  async loadAndCacheDiseases() {
    try {
      const diseases = await this.getAllDiseases();
      await AsyncStorage.setItem('enfermedades_cache', JSON.stringify(diseases));
      return diseases;
    } catch (error) {
      console.error('Error al cachear enfermedades:', error);
      // Intentar cargar del cache si hay error
      const cached = await AsyncStorage.getItem('enfermedades_cache');
      if (cached) {
        return JSON.parse(cached);
      }
      throw error;
    }
  },

  /**
   * Obtener enfermedades del cache o de la API
   */
  async getDiseases() {
    try {
      const cached = await AsyncStorage.getItem('enfermedades_cache');
      if (cached) {
        return JSON.parse(cached);
      }
      return await this.loadAndCacheDiseases();
    } catch (error) {
      console.error('Error al obtener enfermedades:', error);
      throw error;
    }
  },

  /**
   * Obtener datos del usuario con sus enfermedades seleccionadas
   */
  async getUserWithDiseases(userId) {
    try {
      const token = await AsyncStorage.getItem('authToken');
      const headers = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE_URL}/user/${userId}`, {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}`);
      }

      const data = await response.json();
      return data.data || data.user || data;
    } catch (error) {
      console.error('Error en diseaseService.getUserWithDiseases:', error);
      throw error;
    }
  },
};
