import AsyncStorage from '@react-native-async-storage/async-storage';

const principalBg = require('../../assets/images/background_2.png');
const oceanBg = require('../../assets/images/backgrounds/ocean.jpg');
const sunsetBg = require('../../assets/images/backgrounds/sunset.jpg');
const forestBg = require('../../assets/images/backgrounds/forest.jpg');

export const THEMES = {
  PRINCIPAL: {
    id: 'principal',
    name: 'Principal',
    backgroundGradient: ['#F0F7FF', '#E0F2FE'],
    primaryColor: '#FFFFFF',
    secondaryColor: '#116bd2',
    accentColor: '#0066CC',
    textColor: '#1F2937',
    cardBackground: '#FFFFFF',
    backgroundImage: principalBg,
  },
  OCEAN: {
    id: 'ocean',
    name: 'Océano',
    backgroundGradient: ['#083472', '#4A90E2'],
    primaryColor: 'rgba(22, 59, 112, 0.95)',
    secondaryColor: '#4A90E2',
    accentColor: '#00D4FF',
    textColor: '#FFFFFF',
    cardBackground: 'rgba(22, 59, 112, 0.95)',
    backgroundImage: oceanBg,
  },
  SUNSET: {
    id: 'sunset',
    name: 'Atardecer',
    backgroundGradient: ['#4D223E', '#EA505C', '#F9835F', '#E44532'],
    primaryColor: '#4D223E',
    secondaryColor: '#6B3644',
    accentColor: '#F9835F',
    textColor: '#F9835F',
    cardBackground: '#4D223E',
    backgroundImage: sunsetBg,
  },
  FOREST: {
    id: 'forest',
    name: 'Bosque',
    backgroundGradient: ['#134E5E', '#71B280'],
    primaryColor: 'rgba(19, 78, 94, 0.95)',
    secondaryColor: '#71B280',
    accentColor: '#A8E6CF',
    textColor: '#cad3db',
    cardBackground: 'rgba(19, 78, 94, 0.95)',
    backgroundImage: forestBg,
  },
};

export const themesService = {
  /**
   * Obtener todos los temas predefinidos
   */
  getPredefinedThemes() {
    return Object.values(THEMES);
  },

  /**
   * Obtener un tema por ID
   */
  getThemeById(themeId) {
    return THEMES[Object.keys(THEMES).find(key => THEMES[key].id === themeId)];
  },

  /**
   * Guardar tema seleccionado
   */
  async saveSelectedTheme(themeId) {
    try {
      await AsyncStorage.setItem('selectedTheme', themeId);
    } catch (error) {
      console.error('Error guardando tema seleccionado:', error);
      throw error;
    }
  },

  /**
   * Obtener tema seleccionado
   */
  async getSelectedTheme() {
    try {
      const themeId = await AsyncStorage.getItem('selectedTheme');
      if (themeId) {
        return this.getThemeById(themeId);
      }
      return THEMES.PRINCIPAL; // Tema por defecto
    } catch (error) {
      console.error('Error obteniendo tema seleccionado:', error);
      return THEMES.PRINCIPAL;
    }
  },

  /**
   * Guardar fondo personalizado y sus colores extraídos
   */
  async saveCustomBackground(imageUri, dominantColors) {
    try {
      // Crear cardBackground basado en el color primario con transparencia
      const cardBackground = this._generateCardBackground(dominantColors.primary);
      
      const customTheme = {
        id: 'custom',
        name: 'Mi Fondo',
        backgroundImage: imageUri,
        backgroundGradient: dominantColors.gradient || ['#333333', '#666666'],
        primaryColor: dominantColors.primary || '#333333',
        secondaryColor: dominantColors.secondary || '#666666',
        accentColor: dominantColors.accent || '#999999',
        textColor: dominantColors.textColor || '#FFFFFF',
        cardBackground: cardBackground,
      };
      await AsyncStorage.setItem('customBackground', JSON.stringify(customTheme));
    } catch (error) {
      console.error('Error guardando fondo personalizado:', error);
      throw error;
    }
  },

  /**
   * Generar cardBackground dinámico basado en el color primario
   */
  _generateCardBackground(primaryColor) {
    if (!primaryColor || typeof primaryColor !== 'string') {
      return '#FFF1E6';
    }

    try {
      // Extraer RGB del color primario
      const r = parseInt(primaryColor.slice(1, 3), 16);
      const g = parseInt(primaryColor.slice(3, 5), 16);
      const b = parseInt(primaryColor.slice(5, 7), 16);

      // Crear un color más claro y desaturado basado en el primario
      const lightR = Math.round((r + 255) / 2);
      const lightG = Math.round((g + 255) / 2);
      const lightB = Math.round((b + 255) / 2);

      // Retornar como rgba con transparencia
      return `rgba(${lightR}, ${lightG}, ${lightB}, 0.85)`;
    } catch (e) {
      return '#FFF1E6';
    }
  },

  /**
   * Obtener fondo personalizado
   */
  async getCustomBackground() {
    try {
      const customTheme = await AsyncStorage.getItem('customBackground');
      return customTheme ? JSON.parse(customTheme) : null;
    } catch (error) {
      console.error('Error obteniendo fondo personalizado:', error);
      return null;
    }
  },

  /**
   * Obtener tema activo (predefinido o personalizado)
   */
  async getActiveTheme() {
    try {
      const customBackground = await this.getCustomBackground();
      if (customBackground) {
        return customBackground;
      }
      return await this.getSelectedTheme();
    } catch (error) {
      console.error('Error obteniendo tema activo:', error);
      return THEMES.PRINCIPAL;
    }
  },

  /**
   * Limpiar fondo personalizado
   */
  async clearCustomBackground() {
    try {
      await AsyncStorage.removeItem('customBackground');
    } catch (error) {
      console.error('Error limpiando fondo personalizado:', error);
      throw error;
    }
  },

  /**
   * Inicializar tema por defecto al registrar/login
   */
  async initializeDefaultTheme() {
    try {
      const themeId = await AsyncStorage.getItem('selectedTheme');
      if (!themeId) {
        await this.saveSelectedTheme('principal');
      }
    } catch (error) {
      console.error('Error inicializando tema:', error);
    }
  },
};
