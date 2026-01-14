import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import AsyncStorage from '@react-native-async-storage/async-storage';
import authService from '../services/authService';

export default function PantallaRegistroPersonal({ navigation }) {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [peso, setPeso] = useState('');
  const [altura, setAltura] = useState('');
  const [sexo, setSexo] = useState('');
  const [cargando, setCargando] = useState(false);
  const [errores, setErrores] = useState({});
  const [datosTemp, setDatosTemp] = useState(null);

  useEffect(() => {
    cargarDatosTemp();
  }, []);

  const cargarDatosTemp = async () => {
    try {
      const temp = await AsyncStorage.getItem('registroTemporal');
      if (temp) {
        setDatosTemp(JSON.parse(temp));
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar los datos');
    }
  };

  const validar = () => {
    const nuevosErrores = {};

    if (!nombre.trim()) {
      nuevosErrores.nombre = 'El nombre es requerido';
    }

    if (!apellido.trim()) {
      nuevosErrores.apellido = 'El apellido es requerido';
    }

    if (!fechaNacimiento.trim()) {
      nuevosErrores.fechaNacimiento = 'La fecha es requerida (DD/MM/YYYY)';
    } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test(fechaNacimiento)) {
      nuevosErrores.fechaNacimiento = 'Formato: DD/MM/YYYY';
    }

    if (!peso.trim()) {
      nuevosErrores.peso = 'El peso es requerido';
    } else if (isNaN(parseFloat(peso))) {
      nuevosErrores.peso = 'Debe ser un número';
    }

    if (!altura.trim()) {
      nuevosErrores.altura = 'La altura es requerida';
    } else if (isNaN(parseFloat(altura))) {
      nuevosErrores.altura = 'Debe ser un número';
    }

    if (!sexo) {
      nuevosErrores.sexo = 'Selecciona tu género';
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const manejarRegistro = async () => {
    if (!validar()) {
      return;
    }

    if (!datosTemp) {
      Alert.alert('Error', 'No se encontraron los datos anteriores');
      return;
    }

    setCargando(true);

    try {
      const datosPaciente = {
        nombre,
        apellido,
        email: datosTemp.email,
        password: datosTemp.password,
        fechaNacimiento,
        peso,
        altura,
        sexo,
      };

      const respuesta = await authService.register(datosPaciente);
      
      console.log('=== REGISTRO EXITOSO ===');
      console.log(`Token generado: ${respuesta.token}`);
      console.log('=======================');

      // Limpiar datos temporales
      await AsyncStorage.removeItem('registroTemporal');

      // Ir a selección de enfermedad después de registro (sin alert)
      navigation.replace('Main', { screen: 'Inicio', params: { showSelectionRequired: true } });
    } catch (error) {
      console.error('Error de registro:', error);
      const mensajeError =
        error.message || error.errors?.email?.[0] || 'Error al registrar';
      Alert.alert('Error', mensajeError);
    } finally {
      setCargando(false);
    }
  };

  return (
    <ImageBackground
      source={require('../../assets/images/background_2.png')}
      style={estilos.fondo}
      resizeMode="cover"
    >
      <KeyboardAwareScrollView
        style={estilos.scroll}
        contentContainerStyle={estilos.contenedor}
        enableOnAndroid={true}
        extraHeight={100}
      >
        <View style={estilos.card}>
          <View style={estilos.encabezadoCard}>
            <Text style={estilos.tituloCard}>Completar Perfil</Text>
            <Text style={estilos.subtituloCard}>Paso 2: Información Personal</Text>
          </View>

          {/* Nombre */}
          <View style={estilos.grupoEntrada}>
            <Text style={estilos.etiqueta}>Nombre</Text>
            <TextInput
              style={[estilos.entrada, errores.nombre && estilos.entradaError]}
              placeholder="Tu nombre"
              value={nombre}
              onChangeText={(text) => {
                setNombre(text);
                if (errores.nombre) setErrores({ ...errores, nombre: '' });
              }}
              placeholderTextColor="#9CA3AF"
            />
            {errores.nombre && <Text style={estilos.textoError}>{errores.nombre}</Text>}
          </View>

          {/* Apellido */}
          <View style={estilos.grupoEntrada}>
            <Text style={estilos.etiqueta}>Apellido</Text>
            <TextInput
              style={[estilos.entrada, errores.apellido && estilos.entradaError]}
              placeholder="Tu apellido"
              value={apellido}
              onChangeText={(text) => {
                setApellido(text);
                if (errores.apellido) setErrores({ ...errores, apellido: '' });
              }}
              placeholderTextColor="#9CA3AF"
            />
            {errores.apellido && <Text style={estilos.textoError}>{errores.apellido}</Text>}
          </View>

          {/* Fecha Nacimiento */}
          <View style={estilos.grupoEntrada}>
            <Text style={estilos.etiqueta}>Fecha de Nacimiento</Text>
            <TextInput
              style={[estilos.entrada, errores.fechaNacimiento && estilos.entradaError]}
              placeholder="DD/MM/YYYY"
              value={fechaNacimiento}
              onChangeText={(text) => {
                setFechaNacimiento(text);
                if (errores.fechaNacimiento) setErrores({ ...errores, fechaNacimiento: '' });
              }}
              placeholderTextColor="#9CA3AF"
            />
            {errores.fechaNacimiento && (
              <Text style={estilos.textoError}>{errores.fechaNacimiento}</Text>
            )}
          </View>

          {/* Peso y Altura */}
          <View style={estilos.filaDos}>
            <View style={[estilos.grupoEntrada, estilos.mitad]}>
              <Text style={estilos.etiqueta}>Peso (kg)</Text>
              <TextInput
                style={[estilos.entrada, errores.peso && estilos.entradaError]}
                placeholder="70"
                value={peso}
                onChangeText={(text) => {
                  setPeso(text);
                  if (errores.peso) setErrores({ ...errores, peso: '' });
                }}
                keyboardType="decimal-pad"
                placeholderTextColor="#9CA3AF"
              />
              {errores.peso && <Text style={estilos.textoError}>{errores.peso}</Text>}
            </View>

            <View style={[estilos.grupoEntrada, estilos.mitad]}>
              <Text style={estilos.etiqueta}>Altura (cm)</Text>
              <TextInput
                style={[estilos.entrada, errores.altura && estilos.entradaError]}
                placeholder="175"
                value={altura}
                onChangeText={(text) => {
                  setAltura(text);
                  if (errores.altura) setErrores({ ...errores, altura: '' });
                }}
                keyboardType="decimal-pad"
                placeholderTextColor="#9CA3AF"
              />
              {errores.altura && <Text style={estilos.textoError}>{errores.altura}</Text>}
            </View>
          </View>

          {/* Género */}
          <View style={estilos.grupoEntrada}>
            <Text style={estilos.etiqueta}>Género</Text>
            <View style={estilos.filaGenero}>
              {['Hombre', 'Mujer', 'Otro'].map((opcion) => (
                <TouchableOpacity
                  key={opcion}
                  style={[
                    estilos.botonGenero,
                    sexo === opcion && estilos.botonGeneroActivo,
                  ]}
                  onPress={() => {
                    setSexo(opcion);
                    if (errores.sexo) setErrores({ ...errores, sexo: '' });
                  }}
                >
                  <Text
                    style={[
                      estilos.textoGenero,
                      sexo === opcion && estilos.textoGeneroActivo,
                    ]}
                  >
                    {opcion}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {errores.sexo && <Text style={estilos.textoError}>{errores.sexo}</Text>}
          </View>

          {/* Botones */}
          <View style={estilos.filaботones}>
            <TouchableOpacity
              style={estilos.botonAtras}
              onPress={() => navigation.goBack()}
              disabled={cargando}
            >
              <Text style={estilos.textoAtras}>Atrás</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[estilos.botonRegistrar, cargando && estilos.botonDeshabilitado]}
              onPress={manejarRegistro}
              disabled={cargando}
              activeOpacity={0.85}
            >
              {cargando ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <Text style={estilos.textoBoton}>Registrarse</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </ImageBackground>
  );
}

const estilos = StyleSheet.create({
  fondo: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  contenedor: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 30,
    justifyContent: 'center',
  },
  encabezadoCard: {
    marginBottom: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tituloCard: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0066CC',
    marginBottom: 4,
  },
  subtituloCard: {
    fontSize: 13,
    color: '#6B7280',
  },
  encabezado: {
    marginBottom: 30,
    alignItems: 'center',
  },
  titulo: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: 14,
    color: '#D1D5DB',
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  grupoEntrada: {
    marginBottom: 20,
  },
  etiqueta: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  entrada: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1F2937',
    backgroundColor: '#FFFFFF',
  },
  entradaError: {
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
  },
  textoError: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 6,
  },
  filaDos: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  mitad: {
    flex: 1,
    marginBottom: 0,
  },
  filaGenero: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  botonGenero: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  botonGeneroActivo: {
    borderColor: '#0066CC',
    backgroundColor: '#EFF6FF',
  },
  textoGenero: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  textoGeneroActivo: {
    color: '#0066CC',
  },
  filaботones: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 30,
  },
  botonAtras: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  textoAtras: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  botonRegistrar: {
    flex: 1,
    backgroundColor: '#0066CC',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonDeshabilitado: {
    opacity: 0.6,
  },
  textoBoton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
