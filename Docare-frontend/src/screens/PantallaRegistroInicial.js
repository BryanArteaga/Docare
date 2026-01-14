import React, { useState } from 'react';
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
} from 'react-native';
import authService from '../services/authService';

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

  const validarEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const manejarRegistro = async () => {
    // Validaciones
    if (!nombre || !apellido || !email || !password || !fechaNacimiento || !peso || !altura || !sexo) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    if (!validarEmail(email)) {
      Alert.alert('Error', 'Email inválido');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (isNaN(peso) || isNaN(altura)) {
      Alert.alert('Error', 'Peso y altura deben ser numéricos');
      return;
    }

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

      // Llamar al servicio de registro
      const respuesta = await authService.register(datosPaciente);
      
      Alert.alert('Éxito', 'Usuario registrado correctamente');
      navigation.replace('SeleccionEnfermedad');

    } catch (error) {
      console.log('Error de registro:', error);
      const mensaje = error?.message || error?.errors?.email?.[0] || 'Error al registrar. Intenta nuevamente.';
      Alert.alert('Error', typeof mensaje === 'string' ? mensaje : JSON.stringify(mensaje));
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
      <ScrollView contentContainerStyle={estilos.scrollContenido}>

        <View style={estilos.card}>
          <View style={estilos.headerCentro}>
            <TouchableOpacity
              style={estilos.areaFlecha}
              onPress={() => navigation.goBack()}
            >
              <Text style={estilos.textoAtras}>←</Text>
            </TouchableOpacity>
            <Text style={estilos.titulo}>Registro Inicial</Text>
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
            <TextInput
              style={estilos.entrada}
              placeholder="Al menos 6 caracteres"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={true}
              editable={!cargando}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={estilos.grupoEntrada}>
            <Text style={estilos.etiqueta}>Confirmar Contraseña</Text>
            <TextInput
              style={estilos.entrada}
              placeholder="Repite tu contraseña"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={true}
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
            style={[estilos.botonContinuar, cargando && estilos.botonDeshabilitado]}
            onPress={manejarRegistro}
            disabled={cargando}
            activeOpacity={0.85}
          >
            {cargando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={estilos.textoBotonContinuar}>Registrarse</Text>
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
});
