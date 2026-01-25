import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Image
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { EJERCICIOS, ENFERMEDADES } from '../data/enfermedades_nueva';
import { diseaseService } from '../services/diseaseService';

export default function PantallaEjercicios({ navigation }) {
  const [ejercicios, setEjercicios] = useState([]);
  const [enfermedadActual, setEnfermedadActual] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    cargarEjercicios();
  }, []);

  const cargarEjercicios = async () => {
    try {
      const enfermedad = await AsyncStorage.getItem('enfermedadSeleccionada');
      if (enfermedad) {
        // Intentar cargar desde BD
        try {
          const diseaseData = await diseaseService.getDiseaseBySlug(enfermedad);
          const ejerciciosFromBD = diseaseData.exercises.map(e => ({
            nombre: e.name,
            duracion: e.duration,
            intensidad: e.intensity,
            repeticiones: e.frequency,
            descripcion: e.description,
          }));
          setEnfermedadActual(diseaseData);
          setEjercicios(ejerciciosFromBD);
        } catch (error) {
          console.warn('No se pudo cargar de BD, usando fallback:', error);
          const key = enfermedad.toUpperCase();
          setEnfermedadActual(ENFERMEDADES[key]);
          setEjercicios(EJERCICIOS[key] || []);
        }
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setCargando(false);
    }
  };

  if (!enfermedadActual || cargando) {
    return (
      <View style={estilos.cargando}>
        <Text style={{ color: 'white' }}>Cargando...</Text>
      </View>
    );
  }

  return (
    <ImageBackground
      source={require('../../assets/images/background_2.png')}
      style={estilos.fondo}
    >
      <ScrollView contentContainerStyle={estilos.scrollContenido}>

        <View style={estilos.cardHeader}>
          <View style={estilos.headerFila}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <MaterialCommunityIcons name="chevron-left" size={28} color="#2563EB" />
            </TouchableOpacity>

            <Text style={[estilos.headerTitulo, { color: '#2563EB' }]}>
              Ejercicios recomendados
            </Text>

            <View style={{ width: 25 }} />
          </View>

          <Text style={estilos.headerDescripcion}>
            Para {enfermedadActual.nombre}
          </Text>
        </View>

        <View style={estilos.cardEjercicios}>

          {ejercicios.map((ejercicio, index) => (
            <View
              key={index}
              style={estilos.itemEjercicio}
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
                <Text style={estilos.nombre}>{ejercicio.nombre}</Text>

                <Text style={estilos.descripcion}>{ejercicio.descripcion}</Text>

                <Text style={estilos.duracion}>
                  Duración sugerida: {ejercicio.duracion}
                </Text>
              </View>
            </View>
          ))}

        </View>

      </ScrollView>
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
    paddingTop: 50,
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
    color: '#6B7280',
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
    color: '#1F2937',
  },

  descripcion: {
    fontSize: 13,
    color: '#4B5563',
    marginTop: 2,
  },

  duracion: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
});
