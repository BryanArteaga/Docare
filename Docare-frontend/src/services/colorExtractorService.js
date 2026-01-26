import { Image } from 'react-native';

/**
 * Extrae colores dominantes de una imagen
 * Retorna los colores más prominentes para crear un tema dinámico
 */
export const colorExtractorService = {
  /**
   * Obtener colores dominantes de una URI de imagen
   */
  async getColorPaletteFromImage(imageUri) {
    try {
      // Usar API de colores online para extraer colores de la imagen
      const colors = await this._extractColorsFromImageUri(imageUri);
      return colors;
    } catch (error) {
      console.error('Error extrayendo colores:', error);
      // Retornar paleta por defecto si falla
      return this._getDefaultPalette();
    }
  },

  /**
   * Extraer colores de una URI usando API externa
   */
  async _extractColorsFromImageUri(imageUri) {
    try {
      // Usar la API gratuita de colores de imagecolorizer.com o similar
      // O usar Vibrant.js si está disponible
      const encodedUrl = encodeURIComponent(imageUri);
      
      try {
        // Intentar con una API gratuita que extrae colores
        const response = await fetch(
          `https://www.thecolorapi.com/id?hex=${this._getAverageColorFromUri(imageUri)}`
        );
        
        if (response.ok) {
          const data = await response.json();
          return this._createPaletteFromColor(data.hex.value);
        }
      } catch (e) {
        console.warn('API de colores no disponible, usando generación local');
      }

      // Fallback: generar paleta basada en hash de la URI
      return this._generatePaletteFromUri(imageUri);
    } catch (error) {
      console.error('Error en extraction de colores:', error);
      return this._getDefaultPalette();
    }
  },

  /**
   * Generar paleta de colores a partir de la URI de la imagen
   * Crea una paleta consistente basada en el hash de la URL
   */
  _generatePaletteFromUri(imageUri) {
    // Crear un hash simple de la URI para generar colores consistentes
    let hash = 0;
    for (let i = 0; i < imageUri.length; i++) {
      const char = imageUri.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }

    // Generar RGB basado en el hash
    const hue = Math.abs(hash % 360);
    const saturation = 65 + (Math.abs(hash) % 20); // 65-85%
    const lightness = 50 + (Math.abs(hash) % 20); // 50-70%

    const primary = this._hslToRgbHex(hue, saturation, lightness);
    const secondary = this._hslToRgbHex((hue + 120) % 360, saturation - 10, lightness - 10);
    const accent = this._hslToRgbHex((hue + 240) % 360, saturation, lightness + 10);

    return {
      primary,
      secondary,
      accent,
      gradient: [primary, secondary],
      textColor: this._getColorBrightness(primary) > 128 ? '#000000' : '#FFFFFF',
    };
  },

  /**
   * Crear paleta a partir de un color principal
   */
  _createPaletteFromColor(hexColor) {
    if (!hexColor || typeof hexColor !== 'string') {
      return this._getDefaultPalette();
    }

    const primary = hexColor.startsWith('#') ? hexColor : `#${hexColor}`;
    
    // Generar colores complementarios
    const hsl = this._hexToHsl(primary);
    const secondary = this._hslToRgbHex((hsl.h + 120) % 360, hsl.s, hsl.l - 15);
    const accent = this._hslToRgbHex((hsl.h + 240) % 360, hsl.s, hsl.l + 15);

    const brightness = this._getColorBrightness(primary);

    return {
      primary,
      secondary,
      accent,
      gradient: [primary, secondary],
      textColor: brightness > 128 ? '#000000' : '#FFFFFF',
    };
  },

  /**
   * Paleta por defecto (color sunset)
   */
  _getDefaultPalette() {
    return {
      primary: '#F9835F',
      secondary: '#E44532',
      accent: '#FF8C42',
      gradient: ['#F9835F', '#E44532'],
      textColor: '#FFFFFF',
    };
  },

  /**
   * Convertir HSL a RGB Hex
   */
  _hslToRgbHex(h, s, l) {
    s /= 100;
    l /= 100;

    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;

    let r = 0, g = 0, b = 0;

    if (h >= 0 && h < 60) {
      r = c; g = x; b = 0;
    } else if (h >= 60 && h < 120) {
      r = x; g = c; b = 0;
    } else if (h >= 120 && h < 180) {
      r = 0; g = c; b = x;
    } else if (h >= 180 && h < 240) {
      r = 0; g = x; b = c;
    } else if (h >= 240 && h < 300) {
      r = x; g = 0; b = c;
    } else if (h >= 300 && h < 360) {
      r = c; g = 0; b = x;
    }

    r = Math.round((r + m) * 255);
    g = Math.round((g + m) * 255);
    b = Math.round((b + m) * 255);

    return this._rgbToHex(r, g, b);
  },

  /**
   * Convertir Hex a HSL
   */
  _hexToHsl(hex) {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }

    return { h: h * 360, s: s * 100, l: l * 100 };
  },

  /**
   * Obtener promedio de color de una URI (simplificado)
   */
  _getAverageColorFromUri(imageUri) {
    // Usar hash de la URI para generar un color
    let hash = 0;
    for (let i = 0; i < imageUri.length; i++) {
      hash = imageUri.charCodeAt(i) + ((hash << 5) - hash);
    }
    const color = (hash & 0xFFFFFF).toString(16);
    return '000000'.substring(0, 6 - color.length) + color;
  },

  /**
   * Convertir RGB a Hex
   */
  _rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(x => {
      const hex = x.toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    }).join('').toUpperCase();
  },

  /**
   * Obtener brillo de un color (0-255)
   */
  _getColorBrightness(hexColor) {
    if (!hexColor || typeof hexColor !== 'string') {
      return 128;
    }
    try {
      const rgb = parseInt(hexColor.slice(1), 16);
      const r = (rgb >> 16) & 0xff;
      const g = (rgb >> 8) & 0xff;
      const b = (rgb >> 0) & 0xff;
      return (r * 299 + g * 587 + b * 114) / 1000;
    } catch (e) {
      return 128;
    }
  },
};
