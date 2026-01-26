import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ImageBackground,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import authService from '../services/authService';
import { diseaseService } from '../services/diseaseService';
import { useTheme } from '../context/ThemeContext';

export default function PantallaSeleccionEnfermedad({ navigation, route }) {

  const { theme } = useTheme();
  const [cargando, setCargando] = useState(false);
  const [enfermedades, setEnfermedades] = useState([]);
  const [cargandoEnfermedades, setCargandoEnfermedades] = useState(true);
  const [seleccionadas, setSeleccionadas] = useState([]);
  
  // Si viene de "añadir más" (en perfil), cargamos las ya seleccionadas
  const esAnadir = route?.params?.esAnadir || false;
  const enfermedadesActuales = route?.params?.enfermedadesActuales || [];
  const enfermedadActual = enfermedadesActuales[0]; // La primera es la actual

  useEffect(() => {
    cargarEnfermedades();
    if (esAnadir && enfermedadesActuales.length > 0) {
      // Modo añadir: seleccionar todas las actuales
      setSeleccionadas(enfermedadesActuales);
    } else if (!esAnadir && enfermedadActual) {
      // Modo cambiar: seleccionar solo la actual
      setSeleccionadas([enfermedadActual]);
    }
  }, []);

  const cargarEnfermedades = async () => {
    try {
      setCargandoEnfermedades(true);
      const enfs = await diseaseService.getAllDiseases();
      // Convertir formato de BD al formato local
      let enfermadadesFormateadas = enfs.map(enf => ({
        id: enf.slug,
        nombre: enf.name,
        color: enf.color,
        colorOscuro: enf.color_dark,
        colorClaro: enf.color_light,
        icono: enf.icon,
        descripcion: enf.description,
      }));
      
      // Si es modo "cambiar enfermedad", solo mostrar las ya seleccionadas
      if (!esAnadir && enfermedadesActuales.length > 0) {
        enfermadadesFormateadas = enfermadadesFormateadas.filter(enf => enfermedadesActuales.includes(enf.id));
      }
      
      setEnfermedades(enfermadadesFormateadas);
    } catch (error) {
      console.error('Error al cargar enfermedades:', error);
      Alert.alert('Error', 'No se pudieron cargar las enfermedades');
    } finally {
      setCargandoEnfermedades(false);
    }
  };

  const toggleSeleccion = (id) => {
    if (!esAnadir) {
      // Modo cambiar: solo permite 1 selección
      setSeleccionadas(prev => 
        prev.includes(id) ? [] : [id]
      );
    } else {
      // Modo añadir: permite múltiples selecciones
      setSeleccionadas(prev => 
        prev.includes(id) 
          ? prev.filter(item => item !== id)
          : [...prev, id]
      );
    }
  };

  const manejarConfirmar = async () => {
    if (seleccionadas.length === 0) {
      Alert.alert('Error', 'Debes seleccionar al menos una condición');
      return;
    }

    setCargando(true);
    try {
      if (esAnadir) {
        // Modo "añadir": guardar todas las seleccionadas
        await authService.updateEnfermedades(seleccionadas);
        navigation.goBack();
      } else if (enfermedadesActuales.length > 0 && seleccionadas.length === 1) {
        // Modo "cambiar enfermedad": solo cambiar cuál es la actual, mantener las otras
        // Solo cambiar la enfermedad actual (guardamos el array pero con la primera como actual)
        const todasLasEnfermedades = [...new Set([...enfermedadesActuales, ...seleccionadas])];
        await authService.updateEnfermedades(todasLasEnfermedades);
        
        // Reordenar para que la seleccionada sea la primera (actual)
        const reordenadas = [seleccionadas[0], ...todasLasEnfermedades.filter(e => e !== seleccionadas[0])];
        await authService.updateEnfermedades(reordenadas);
        
        navigation.goBack();
      } else {
        // Modo registro inicial: guardar todas las seleccionadas
        await authService.updateEnfermedades(seleccionadas);
        navigation.reset({
          index: 0,
          routes: [{ name: 'Main', params: { screen: 'Inicio' } }],
        });
      }

    } catch (error) {
      console.log('Error:', error);
      Alert.alert('Error', 'No se pudieron guardar las enfermedades seleccionadas');
    } finally {
      setCargando(false);
    }
  };

  return (
    <ImageBackground
      source={
        theme.backgroundImage && typeof theme.backgroundImage === 'string'
          ? { uri: theme.backgroundImage }
          : theme.backgroundImage || require('../../assets/images/background_1.png')
      }
      style={[estilos.fondo, { backgroundColor: theme.primaryColor }]}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={estilos.scrollContenido}>

        <View style={[estilos.card, { backgroundColor: theme.primaryColor }]}>
          <TouchableOpacity
            style={estilos.botonAtras}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            disabled={cargando}
          >
            <MaterialCommunityIcons name="chevron-left" size={28} color={theme.accentColor} />
          </TouchableOpacity>

          <Text style={[estilos.titulo, { color: theme.textColor }]}>Selecciona tus condiciones</Text>
          <Text style={[estilos.subtitulo, { color: theme.textColor }]}>
            {esAnadir 
              ? 'Elige las condiciones adicionales a monitorear' 
              : 'Selecciona la enfermedad que deseas monitorear actualmente'}
          </Text>

          <View style={estilos.listaEnfermedades}>
            {cargandoEnfermedades ? (
              <ActivityIndicator color={theme.accentColor} size="large" style={{ marginVertical: 40 }} />
            ) : (
              enfermedades.map((item) => {
                const estaSeleccionada = seleccionadas.includes(item.id);
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[
                      estilos.cardEnfermedad, 
                      { 
                        borderColor: estaSeleccionada ? item.color : (item.id === enfermedadActual ? item.color : '#D1D5DB'),
                        backgroundColor: estaSeleccionada ? item.colorClaro : (item.id === enfermedadActual ? item.colorClaro : '#F9FAFB'),
                        borderWidth: item.id === enfermedadActual ? 2 : 1
                      }
                    ]}
                    activeOpacity={0.8}
                    onPress={() => toggleSeleccion(item.id)}
                    disabled={cargando}
                  >
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Text style={[estilos.nombre, { color: item.colorOscuro }]}>
                          {item.nombre}
                        </Text>
                        {item.id === enfermedadActual && (
                          <Text style={[estilos.badgeActual, { backgroundColor: item.color }]}>EN USO</Text>
                        )}
                      </View>

                      <Text style={estilos.descripcion}>{item.descripcion}</Text>
                    </View>

                    <View 
                      style={[
                        estilos.checkbox,
                        { 
                          borderColor: estaSeleccionada ? item.color : '#D1D5DB',
                          backgroundColor: estaSeleccionada ? item.color : '#FFF'
                        }
                      ]}
                    >
                      {estaSeleccionada && (
                        <Text style={{ color: '#FFF', fontWeight: 'bold' }}>✓</Text>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </View>

          <TouchableOpacity
            style={[estilos.botonConfirmar, { backgroundColor: theme.accentColor, opacity: seleccionadas.length === 0 ? 0.5 : 1 }]}
            onPress={manejarConfirmar}
            disabled={cargando || seleccionadas.length === 0}
            activeOpacity={0.8}
          >
            {cargando ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <Text style={estilos.textoBotonConfirmar}>
                Confirmar ({seleccionadas.length})
              </Text>
            )}
          </TouchableOpacity>

        </View>

      </ScrollView>
    </ImageBackground>
  );
}

const estilos = StyleSheet.create({
  fondo: {
    flex: 1,
    width: '100%',
  },

  scrollContenido: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },

  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    paddingTop: 40,

    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,

    position: 'relative',
  },

  botonAtras: {
    position: 'absolute',
    top: 20,
    left: 20,
    zIndex: 10,
  },

  titulo: {
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
    color: '#1F2937',
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: 15,
    textAlign: 'center',
    color: '#6B7280',
    marginBottom: 25,
  },

  listaEnfermedades: {
    marginTop: 10,
  },

  cardEnfermedad: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    padding: 13,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 16,
    alignItems: 'center',
  },

  icono: {
    fontSize: 40,
    marginRight: 18,
  },

  nombre: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },

  descripcion: {
    fontSize: 14,
    color: '#6B7280',
  },

  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },

  badgeActual: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },

  botonConfirmar: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },

  textoBotonConfirmar: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
