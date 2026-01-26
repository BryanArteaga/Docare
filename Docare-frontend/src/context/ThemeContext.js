import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { themesService, THEMES } from '../services/themesService';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(THEMES.PRINCIPAL);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cargarTemaActivo();
    // Configurar listener para cambios en AsyncStorage
    const interval = setInterval(cargarTemaActivo, 1000);
    return () => clearInterval(interval);
  }, []);

  const cargarTemaActivo = async () => {
    try {
      const activeTheme = await themesService.getActiveTheme();
      setTheme(activeTheme || THEMES.PRINCIPAL);
    } catch (error) {
      console.error('Error cargando tema activo:', error);
      setTheme(THEMES.PRINCIPAL);
    } finally {
      setLoading(false);
    }
  };

  const cambiarTema = async (themeId) => {
    try {
      await themesService.saveSelectedTheme(themeId);
      const newTheme = themesService.getThemeById(themeId);
      setTheme(newTheme);
    } catch (error) {
      console.error('Error cambiando tema:', error);
    }
  };

  const establecerFondoPersonalizado = async (imageUri, colors) => {
    try {
      await themesService.saveCustomBackground(imageUri, colors);
      const custom = await themesService.getCustomBackground();
      setTheme(custom);
    } catch (error) {
      console.error('Error estableciendo fondo personalizado:', error);
    }
  };

  const limpiarFondoPersonalizado = async () => {
    try {
      await themesService.clearCustomBackground();
      const defaultTheme = themesService.getThemeById('principal');
      setTheme(defaultTheme);
    } catch (error) {
      console.error('Error limpiando fondo personalizado:', error);
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        loading,
        cambiarTema,
        establecerFondoPersonalizado,
        limpiarFondoPersonalizado,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = React.useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
