import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  Dimensions,
  ImageBackground,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { themesService, THEMES } from '../services/themesService';
import { colorExtractorService } from '../services/colorExtractorService';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

export default function PantallaPersonalizacion({ navigation }) {
  const { theme } = useTheme();
  const [activeTheme, setActiveTheme] = useState(null);
  const [selectedThemeId, setSelectedThemeId] = useState(null);
  const [customBackground, setCustomBackground] = useState(null);
  const [loading, setLoading] = useState(true);
  const [extractingColors, setExtractingColors] = useState(false);

  useEffect(() => {
    cargarTemaActivo();
  }, []);

  const cargarTemaActivo = async () => {
    try {
      setLoading(true);
      const theme = await themesService.getActiveTheme();
      setActiveTheme(theme);
      
      const selected = await AsyncStorage.getItem('selectedTheme');
      setSelectedThemeId(selected || 'principal');

      const custom = await themesService.getCustomBackground();
      setCustomBackground(custom);
    } catch (error) {
      console.error('Error cargando tema:', error);
    } finally {
      setLoading(false);
    }
  };

  const seleccionarTema = async (themeId) => {
    try {
      // Limpiar fondo personalizado al seleccionar un tema predefinido
      await themesService.clearCustomBackground();
      await themesService.saveSelectedTheme(themeId);
      
      const newTheme = themesService.getThemeById(themeId);
      setActiveTheme(newTheme);
      setSelectedThemeId(themeId);
      setCustomBackground(null);
      
      Alert.alert('✓ Éxito', 'Tema actualizado correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo actualizar el tema');
    }
  };

  const seleccionarFondo = async () => {
    try {
      // Solicitar permisos de acceso a la galería
      const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!granted) {
        Alert.alert('Permiso requerido', 'Necesitamos acceso a tu galería de fotos');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [9, 16],
        quality: 1,
      });

      if (!result.canceled) {
        setExtractingColors(true);
        const imageUri = result.assets[0].uri;

        // Extraer colores de la imagen
        const colors = await colorExtractorService.getColorPaletteFromImage(imageUri);

        // Guardar fondo personalizado
        await themesService.saveCustomBackground(imageUri, colors);

        const custom = await themesService.getCustomBackground();
        setCustomBackground(custom);
        setActiveTheme(custom);

        Alert.alert('✓ Éxito', 'Fondo personalizado cargado');
      }
    } catch (error) {
      console.error('Error seleccionando imagen:', error);
      Alert.alert('Error', 'No se pudo cargar la imagen');
    } finally {
      setExtractingColors(false);
    }
  };

  const eliminarFondoPersonalizado = async () => {
    try {
      await themesService.clearCustomBackground();
      setCustomBackground(null);

      // Volver al tema predefinido
      const defaultTheme = themesService.getThemeById('principal');
      setActiveTheme(defaultTheme);
      setSelectedThemeId('principal');

      Alert.alert('✓ Éxito', 'Fondo personalizado eliminado');
    } catch (error) {
      Alert.alert('Error', 'No se pudo eliminar el fondo');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0047AB" />
      </View>
    );
  }

  const currentTheme = activeTheme || THEMES.PRINCIPAL;

  return (
    <ImageBackground
      source={
        currentTheme.backgroundImage && typeof currentTheme.backgroundImage === 'string'
          ? { uri: currentTheme.backgroundImage }
          : currentTheme.backgroundImage || require('../../assets/images/background_2.png')
      }
      style={styles.container}
    >
      <View style={{ ...styles.containerOverlay, backgroundColor: currentTheme.primaryColor }}>
        <ScrollView style={styles.scrollContent}>
          {/* Header con botón back */}
          <View style={[styles.headerTop, { paddingTop: 20 }]}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <MaterialCommunityIcons name="chevron-left" size={28} color={currentTheme.textColor} />
            </TouchableOpacity>
          </View>

          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: currentTheme.textColor }]}>Personalizar Apariencia</Text>
            <Text style={[styles.headerSubtitle, { color: currentTheme.textColor + '80' }]}>Elige un tema o sube tu propio fondo</Text>
          </View>

          {/* Sección: Temas Predefinidos */}
          <View style={[styles.section, { backgroundColor: 'rgba(255, 255, 255, 0.05)' }]}>
            <Text style={[styles.sectionTitle, { color: currentTheme.textColor }]}>Temas Predefinidos</Text>

            {Object.values(THEMES).map((themeItem) => (
              <TouchableOpacity
                key={themeItem.id}
                style={[
                  styles.themeCard,
                  { backgroundColor: 'rgba(255, 255, 255, 0.08)' },
                  selectedThemeId === themeItem.id && !customBackground && { borderColor: currentTheme.accentColor, borderWidth: 2, backgroundColor: currentTheme.accentColor + '20' },
                ]}
                onPress={() => seleccionarTema(themeItem.id)}
              >
                {/* Previsualización del tema con fondo */}
                <ImageBackground
                  source={
                    themeItem.backgroundImage && typeof themeItem.backgroundImage === 'string'
                      ? { uri: themeItem.backgroundImage }
                      : themeItem.backgroundImage
                  }
                  style={styles.themePreview}
                  defaultSource={require('../../assets/images/background_2.png')}
                >
                  <View
                    style={{
                      width: '100%',
                      height: '100%',
                      backgroundColor: themeItem.primaryColor,
                      opacity: 0.85,
                      borderRadius: 8,
                    }}
                  />
                </ImageBackground>

                {/* Info del tema */}
                <View style={styles.themeInfo}>
                  <Text style={[styles.themeName, { color: currentTheme.textColor }]}>{themeItem.name}</Text>
                  <View style={styles.colorPalette}>
                    <View
                      style={{
                        ...styles.colorSwatch,
                        backgroundColor: themeItem.primaryColor,
                      }}
                    />
                    <View
                      style={{
                        ...styles.colorSwatch,
                        backgroundColor: themeItem.secondaryColor,
                      }}
                    />
                    <View
                      style={{
                        ...styles.colorSwatch,
                        backgroundColor: themeItem.accentColor,
                      }}
                    />
                  </View>
                </View>

                {/* Check si está seleccionado */}
                <View style={styles.checkContainer}>
                  {selectedThemeId === themeItem.id && !customBackground && (
                    <View style={[styles.activeBadge, { backgroundColor: currentTheme.accentColor }]}>
                      <MaterialCommunityIcons name="check" size={14} color="#FFFFFF" />
                      <Text style={styles.activeBadgeText}>EN USO</Text>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* Sección: Mi Fondo */}
          <View style={[styles.section, { backgroundColor: 'rgba(255, 255, 255, 0.05)' }]}>
            <Text style={[styles.sectionTitle, { color: currentTheme.textColor }]}>Mi Fondo</Text>
            <Text style={[styles.sectionDescription, { color: currentTheme.textColor + '99' }]}>
              Sube una imagen y la app adaptará sus colores automáticamente
            </Text>

            {customBackground && customBackground.backgroundImage ? (
              <View style={styles.customBackgroundContainer}>
                <ImageBackground
                  source={{ uri: customBackground.backgroundImage }}
                  style={styles.customBackgroundImage}
                >
                  <View style={{ width: '100%', height: '100%', backgroundColor: customBackground.primaryColor, opacity: 0.85 }} />
                </ImageBackground>
                <View style={[styles.customBackgroundInfo, { backgroundColor: 'rgba(255, 255, 255, 0.1)' }]}>
                  <Text style={[styles.customBackgroundLabel, { color: currentTheme.textColor }]}>Mi Fondo Personalizado</Text>
                  <View style={styles.colorPalette}>
                    <View
                      style={{
                        ...styles.colorSwatch,
                        backgroundColor: customBackground.primaryColor,
                      }}
                    />
                    <View
                      style={{
                        ...styles.colorSwatch,
                        backgroundColor: customBackground.secondaryColor,
                      }}
                    />
                    <View
                      style={{
                        ...styles.colorSwatch,
                        backgroundColor: customBackground.accentColor,
                      }}
                    />
                  </View>
                </View>
                <TouchableOpacity
                  style={[styles.removeButton, { backgroundColor: 'rgba(255, 59, 48, 0.1)' }]}
                  onPress={() =>
                    Alert.alert('Confirmar', '¿Deseas eliminar tu fondo personalizado?', [
                      { text: 'Cancelar', style: 'cancel' },
                      { text: 'Eliminar', onPress: eliminarFondoPersonalizado, style: 'destructive' },
                    ])
                  }
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <MaterialCommunityIcons name="trash-can" size={18} color="#FF3B30" />
                    <Text style={[styles.removeButtonText, { color: '#FF3B30' }]}>Eliminar</Text>
                  </View>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={[styles.uploadButton, { borderColor: currentTheme.accentColor, borderWidth: 2, backgroundColor: currentTheme.accentColor + '15' }]}
                onPress={seleccionarFondo}
                disabled={extractingColors}
              >
                {extractingColors ? (
                  <ActivityIndicator color={currentTheme.accentColor} />
                ) : (
                  <>
                    <MaterialCommunityIcons name="image-plus" size={48} color={currentTheme.accentColor} style={{ marginBottom: 10 }} />
                    <Text style={[styles.uploadButtonText, { color: currentTheme.textColor }]}>Seleccionar Imagen</Text>
                    <Text style={[styles.uploadButtonSubtext, { color: currentTheme.textColor + '99' }]}>Toca para elegir un fondo</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>

          {/* Vista previa del tema actual */}
          <View style={[styles.section, { backgroundColor: 'rgba(255, 255, 255, 0.05)' }]}>
            <Text style={[styles.sectionTitle, { color: currentTheme.textColor }]}>Vista Previa</Text>
            <ImageBackground
              source={
                currentTheme.backgroundImage && typeof currentTheme.backgroundImage === 'string'
                  ? { uri: currentTheme.backgroundImage }
                  : currentTheme.backgroundImage
              }
              style={styles.previewContainer}
            >
              <View
                style={{
                  ...styles.previewContent,
                  backgroundColor: currentTheme.primaryColor,
                  borderRadius: 12,
                  overflow: 'hidden',
                }}
              >
                <Text style={[styles.previewText, { color: currentTheme.textColor }]}>
                  Esta es la vista previa de tu tema
                </Text>
                <TouchableOpacity
                  style={{
                    ...styles.previewButton,
                    backgroundColor: currentTheme.accentColor,
                  }}
                >
                  <Text style={[styles.previewButtonText, { color: '#FFFFFF' }]}>
                    Botón de ejemplo
                  </Text>
                </TouchableOpacity>
              </View>
            </ImageBackground>
          </View>

          <View style={styles.spacer} />
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  containerOverlay: {
    flex: 1,
  },
  scrollContent: {
    flex: 1,
    paddingTop: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerTop: {
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
  },
  section: {
    marginHorizontal: 15,
    marginBottom: 25,
    borderRadius: 12,
    padding: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
  },
  sectionDescription: {
    fontSize: 13,
    marginBottom: 15,
    lineHeight: 18,
  },
  themeCard: {
    flexDirection: 'row',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    paddingRight: 12,
  },
  themePreview: {
    width: 80,
    height: 100,
  },
  themeInfo: {
    flex: 1,
    marginLeft: 12,
  },
  themeName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  colorPalette: {
    flexDirection: 'row',
    gap: 8,
  },
  colorSwatch: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  checkContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  activeBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  customBackgroundContainer: {
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 12,
  },
  customBackgroundImage: {
    width: '100%',
    height: 150,
  },
  customBackgroundInfo: {
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  customBackgroundLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  removeButton: {
    marginHorizontal: 12,
    marginBottom: 12,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  removeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  uploadButton: {
    borderRadius: 10,
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 150,
  },
  uploadButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
  },
  uploadButtonSubtext: {
    fontSize: 12,
  },
  previewContainer: {
    borderRadius: 10,
    overflow: 'hidden',
    minHeight: 200,
    justifyContent: 'center',
  },
  previewContent: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 15,
    fontWeight: '500',
  },
  previewButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  previewButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  spacer: {
    height: 30,
  },
});
