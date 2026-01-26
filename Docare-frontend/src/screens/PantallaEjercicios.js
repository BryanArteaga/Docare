import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Image,
  StatusBar,
  Alert,
  Modal,
  RefreshControl,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EJERCICIOS, ENFERMEDADES } from '../data/enfermedades_nueva';
import { diseaseService } from '../services/diseaseService';
import { useTheme } from '../context/ThemeContext';

export default function PantallaEjercicios({ navigation }) {
  const { theme } = useTheme();
  const [ejercicios, setEjercicios] = useState([]);
  const [enfermedadActual, setEnfermedadActual] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [ejercicioSeleccionado, setEjercicioSeleccionado] = useState(null);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [ejecutando, setEjecutando] = useState(false);
  const [pausado, setPausado] = useState(false);
  const [tiempoRestante, setTiempoRestante] = useState(0);
  const [tiempoOriginal, setTiempoOriginal] = useState(0);
  const [serieActual, setSerieActual] = useState(1);
  const [enDescanso, setEnDescanso] = useState(false);
  const [refrescando, setRefrescando] = useState(false);

  useEffect(() => {
    cargarEjercicios();
  }, []);

  // Timer para contar el tiempo del ejercicio y descansos
  useEffect(() => {
    let intervalo;
    if (ejecutando && !pausado && tiempoRestante > 0) {
      intervalo = setInterval(() => {
        setTiempoRestante(prev => {
          if (prev <= 1) {
            if (enDescanso) {
              // Descanso terminado, pasar a siguiente serie
              setEnDescanso(false);
              const nuevoTiempo = ejercicioSeleccionado.tiempoSerie * 60; // nueva serie
              setTiempoRestante(nuevoTiempo);
              setTiempoOriginal(nuevoTiempo);
              return nuevoTiempo;
            } else {
              // Serie terminada, verificar si hay más series
              if (ejercicioSeleccionado?.series && serieActual < ejercicioSeleccionado.series) {
                // Mostrar alerta de descanso
                setEnDescanso(true);
                setSerieActual(serieActual + 1);
                Alert.alert(`Serie ${serieActual}`, '¡Completa! Descanso de 10 segundos', [
                  { text: 'OK' }
                ]);
                return 10; // 10 segundos de descanso
              } else {
                // Todas las series completadas
                setEjecutando(false);
                Alert.alert('✓ Completo', '¡Has terminado el ejercicio!');
                return 0;
              }
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalo);
  }, [ejecutando, pausado, tiempoRestante, serieActual, enDescanso, ejercicioSeleccionado]);

  const cargarEjercicios = async () => {
    try {
      const enfermedad = await AsyncStorage.getItem('enfermedadSeleccionada');
      console.log('Enfermedad seleccionada:', enfermedad);
      
      if (enfermedad) {
        // Intentar cargar desde BD
        try {
          const diseaseData = await diseaseService.getDiseaseBySlug(enfermedad);
          console.log('Datos desde BD:', diseaseData);
          const ejerciciosFromBD = diseaseData.exercises.map(e => ({
            nombre: e.name,
            duracion: e.duration,
            intensidad: e.intensity,
            repeticiones: e.frequency,
            descripcion: e.description,
            series: e.series || null,
            tiempoSerie: e.tiempo_serie || null,
          }));
          setEnfermedadActual(diseaseData);
          setEjercicios(ejerciciosFromBD);
        } catch (error) {
          console.warn('No se pudo cargar de BD, usando fallback:', error);
          const key = enfermedad.toUpperCase();
          const enf = ENFERMEDADES[key];
          console.log('Fallback enfermedad:', enf);
          setEnfermedadActual(enf);
          setEjercicios(EJERCICIOS[key] || []);
        }
      } else {
        console.warn('No hay enfermedad seleccionada en AsyncStorage');
      }
    } catch (error) {
      console.error('Error cargando ejercicios:', error);
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  };

  const recargarEjercicios = async () => {
    setRefrescando(true);
    await cargarEjercicios();
  };

  const seleccionarEjercicio = (ejercicio) => {
    setEjercicioSeleccionado(ejercicio);
    setMostrarConfirmacion(true);
  };

  const iniciarEjercicio = () => {
    if (!ejercicioSeleccionado) return;
    
    let duracion = 60; // default
    
    // Si tiene series y tiempoSerie, calcular duración total
    if (ejercicioSeleccionado.series && ejercicioSeleccionado.tiempoSerie) {
      duracion = ejercicioSeleccionado.tiempoSerie * 60; // convertir solo la primera serie a segundos
      setSerieActual(1);
    } else {
      // Si es solo minutos (ej: "15 min", "20 min")
      const match = ejercicioSeleccionado.duracion.match(/(\d+)/);
      duracion = match ? parseInt(match[1]) * 60 : 60;
    }
    
    setTiempoRestante(duracion);
    setTiempoOriginal(duracion);
    setEjecutando(true);
    setPausado(false);
    setMostrarConfirmacion(false);
  };

  const togglePausa = () => {
    setPausado(!pausado);
  };

  const salirDelEjercicio = () => {
    if (pausado) {
      // Si está pausado, sale directamente
      setEjecutando(false);
      setEjercicioSeleccionado(null);
      setTiempoRestante(0);
      setSerieActual(1);
      setEnDescanso(false);
      return;
    }
    
    // Si está en ejecución, mostrar alerta
    const estadoActual = enDescanso ? '(Descanso)' : `(Serie ${serieActual})`;
    
    Alert.alert(
      '¿Deseas salir?',
      `Has completado ${serieActual - 1} serie(s) ${estadoActual}`,
      [
        { text: 'Cancelar', onPress: () => {}, style: 'cancel' },
        {
          text: 'Salir',
          onPress: () => {
            setEjecutando(false);
            setEjercicioSeleccionado(null);
            setTiempoRestante(0);
            setSerieActual(1);
            setEnDescanso(false);
          },
          style: 'destructive',
        },
      ]
    );
  };

  const formatearTiempo = (segundos) => {
    const mins = Math.floor(segundos / 60);
    const segs = segundos % 60;
    return `${mins.toString().padStart(2, '0')}:${segs.toString().padStart(2, '0')}`;
  };

  if (!enfermedadActual || cargando) {
    return (
      <View style={estilos.cargando}>
        <Text style={{ color: 'white' }}>Cargando...</Text>
      </View>
    );
  }

  // PANTALLA DE EJECUCIÓN DEL EJERCICIO
  if (ejecutando && ejercicioSeleccionado) {
    return (
      <ImageBackground
        source={
          theme.backgroundImage && typeof theme.backgroundImage === 'string'
            ? { uri: theme.backgroundImage }
            : theme.backgroundImage || require('../../assets/images/background_2.png')
        }
        style={[estilos.fondo, { backgroundColor: theme.primaryColor }]}
      >
        <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
        
        <View style={estilos.pantallaEjecucion}>
          {/* Nombre del ejercicio */}
          <Text style={[estilos.nombreEjercicio, { color: theme.textColor }]}>
            {ejercicioSeleccionado.nombre}
          </Text>

          {/* Indicador de series (si aplica) */}
          {ejercicioSeleccionado.series && (
            <Text style={[estilos.indicadorSeries, { color: theme.accentColor }]}>
              {enDescanso ? '⏸ DESCANSO' : `Serie ${serieActual} de ${ejercicioSeleccionado.series}`}
            </Text>
          )}

          {/* Imagen del ejercicio */}
          {ejercicioSeleccionado.imagen && (
            <Image
              source={ejercicioSeleccionado.imagen}
              style={estilos.imagenEjercicio}
            />
          )}

          {/* TIMER GRANDE */}
          <View style={[estilos.contenedorTiempo, { backgroundColor: theme.cardBackground }]}>
            <Text style={[estilos.textoTiempo, { color: theme.accentColor }]}>
              {formatearTiempo(tiempoRestante)}
            </Text>
          </View>

          {/* CONTROLES */}
          <View style={estilos.contenedorBotones}>
            <TouchableOpacity
              style={[estilos.botonControl, { backgroundColor: theme.accentColor }]}
              onPress={togglePausa}
            >
              <MaterialCommunityIcons
                name={pausado ? 'play' : 'pause'}
                size={32}
                color="#FFFFFF"
              />
              <Text style={estilos.textoBoton}>
                {pausado ? 'Reanudar' : 'Pausar'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[estilos.botonControl, { backgroundColor: '#DC2626' }]}
              onPress={salirDelEjercicio}
            >
              <MaterialCommunityIcons name="exit-to-app" size={32} color="#FFFFFF" />
              <Text style={estilos.textoBoton}>Salir</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground
      source={
        theme.backgroundImage && typeof theme.backgroundImage === 'string'
          ? { uri: theme.backgroundImage }
          : theme.backgroundImage || require('../../assets/images/background_2.png')
      }
      style={[estilos.fondo, { backgroundColor: theme.primaryColor }]}
    >
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <ScrollView 
        contentContainerStyle={estilos.scrollContenido}
        refreshControl={
          <RefreshControl
            refreshing={refrescando}
            onRefresh={recargarEjercicios}
            tintColor={theme.accentColor}
          />
        }
      >

        <View style={[estilos.cardHeader, { backgroundColor: theme.cardBackground }]}>
          <View style={estilos.headerFila}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <MaterialCommunityIcons name="chevron-left" size={28} color={theme.accentColor} />
            </TouchableOpacity>

            <Text style={[estilos.headerTitulo, { color: theme.accentColor }]}>
              Ejercicios recomendados
            </Text>

            <View style={{ width: 25 }} />
          </View>

          <Text style={[estilos.headerDescripcion, { color: theme.textColor }]}>
            Para tu salud {enfermedadActual.nombre}
          </Text>
        </View>

        <View style={[estilos.cardEjercicios, { backgroundColor: theme.cardBackground }]}>

          {ejercicios.map((ejercicio, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => seleccionarEjercicio(ejercicio)}
              style={[estilos.itemEjercicio, { backgroundColor: theme.cardBackground }]}
            >
              {ejercicio.imagen ? (
                <Image
                  source={ejercicio.imagen}
                  style={estilos.iconoImg}
                  onError={() => console.log('Error loading image:', ejercicio.nombre)}
                />
              ) : (
                <View style={estilos.iconoPlaceholder}>
                  <Text style={estilos.iconoPlaceholderText}>🏃</Text>
                </View>
              )}

              <View style={{ flex: 1 }}>
                <Text style={[estilos.nombre, { color: theme.textColor }]}>{ejercicio.nombre}</Text>

                <Text style={[estilos.descripcion, { color: theme.textColor + '99' }]}>{ejercicio.descripcion}</Text>

                <Text style={[estilos.duracion, { color: theme.textColor + '99' }]}>
                  Duración sugerida: {ejercicio.duracion}
                </Text>
              </View>
            </TouchableOpacity>
          ))}

        </View>

      </ScrollView>

      {/* MODAL DE CONFIRMACIÓN */}
      <Modal visible={mostrarConfirmacion} transparent animationType="fade">
        <View style={estilos.modalFondo}>
          <View style={[estilos.modalContenido, { backgroundColor: theme.cardBackground }]}>
            <Text style={[estilos.modalTitulo, { color: theme.textColor }]}>
              ¿Desea empezar?
            </Text>

            {ejercicioSeleccionado && (
              <>
                <Text style={[estilos.modalNombre, { color: theme.textColor }]}>
                  {ejercicioSeleccionado.nombre}
                </Text>

                <Text style={[estilos.modalDuracion, { color: theme.textColor + '99' }]}>
                  Duración: {ejercicioSeleccionado.duracion}
                </Text>
              </>
            )}

            <View style={estilos.modalBotones}>
              <TouchableOpacity
                style={[estilos.btnModalSecundario, { borderColor: theme.accentColor }]}
                onPress={() => {
                  setMostrarConfirmacion(false);
                  setEjercicioSeleccionado(null);
                }}
              >
                <Text style={[estilos.textoBotonModal, { color: theme.accentColor }]}>
                  Regresar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[estilos.btnModalPrimario, { backgroundColor: theme.accentColor }]}
                onPress={iniciarEjercicio}
              >
                <Text style={[estilos.textoBotonModal, { color: '#FFFFFF' }]}>
                  Iniciar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ImageBackground>
  );
}

const estilos = StyleSheet.create({
  fondo: {
    flex: 1,
  },

  scrollContenido: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    paddingTop: 70,
  },

  cargando: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0F172A',
  },

  cardHeader: {
    backgroundColor: 'white',
    paddingVertical: 20,
    paddingHorizontal: 18,
    borderRadius: 16,
    marginBottom: 25,

    shadowColor: '#000',
    shadowOpacity: 0.10,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },

  headerFila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  flecha: {
    fontSize: 28,
    fontWeight: '700',
  },

  headerTitulo: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    flex: 1,
  },

  headerDescripcion: {
    marginTop: 8,
    fontSize: 14,
    textAlign: 'center',
  },

  cardEjercicios: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,

    shadowColor: '#000',
    shadowOpacity: 0.10,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },

  itemEjercicio: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,

    padding: 12,
    marginBottom: 14,

    backgroundColor: '#F9FAFB',
  },

  iconoImg: {
    width: 60,
    height: 60,
    borderRadius: 14,
    marginRight: 14,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },

  iconoPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 14,
    marginRight: 14,
    backgroundColor: '#E0E7FF',
    borderWidth: 1,
    borderColor: '#C7D2FE',
    justifyContent: 'center',
    alignItems: 'center',
  },

  iconoPlaceholderText: {
    fontSize: 30,
  },

  nombre: {
    fontSize: 16,
    fontWeight: '700',
  },

  descripcion: {
    fontSize: 13,
    marginTop: 2,
  },

  duracion: {
    fontSize: 12,
    marginTop: 4,
  },

  // Estilos para la pantalla de ejecución
  pantallaEjecucion: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },

  nombreEjercicio: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },

  indicadorSeries: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 20,
    textAlign: 'center',
  },

  imagenEjercicio: {
    width: 200,
    height: 200,
    borderRadius: 20,
    marginBottom: 40,
    resizeMode: 'cover',
  },

  contenedorTiempo: {
    width: 220,
    height: 220,
    borderRadius: 110,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 60,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
  },

  textoTiempo: {
    fontSize: 72,
    fontWeight: '700',
    fontFamily: 'monospace',
  },

  contenedorBotones: {
    flexDirection: 'row',
    gap: 20,
    width: '100%',
    justifyContent: 'center',
  },

  botonControl: {
    width: 120,
    paddingVertical: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },

  textoBoton: {
    color: '#FFFFFF',
    fontWeight: '700',
    marginTop: 8,
    fontSize: 13,
  },

  // Estilos para el modal
  modalFondo: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },

  modalContenido: {
    width: '80%',
    paddingVertical: 30,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 10,
  },

  modalTitulo: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },

  modalNombre: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },

  modalDuracion: {
    fontSize: 14,
    marginBottom: 28,
  },

  modalBotones: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },

  btnModalSecundario: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },

  btnModalPrimario: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },

  textoBotonModal: {
    fontWeight: '700',
    fontSize: 14,
  },
});
