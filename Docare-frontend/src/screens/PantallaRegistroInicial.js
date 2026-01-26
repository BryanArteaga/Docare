import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ImageBackground,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import authService from '../services/authService';
import { diseaseService } from '../services/diseaseService';
import { themesService } from '../services/themesService';

export default function PantallaRegistroInicial({ navigation }) {

  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [peso, setPeso] = useState('');
  const [altura, setAltura] = useState('');
  const [sexo, setSexo] = useState(null);
  const [cargando, setCargando] = useState(false);
  // paso 1: email/pass, paso 2: enfermedades, paso 3: datos personales
  const [paso, setPaso] = useState(1);
  const [enfermedades, setEnfermedades] = useState([]);
  const [enfermedadesSeleccionadas, setEnfermedadesSeleccionadas] = useState([]);
  const [cargandoEnfermedades, setCargandoEnfermedades] = useState(false);
  // Para mostrar/ocultar contraseña
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmPassword, setMostrarConfirmPassword] = useState(false);

  useEffect(() => {
    if (paso === 2) {
      cargarEnfermedades();
    }
  }, [paso]);

  const cargarEnfermedades = async () => {
    try {
      setCargandoEnfermedades(true);
      console.log('Iniciando carga de enfermedades...');
      const enfs = await diseaseService.getAllDiseases();
      console.log('Enfermedades recibidas:', enfs);
      
      if (!enfs || enfs.length === 0) {
        console.warn('No se recibieron enfermedades del API');
        Alert.alert('Error', 'No hay enfermedades disponibles');
        return;
      }
      
      const enfermadadesFormateadas = enfs.map(enf => ({
        id: enf.slug,
        nombre: enf.name,
        icono: enf.icon,
      }));
      console.log('Enfermedades formateadas:', enfermadadesFormateadas);
      setEnfermedades(enfermadadesFormateadas);
    } catch (error) {
      console.error('Error al cargar enfermedades:', error.message);
      console.error('Stack:', error);
      Alert.alert('Error', 'No se pudieron cargar las enfermedades: ' + error.message);
    } finally {
      setCargandoEnfermedades(false);
    }
  };

  const validarEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  // Validar paso 1: email y contraseña
  const validarPaso1 = () => {
    if (!email || !password || !confirmPassword) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return false;
    }

    if (!validarEmail(email)) {
      Alert.alert('Error', 'Email inválido');
      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return false;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return false;
    }

    return true;
  };

  // Validar paso 3: datos personales
  const validarPaso3 = () => {
    if (!nombre || !apellido || !fechaNacimiento || !peso || !altura || !sexo) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return false;
    }

    if (isNaN(peso) || isNaN(altura)) {
      Alert.alert('Error', 'Peso y altura deben ser numéricos');
      return false;
    }

    return true;
  };

  const toggleEnfermedad = (id) => {
    setEnfermedadesSeleccionadas(prev =>
      prev.includes(id)
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  const manejarContinuarPaso1 = () => {
    if (!validarPaso1()) return;
    setPaso(2);
  };

  const manejarContinuarPaso2 = () => {
    if (enfermedadesSeleccionadas.length === 0) {
      Alert.alert('Error', 'Debes seleccionar al menos una condición');
      return;
    }
    setPaso(3);
  };

  const manejarAtras = () => {
    if (paso > 1) {
      setPaso(paso - 1);
    }
  };

  const manejarRegistroFinal = async () => {
    if (!validarPaso3()) return;

    setCargando(true);

    try {
      const datosPaciente = {
        nombre,
        apellido,
        email,
        password,
        fechaNacimiento,
        peso,
        altura,
        sexo,
      };

      // Registrar usuario
      const respuesta = await authService.register(datosPaciente);

      // Guardar enfermedades seleccionadas
      await authService.updateEnfermedades(enfermedadesSeleccionadas);

      // Inicializar tema al registrarse
      await themesService.initializeDefaultTheme();

      // Ir directo a Inicio
      navigation.reset({
        index: 0,
        routes: [{ name: 'Main', params: { screen: 'Inicio' } }],
      });

    } catch (error) {
      console.log('Error de registro:', error);
      const mensaje = error?.message || error?.errors?.email?.[0] || 'Error al registrar. Intenta nuevamente.';
      Alert.alert('Error', typeof mensaje === 'string' ? mensaje : JSON.stringify(mensaje));
    } finally {
      setCargando(false);
    }
  };

  // PASO 1: Email y Contraseña
  if (paso === 1) {
    return (
      <ImageBackground
        source={require('../../assets/images/background_2.png')}
        style={estilos.fondo}
        resizeMode="cover"
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView contentContainerStyle={estilos.scrollContenido}>

            <View style={estilos.card}>
              <View style={estilos.headerCentro}>
                <TouchableOpacity
                  style={estilos.areaFlecha}
                  onPress={() => navigation.goBack()}
                >
                  <MaterialCommunityIcons name="chevron-left" size={28} color="#2563EB" />
                </TouchableOpacity>
                <Text style={estilos.titulo}>Paso 1/3: Cuenta</Text>
                <View style={estilos.areaFlecha} />
              </View>

              <Text style={estilos.subtitulo}>Crea tu cuenta</Text>

              <View style={estilos.grupoEntrada}>
                <Text style={estilos.etiqueta}>Email</Text>
                <TextInput
                  style={estilos.entrada}
                  placeholder="tu@email.com"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  editable={!cargando}
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <View style={estilos.grupoEntrada}>
                <Text style={estilos.etiqueta}>Contraseña</Text>
                <View style={estilos.inputConIcono}>
                  <TextInput
                    style={estilos.entradaConIcono}
                    placeholder="Al menos 6 caracteres"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!mostrarPassword}
                    editable={!cargando}
                    placeholderTextColor="#9CA3AF"
                  />
                  <TouchableOpacity
                    style={estilos.botonIcono}
                    onPress={() => setMostrarPassword(!mostrarPassword)}
                  >
                    <Text style={estilos.iconoOjo}>
                      {mostrarPassword ? 'Ocultar' : 'Ver'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={estilos.grupoEntrada}>
                <Text style={estilos.etiqueta}>Confirmar Contraseña</Text>
                <View style={estilos.inputConIcono}>
                  <TextInput
                    style={estilos.entradaConIcono}
                    placeholder="Repite tu contraseña"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!mostrarConfirmPassword}
                    editable={!cargando}
                    placeholderTextColor="#9CA3AF"
                  />
                  <TouchableOpacity
                    style={estilos.botonIcono}
                    onPress={() => setMostrarConfirmPassword(!mostrarConfirmPassword)}
                  >
                    <Text style={estilos.iconoOjo}>
                      {mostrarConfirmPassword ? 'Ocultar' : 'Ver'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                style={[estilos.botonContinuar, cargando && estilos.botonDeshabilitado]}
                onPress={manejarContinuarPaso1}
                disabled={cargando}
                activeOpacity={0.85}
              >
                <Text style={estilos.textoBotonContinuar}>Continuar →</Text>
              </TouchableOpacity>

            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </ImageBackground>
    );
  }

  // PASO 2: Seleccionar enfermedades
  if (paso === 2) {
    return (
      <ImageBackground
        source={require('../../assets/images/background_1.png')}
        style={estilos.fondo}
        resizeMode="cover"
      >
        <ScrollView contentContainerStyle={estilos.scrollContenido}>
          <View style={estilos.card}>
            <View style={estilos.headerCentro}>
              <TouchableOpacity
                style={estilos.areaFlecha}
                onPress={manejarAtras}
                disabled={cargando}
              >
                <MaterialCommunityIcons name="chevron-left" size={28} color="#2563EB" />
              </TouchableOpacity>
              <Text style={estilos.titulo}>Paso 2/3: Condiciones</Text>
              <View style={estilos.areaFlecha} />
            </View>

            <Text style={estilos.subtitulo}>
              Selecciona qué monitorear (mín. 1)
            </Text>

            {cargandoEnfermedades ? (
              <ActivityIndicator color="#2563EB" size="large" style={{ marginVertical: 40 }} />
            ) : (
              <View style={estilos.listaEnfermedades}>
                {enfermedades.map((enf) => {
                  const estaSeleccionada = enfermedadesSeleccionadas.includes(enf.id);
                  return (
                    <TouchableOpacity
                      key={enf.id}
                      style={[
                        estilos.cardEnfermedad,
                        estaSeleccionada && estilos.cardEnfermedadActiva
                      ]}
                      onPress={() => toggleEnfermedad(enf.id)}
                      disabled={cargando}
                    >
                      <Text style={estilos.iconoEnfermedad}>{enf.icono}</Text>
                      <Text style={estilos.nombreEnfermedad}>{enf.nombre}</Text>
                      <View
                        style={[
                          estilos.checkbox,
                          estaSeleccionada && estilos.checkboxActivo
                        ]}
                      >
                        {estaSeleccionada && (
                          <Text style={estilos.checkmark}>✓</Text>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            <TouchableOpacity
              style={[
                estilos.botonContinuar,
                (cargando || enfermedadesSeleccionadas.length === 0) && estilos.botonDeshabilitado
              ]}
              onPress={manejarContinuarPaso2}
              disabled={cargando || enfermedadesSeleccionadas.length === 0}
              activeOpacity={0.85}
            >
              <Text style={estilos.textoBotonContinuar}>
                Continuar → ({enfermedadesSeleccionadas.length})
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </ImageBackground>
    );
  }

  // PASO 3: Datos personales
  return (
    <ImageBackground
      source={require('../../assets/images/background_2.png')}
      style={estilos.fondo}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={estilos.scrollContenido}>

        <View style={estilos.card}>
          <View style={estilos.headerCentro}>
            <TouchableOpacity
              style={estilos.areaFlecha}
              onPress={manejarAtras}
              disabled={cargando}
            >
              <MaterialCommunityIcons name="chevron-left" size={28} color="#2563EB" />
            </TouchableOpacity>
            <Text style={estilos.titulo}>Paso 3/3: Perfil</Text>
            <View style={estilos.areaFlecha} />
          </View>

          <Text style={estilos.subtitulo}>Completa tu información personal</Text>

          <View style={estilos.grupoEntrada}>
            <Text style={estilos.etiqueta}>Nombre</Text>
            <TextInput
              style={estilos.entrada}
              placeholder="Ingresa tu nombre"
              value={nombre}
              onChangeText={setNombre}
              editable={!cargando}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={estilos.grupoEntrada}>
            <Text style={estilos.etiqueta}>Apellido</Text>
            <TextInput
              style={estilos.entrada}
              placeholder="Tu apellido"
              value={apellido}
              onChangeText={setApellido}
              editable={!cargando}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={estilos.grupoEntrada}>
            <Text style={estilos.etiqueta}>Fecha de nacimiento</Text>
            <TextInput
              style={estilos.entrada}
              placeholder="DD/MM/AAAA"
              value={fechaNacimiento}
              onChangeText={setFechaNacimiento}
              editable={!cargando}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={estilos.filaEntrada}>
            <View style={[estilos.grupoEntrada, { flex: 1, marginRight: 8 }]}>
              <Text style={estilos.etiqueta}>Altura (cm)</Text>
              <TextInput
                style={estilos.entrada}
                placeholder="Ej: 170"
                value={altura}
                onChangeText={setAltura}
                keyboardType="numeric"
                editable={!cargando}
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={[estilos.grupoEntrada, { flex: 1, marginLeft: 8 }]}>
              <Text style={estilos.etiqueta}>Peso (kg)</Text>
              <TextInput
                style={estilos.entrada}
                placeholder="Ej: 70"
                value={peso}
                onChangeText={setPeso}
                keyboardType="numeric"
                editable={!cargando}
                placeholderTextColor="#9CA3AF"
              />
            </View>
          </View>

          <View style={estilos.grupoEntrada}>
            <Text style={estilos.etiqueta}>Sexo</Text>

            <View style={estilos.sexoContenedor}>
              <TouchableOpacity
                style={[
                  estilos.opcionSexo,
                  sexo === 'Hombre' && estilos.opcionActiva
                ]}
                onPress={() => setSexo('Hombre')}
                disabled={cargando}
              >
                <Text style={[
                  estilos.textoOpcion,
                  sexo === 'Hombre' && estilos.textoActivo
                ]}>
                  Hombre
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  estilos.opcionSexo,
                  sexo === 'Mujer' && estilos.opcionActiva
                ]}
                onPress={() => setSexo('Mujer')}
                disabled={cargando}
              >
                <Text style={[
                  estilos.textoOpcion,
                  sexo === 'Mujer' && estilos.textoActivo
                ]}>
                  Mujer
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[
              estilos.botonContinuar,
              cargando && estilos.botonDeshabilitado
            ]}
            onPress={manejarRegistroFinal}
            disabled={cargando}
            activeOpacity={0.85}
          >
            {cargando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={estilos.textoBotonContinuar}>Finalizar Registro</Text>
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
    height: '100%',
  },

  scrollContenido: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },

  card: {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 22,
    padding: 24,
    paddingVertical: 32,
    alignSelf: 'center',

    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },

  headerCentro: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },

  areaFlecha: {
    width: 40,
    alignItems: 'flex-start',
  },

  textoAtras: {
    fontSize: 28,
    color: '#0099ffff',
    fontWeight: '700',
  },

  titulo: {
    fontSize: 26,
    fontWeight: '700',
    color: '#0099ffff',
    textAlign: 'center',
    flex: 1,
  },


  subtitulo: {
    fontSize: 16,
    textAlign: 'center',
    color: '#6B7280',
    marginBottom: 25,
  },

  grupoEntrada: {
    marginBottom: 18,
  },
  filaEntrada: {
    flexDirection: 'row',
  },
  etiqueta: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
    color: '#2563EB',
  },
  entrada: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#F9FAFB',
    color: '#111827',
  },

  sexoContenedor: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  opcionSexo: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginHorizontal: 5,
    backgroundColor: '#F9FAFB',
  },
  opcionActiva: {
    borderColor: '#2563EB',
    backgroundColor: '#DBEAFE',
  },
  textoOpcion: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  textoActivo: {
    color: '#1D4ED8',
  },

  listaEnfermedades: {
    marginBottom: 20,
  },

  cardEnfermedad: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    marginBottom: 12,
    alignItems: 'center',
  },

  cardEnfermedadActiva: {
    backgroundColor: '#EFF6FF',
    borderColor: '#2563EB',
  },

  iconoEnfermedad: {
    fontSize: 32,
    marginRight: 12,
  },

  nombreEnfermedad: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },

  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },

  checkboxActivo: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },

  checkmark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  botonContinuar: {
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingVertical: 14,
    marginTop: 10,
  },
  botonDeshabilitado: {
    opacity: 0.7,
  },
  textoBotonContinuar: {
    color: '#FFFFFF',
    fontSize: 18,
    textAlign: 'center',
    fontWeight: '700',
  },

  inputConIcono: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    paddingRight: 10,
  },

  entradaConIcono: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#111827',
  },

  botonIcono: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  iconoOjo: {
    fontSize: 20,
  },
});
