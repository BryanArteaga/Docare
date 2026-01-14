import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ImageBackground,
  Image
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ENFERMEDADES } from '../data/enfermedades';

export default function PantallaInicio({ navigation }) {
  const insets = useSafeAreaInsets();
  const [datosPaciente, setDatosPaciente] = useState(null);
  const [enfermedadActual, setEnfermedadActual] = useState(null);
  const [historialRegistros, setHistorialRegistros] = useState([]);
  const [fotoPerfil, setFotoPerfil] = useState(null);


  useEffect(() => {
    cargarDatos();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      cargarDatos();
    });
    return unsubscribe;
  }, [navigation]);


  const [registroSeleccionado, setRegistroSeleccionado] = useState(null);


  const cargarDatos = async () => {
    try {
      const paciente = await AsyncStorage.getItem('datosPaciente');
      const enfermedad = await AsyncStorage.getItem('enfermedadSeleccionada');
      
      let usuario = null;
      if (paciente) {
        usuario = JSON.parse(paciente);
        setDatosPaciente(usuario);
      }
      
      // Cargar foto específica del usuario
      if (usuario?.id) {
        const foto = await AsyncStorage.getItem(`fotoPerfil_${usuario.id}`);
        if (foto) setFotoPerfil(foto);
        else setFotoPerfil(null);
        
        // Cargar historial específico del usuario
        const claveHistorial = `historialRegistros_${usuario.id}`;
        const historial = await AsyncStorage.getItem(claveHistorial);
        if (historial) setHistorialRegistros(JSON.parse(historial));
      }
      
      if (enfermedad) setEnfermedadActual(ENFERMEDADES[enfermedad.toUpperCase()]);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    }
  };

  if (!datosPaciente) {
    return (
      <View style={estilos.cargando}>
        <Text style={{ color: '#FFF' }}>Cargando...</Text>
      </View>
    );
  }

  // Si no hay enfermedad seleccionada, mostrar pantalla de selección
  if (!enfermedadActual) {
    return (
      <ImageBackground
        source={require('../../assets/images/background_2.png')}
        style={estilos.fondo}
        resizeMode="cover"
      >
        <View style={estilos.contenedorSeleccion}>
          <Text style={estilos.textoSeleccion}>Bienvenido, {datosPaciente.nombre}</Text>
          <Text style={estilos.subtextoSeleccion}>Selecciona tu condición para continuar</Text>
          <TouchableOpacity 
            style={estilos.botonSeleccionar}
            onPress={() => navigation.navigate('SeleccionEnfermedad')}
          >
            <Text style={estilos.textoBotonSeleccionar}>Seleccionar Condición</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    );
  }

  return (
    <ImageBackground
      source={require('../../assets/images/background_2.png')}
      style={estilos.fondo}
      resizeMode="cover"
    >
      <ScrollView
        contentContainerStyle={[
          estilos.scrollContenido,
          { paddingTop: insets.top + 10 }
        ]}
      >


        <View style={[estilos.cardBienvenida, { borderLeftColor: enfermedadActual.color }]}>
          <View style={estilos.encabezadoBienvenida}>
            <View style={estilos.saludoSection}>
              <Text style={estilos.textoBienvenida}>
                ¡Bienvenido, {datosPaciente.nombre}!
              </Text>
              <Text style={estilos.subtextoEmpowerment}>
                Cuidando tu {enfermedadActual.nombre.toLowerCase()}
              </Text>
            </View>

            <TouchableOpacity
              style={estilos.botonPerfil}
              onPress={() => navigation.navigate('Perfil')}
            >
              <Image
                source={
                  fotoPerfil
                    ? { uri: fotoPerfil }
                    : require('../../assets/images/profile-placeholder.png')
                }
                style={estilos.fotoPerfil}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            style={[estilos.botonCambiarEnfermedadMejorado, { backgroundColor: enfermedadActual.color }]}
            onPress={() => navigation.navigate('SeleccionEnfermedad')}
          >
            <Text style={estilos.iconoCambiar}>{enfermedadActual.icono}</Text>
            <View style={estilos.textoBotonCambiar}>
              <Text style={estilos.textoPrincipalBoton}>Cambiar Condición</Text>
              <Text style={estilos.textoSecundarioBoton}>Ver otras enfermedades</Text>
            </View>
            <Text style={estilos.flechaCambiar}>›</Text>
          </TouchableOpacity>
        </View>

        <View style={estilos.barraSuperior}>
          <View style={estilos.seccionIzquierda}>
            <Text style={estilos.textoBarra}>
              Hola, {datosPaciente.nombre}
            </Text>
            <TouchableOpacity 
              style={[estilos.botonCambiarEnfermedad, { borderColor: enfermedadActual.color }]}
              onPress={() => navigation.navigate('SeleccionEnfermedad')}
            >
              <Text style={[estilos.textoBotoncito, { color: enfermedadActual.color }]}>
                {enfermedadActual.icono} Cambiar
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={estilos.botonPerfil}
            onPress={() => navigation.navigate('Perfil')}
          >
            <Image
              source={
                fotoPerfil
                  ? { uri: fotoPerfil }
                  : require('../../assets/images/profile-placeholder.png')
              }
              style={estilos.fotoPerfil}
            />
          </TouchableOpacity>

        </View>

        <View style={[estilos.cardEnfermedad, { borderColor: enfermedadActual.color }]}>
          <Image
            source={enfermedadActual.iconoImagen}
            style={estilos.iconoEnfermedad}
          />


          <Text style={[estilos.tituloEnfermedad, { color: enfermedadActual.colorOscuro }]}>
            {enfermedadActual.nombre}
          </Text>

          <Text style={estilos.descripcionEnfermedad}>
            {enfermedadActual.descripcion}
          </Text>
        </View>

        <View style={estilos.card}>
          <Text style={estilos.cardTitulo}>Acciones Rápidas</Text>

          <View style={estilos.filaBotones}>
            <TouchableOpacity
              style={estilos.botonAccion}
              onPress={() => navigation.navigate('RegistroSalud')}
            >
              <Text style={estilos.botonTexto}>Registro Salud</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={estilos.botonAccion}
              onPress={() => navigation.navigate('Ejercicios')}
            >
              <Text style={estilos.botonTexto}>Ejercicios</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={estilos.card}>
          <Text style={estilos.cardTitulo}>Últimos Registros</Text>

          {historialRegistros.length > 0 ? (
            historialRegistros.slice(-5).reverse().map((registro, index) => {
              const valorPrincipal = registro.valores
                ? Object.values(registro.valores)[0]
                : 'N/A';

              return (
                <TouchableOpacity
                  key={index}
                  style={estilos.itemRegistro}
                  onPress={() => setRegistroSeleccionado(registro)}
                >
                  <View style={estilos.columnaTexto}>
                    <Text style={estilos.fecha}>
                      {new Date(registro.fecha).toLocaleDateString('es-ES')}
                    </Text>

                    <View style={{ marginTop: 6 }}>
                      {Object.entries(registro.valores).map(([clave, valor], i) => (
                        <Text key={i} style={estilos.textoSecundario}>
                          {clave}: {valor || 'N/A'}
                        </Text>
                      ))}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          ) : (
            <Text style={estilos.sinRegistros}>
              No hay registros aún. ¡Crea tu primer registro!
            </Text>
          )}
        </View>
        {registroSeleccionado && (
          <View style={estilos.modalFondo}>
            <View style={estilos.modalAnimado}>
              <View style={[
                estilos.modalContenido,
                { borderTopColor: enfermedadActual.color }
              ]}>

                {/* Header del modal */}
                <Text style={[estilos.modalTitulo, { color: enfermedadActual.color }]}>
                  Detalles del Registro
                </Text>

                <Text style={estilos.modalFecha}>
                  {new Date(registroSeleccionado.fecha).toLocaleString('es-ES')}
                </Text>

                <View style={estilos.modalDivider} />

                {/* Valores */}
                <View style={{ marginTop: 5 }}>
                  {Object.entries(registroSeleccionado.valores).map(([clave, valor], i) => (
                    <View key={i} style={estilos.modalItem}>
                      <Text style={estilos.modalClave}>{clave}</Text>
                      <Text style={[estilos.modalValor, { color: enfermedadActual.colorOscuro }]}>
                        {valor}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* Botón cerrar */}
                <TouchableOpacity
                  style={[estilos.modalBoton, { backgroundColor: enfermedadActual.color }]}
                  onPress={() => setRegistroSeleccionado(null)}
                  activeOpacity={0.8}
                >
                  <Text style={estilos.modalBotonTexto}>Cerrar</Text>
                </TouchableOpacity>

              </View>
            </View>
          </View>
        )}


      </ScrollView>
    </ImageBackground>
  );
}

const estilos = StyleSheet.create({
  fondo: {
    flex: 1,
  },
  cargando: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContenido: {
    padding: 0,
    paddingBottom: 50,
  },

  // Nueva tarjeta de bienvenida mejorada
  cardBienvenida: {
    marginHorizontal: 16,
    marginVertical: 16,
    paddingVertical: 20,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderLeftWidth: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },

  encabezadoBienvenida: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },

  saludoSection: {
    flex: 1,
    marginRight: 12,
  },

  textoBienvenida: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },

  subtextoEmpowerment: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },

  botonCambiarEnfermedadMejorado: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#0066CC',
    marginTop: 4,
  },

  iconoCambiar: {
    fontSize: 24,
    marginRight: 12,
  },

  textoBotonCambiar: {
    flex: 1,
  },

  textoPrincipalBoton: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  textoSecundarioBoton: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },

  flechaCambiar: {
    fontSize: 20,
    color: '#FFFFFF',
    marginLeft: 8,
  },

  // Estilos antiguos mantenidos para compatibilidad (ocultos)
  barraSuperior: {
    backgroundColor: 'white',
    borderRadius: 50,
    paddingVertical: 10,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 5,
    display: 'none',
  },

  seccionIzquierda: {
    flex: 1,
  },

  textoBarra: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },

  botonCambiarEnfermedad: {
    borderWidth: 2,
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
  },

  textoBotoncito: {
    fontSize: 12,
    fontWeight: '600',
  },

  botonPerfil: {
    padding: 0,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fotoPerfil: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },

  cardEnfermedad: {
    marginTop: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    paddingVertical: 30,
    alignItems: 'center',
    borderWidth: 2,
    elevation: 6,
  },
  iconoEnfermedad: {
    width: 70,
    height: 70,
    marginBottom: 12,
    resizeMode: 'contain',
  },

  tituloEnfermedad: {
    fontSize: 24,
    fontWeight: '800',
  },
  descripcionEnfermedad: {
    marginTop: 6,
    fontSize: 15,
    textAlign: 'center',
    color: '#6B7280',
    paddingHorizontal: 10,
  },

  card: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    marginTop: 22,
    elevation: 5,
  },
  cardTitulo: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 16,
    color: '#1F2937',
  },

  filaBotones: {
    flexDirection: 'row',
    gap: 12,
  },
  botonAccion: {
    flex: 1,
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  botonTexto: {
    color: 'white',
    fontSize: 17,
    fontWeight: '700',
  },

  itemRegistro: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    marginBottom: 14,

    borderWidth: 1,
    borderColor: '#E5E7EB',

    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },

  columnaTexto: {
    flexDirection: 'column',
  },
  fecha: {
    fontSize: 15,
    color: '#0099ffff',
    fontWeight: '700',
    marginBottom: 4,
  },
  valorPrincipal: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  sinRegistros: {
    textAlign: 'center',
    color: '#6B7280',
    fontSize: 14,
  },
  modalFondo: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 10,
  },

  modalAnimado: {
    width: '100%',
    transform: [{ translateY: -12 }],
    opacity: 1,
  },

  modalContenido: {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 22,
    padding: 22,
    borderTopWidth: 4,
    elevation: 16,

    shadowColor: '#000',
    shadowOpacity: 0.20,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },

  modalTitulo: {
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 4,
  },

  modalFecha: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 14,
  },

  modalDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 10,
    opacity: 0.7,
  },

  modalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },

  modalClave: {
    fontSize: 15,
    fontWeight: '600',
    color: '#4B5563',
  },

  modalValor: {
    fontSize: 15,
    fontWeight: '800',
  },

  modalBoton: {
    marginTop: 22,
    paddingVertical: 14,
    borderRadius: 12,
    elevation: 4,

    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
  },

  modalBotonTexto: {
    textAlign: 'center',
    color: 'white',
    fontSize: 17,
    fontWeight: '800',
  },

  contenedorSeleccion: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },

  textoSeleccion: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
    textAlign: 'center',
  },

  subtextoSeleccion: {
    fontSize: 16,
    color: '#D1D5DB',
    marginBottom: 32,
    textAlign: 'center',
  },

  botonSeleccionar: {
    backgroundColor: '#0066CC',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },

  textoBotonSeleccionar: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});