import React, { useState } from 'react';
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
import authService from '../services/authService';
import { themesService } from '../services/themesService';

export default function PantallaLogin({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [errores, setErrores] = useState({});

  const validar = () => {
    const nuevosErrores = {};

    if (!email.trim()) {
      nuevosErrores.email = 'El email es requerido';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nuevosErrores.email = 'Email inválido';
    }

    if (!password.trim()) {
      nuevosErrores.password = 'La contraseña es requerida';
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const manejarLogin = async () => {
    if (!validar()) {
      return;
    }

    setCargando(true);

    try {
      const respuesta = await authService.login(email, password);

      // Inicializar tema al login
      await themesService.initializeDefaultTheme();

      console.log('=== INICIO DE SESIÓN EXITOSO ===');
      console.log(`Token generado: ${respuesta.token}`);
      console.log(`Usuario: ${respuesta.user?.nombre} ${respuesta.user?.apellido}`);
      console.log('================================');

      // Navegar a pantalla principal después del login
      navigation.replace('Main', { screen: 'Inicio' });
      
      // Mostrar alert después de navegar
      setTimeout(() => {
        Alert.alert('Éxito', `Bienvenido, ${respuesta.user?.nombre}!`);
      }, 300);
    } catch (error) {
      setCargando(false);
      console.error('Error de login:', error);
      const mensajeError = error.message || 'Email o contraseña incorrectos';
      Alert.alert('Error', mensajeError);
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
            <Text style={estilos.tituloCard}>Iniciar Sesión</Text>
            <Text style={estilos.subtituloCard}>Accede a tu cuenta</Text>
          </View>

          {/* Email */}
          <View style={estilos.grupoEntrada}>
            <Text style={estilos.etiqueta}>Email</Text>
            <TextInput
              style={[estilos.entrada, errores.email && estilos.entradaError]}
              placeholder="correo@ejemplo.com"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errores.email) setErrores({ ...errores, email: '' });
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor="#9CA3AF"
            />
            {errores.email && <Text style={estilos.textoError}>{errores.email}</Text>}
          </View>

          {/* Contraseña */}
          <View style={estilos.grupoEntrada}>
            <Text style={estilos.etiqueta}>Contraseña</Text>
            <View style={estilos.contenedorPassword}>
              <TextInput
                style={[estilos.entradaPassword, errores.password && estilos.entradaError]}
                placeholder="Tu contraseña"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errores.password) setErrores({ ...errores, password: '' });
                }}
                secureTextEntry={!mostrarPassword}
                placeholderTextColor="#9CA3AF"
              />
              <TouchableOpacity
                onPress={() => setMostrarPassword(!mostrarPassword)}
                style={estilos.botonOjo}
              >
                <Text style={estilos.textoOjo}>{mostrarPassword ? 'Ocultar' : 'Ver'}</Text>
              </TouchableOpacity>
            </View>
            {errores.password && <Text style={estilos.textoError}>{errores.password}</Text>}
          </View>

          {/* Botón Login */}
          <TouchableOpacity
            style={[estilos.botonLogin, cargando && estilos.botonDeshabilitado]}
            onPress={manejarLogin}
            disabled={cargando}
            activeOpacity={0.85}
          >
            {cargando ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Text style={estilos.textoBoton}>Iniciar Sesión</Text>
            )}
          </TouchableOpacity>

          {/* Link a Registro */}
          <View style={estilos.pieCard}>
            <Text style={estilos.textoNormal}>¿No tienes cuenta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('RegistroInicial')}>
              <Text style={estilos.enlace}>Regístrate</Text>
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
  contenedorPassword: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  entradaPassword: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1F2937',
  },
  botonOjo: {
    paddingHorizontal: 12,
  },
  textoOjo: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  textoError: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 6,
  },
  botonLogin: {
    backgroundColor: '#0066CC',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  botonDeshabilitado: {
    opacity: 0.6,
  },
  textoBoton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  pieCard: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  textoNormal: {
    fontSize: 14,
    color: '#6B7280',
  },
  enlace: {
    fontSize: 14,
    color: '#0066CC',
    fontWeight: '600',
  },
});
