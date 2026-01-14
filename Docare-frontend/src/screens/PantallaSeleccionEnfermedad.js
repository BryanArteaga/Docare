import React, { useState } from 'react';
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
import authService from '../services/authService';
import { ENFERMEDADES } from '../data/enfermedades';

export default function PantallaSeleccionEnfermedad({ navigation }) {

  const [cargando, setCargando] = useState(false);

  const manejarSeleccion = async (id) => {
    setCargando(true);
    try {
      // Actualizar la enfermedad en la base de datos
      await authService.updateEnfermedad(id);
      
      navigation.reset({
        index: 0,
        routes: [{ name: 'Main', params: { screen: 'Inicio' } }],
      });

    } catch (error) {
      console.log('Error:', error);
      Alert.alert('Error', 'No se pudo guardar la enfermedad seleccionada');
    } finally {
      setCargando(false);
    }
  };

  return (
    <ImageBackground
      source={require('../../assets/images/background_1.png')}
      style={estilos.fondo}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={estilos.scrollContenido}>

        <View style={estilos.card}>
          <TouchableOpacity
            style={estilos.botonAtras}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            disabled={cargando}
          >
            <Text style={estilos.textoAtras}>←</Text>
          </TouchableOpacity>

          <Text style={estilos.titulo}>Selecciona tu condición</Text>
          <Text style={estilos.subtitulo}>
            Elige la condición que deseas monitorear
          </Text>

          <View style={estilos.listaEnfermedades}>
            {Object.values(ENFERMEDADES).map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[estilos.cardEnfermedad, { borderColor: item.color }]}
                activeOpacity={0.8}
                onPress={() => manejarSeleccion(item.id)}
                disabled={cargando}
              >
                <Text style={estilos.icono}>{item.icono}</Text>

                <View style={{ flex: 1 }}>
                  <Text style={[estilos.nombre, { color: item.colorOscuro }]}>
                    {item.nombre}
                  </Text>

                  <Text style={estilos.descripcion}>{item.descripcion}</Text>
                </View>

                {cargando && (
                  <ActivityIndicator color="#2563EB" size="small" />
                )}
              </TouchableOpacity>
            ))}
          </View>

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
  textoAtras: {
    fontSize: 32,
    color: '#2563EB',
    fontWeight: '700',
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
});
