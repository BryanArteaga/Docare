import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  Image,
} from 'react-native';

export default function PantallaWelcome({ navigation }) {
  return (
    <ImageBackground
      source={require('../../assets/images/background_2.png')}
      style={estilos.fondo}
      resizeMode="cover"
    >
      <View style={estilos.overlay}>
        <View style={estilos.card}>
          <Text style={estilos.titulo}>Bienvenido</Text>

          <Text style={estilos.subtitulo}>Tu salud es importante.</Text>

          <Image
            source={require('../../assets/images/corazon.png')}
            style={estilos.logo}
            resizeMode="contain"
          />

          <Text style={estilos.subtitulo}>
            Te acompañaremos en el control de tus condiciones crónicas.
          </Text>

          <Image
            source={require('../../assets/images/persona.png')}
            style={estilos.logo2}
            resizeMode="contain"
          />
        </View>

        <View style={estilos.botonesContenedor}>
          <TouchableOpacity
            style={estilos.botonPrimario}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('RegistroInicial')}
          >
            <Text style={estilos.textoBoton}>Registrarse</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={estilos.botonSecundario}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={estilos.textoBotonSecundario}>Iniciar Sesión</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}

const estilos = StyleSheet.create({
  fondo: {
    flex: 1,
    width: '100%',
    height: '100%',
  },

  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.93)',
    borderRadius: 40,
    padding: 25,
    width: '85%',
    maxWidth: 480,
    alignItems: 'center',
    marginBottom: 50,

    shadowColor: '#000000ff',
    shadowOpacity: 1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },

  titulo: {
    fontSize: 34,
    fontWeight: '700',
    color: '#0099ffff',
    textAlign: 'center',
    marginBottom: 10,
  },

  subtitulo: {
    fontSize: 20,
    color: '#0099ffff',
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '500',
    marginVertical: 12,
  },

  logo: {
    width: 150,
    height: 150,
    marginVertical: 10,
  },

  logo2: {
    width: 120,
    height: 120,
    marginTop: 10,
  },

  botonesContenedor: {
    width: '100%',
    gap: 12,
    alignItems: 'center',
  },

  botonPrimario: {
    backgroundColor: '#0066CC',
    paddingVertical: 14,
    borderRadius: 12,
    width: '70%',
    alignItems: 'center',
  },

  botonSecundario: {
    borderWidth: 2,
    borderColor: '#0066CC',
    paddingVertical: 12,
    borderRadius: 12,
    width: '70%',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },

  textoBoton: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: '700',
  },

  textoBotonSecundario: {
    fontSize: 18,
    color: '#0066CC',
    fontWeight: '700',
  },
});
