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
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ENFERMEDADES } from '../data/enfermedades';
import healthDataService from '../services/healthDataService';

export default function PantallaRegistroSalud({ navigation }) {
  const insets = useSafeAreaInsets();
  const [enfermedadActual, setEnfermedadActual] = useState(null);
  const [valores, setValores] = useState({});
  const [selectAbierto, setSelectAbierto] = useState(null);
  const [consejos, setConsejos] = useState([]);
  const [cargandoConsejos, setCargandoConsejos] = useState(false);

  useEffect(() => {
    cargarEnfermedad();
  }, []);

  const cargarEnfermedad = async () => {
    try {
      const enfermedad = await AsyncStorage.getItem('enfermedadSeleccionada');

      if (enfermedad) {
        const enf = ENFERMEDADES[enfermedad.toUpperCase()];
        setEnfermedadActual(enf);

        const valoresInicial = {};
        enf.campos.forEach(c => (valoresInicial[c.id] = ''));
        setValores(valoresInicial);

        // Cargar consejos desde la API
        cargarConsejos(enfermedad);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const cargarConsejos = async (enfermedad) => {
    try {
      setCargandoConsejos(true);
      const consejosData = await healthDataService.getConsejos(enfermedad);
      setConsejos(consejosData);
    } catch (error) {
      console.error('Error al cargar consejos:', error);
      // Fallback a consejos locales si hay error
      const enf = ENFERMEDADES[enfermedad.toUpperCase()];
      if (enf) {
        setConsejos(enf.consejos.map(texto => ({ texto })));
      }
    } finally {
      setCargandoConsejos(false);
    }
  };

  const manejarGuardar = async () => {
    // Validar que todos los campos estén llenos
    const camposVacios = Object.entries(valores).filter(
      ([key, val]) => val === '' || val === null || val === undefined
    );

    if (camposVacios.length > 0) {
      Alert.alert(
        'Campos incompletos',
        'Debes completar todos los campos antes de guardar.'
      );
      return;
    }

    try {
      // Obtener el ID del usuario actual
      const pacienteData = await AsyncStorage.getItem('datosPaciente');
      const usuario = pacienteData ? JSON.parse(pacienteData) : null;
      
      if (!usuario?.id) {
        Alert.alert('Error', 'No se pudo identificar el usuario');
        return;
      }

      const registro = {
        fecha: new Date().toISOString(),
        valores,
      };

      // Guardar en base de datos
      try {
        await healthDataService.guardarRegistro(enfermedadActual.id, valores);
        console.log('Registro guardado en la base de datos');
      } catch (error) {
        console.log('Advertencia: No se pudo guardar en BD, pero se guardó localmente:', error);
      }

      // Guardar en AsyncStorage con clave específica del usuario
      const claveHistorial = `historialRegistros_${usuario.id}`;
      const historialExistente = await AsyncStorage.getItem(claveHistorial);
      const historial = historialExistente ? JSON.parse(historialExistente) : [];

      historial.push(registro);
      await AsyncStorage.setItem(claveHistorial, JSON.stringify(historial));

      Alert.alert('Éxito', 'Registro guardado correctamente');

      // limpiar campos
      setValores(prev => {
        const limpio = {};
        Object.keys(prev).forEach(k => (limpio[k] = ''));
        return limpio;
      });
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el registro');
    }
  };


  if (!enfermedadActual) {
    return (
      <View style={estilos.cargando}>
        <Text style={{ color: '#FFF' }}>Cargando...</Text>
      </View>
    );
  }

  return (
    <ImageBackground
      source={require('../../assets/images/background_2.png')}
      style={estilos.fondo}
      resizeMode="cover"
    >
      <ScrollView
        contentContainerStyle={[estilos.scrollContenido, { paddingTop: insets.top + 10 }]}
      >

        {/* ======== CARD PRINCIPAL ======== */}
        <View style={[estilos.card, { borderColor: enfermedadActual.color }]}>

          {/* Header centrado */}
          <View style={estilos.headerCentro}>
            <TouchableOpacity style={estilos.areaFlecha} onPress={() => navigation.goBack()}>
              <Text style={[estilos.textoAtras, { color: enfermedadActual.color }]}>←</Text>
            </TouchableOpacity>

            <Text style={[estilos.titulo, { color: enfermedadActual.color }]}>
              Registrar {enfermedadActual.nombre}
            </Text>

            <View style={estilos.areaFlecha} />
          </View>

          <Text style={estilos.subtitulo}>
            Completa tus datos de salud del día
          </Text>

          {/* FORMULARIO DINÁMICO */}
          {enfermedadActual.campos.map(campo => (
            <View key={campo.id} style={estilos.grupoEntrada}>
              <Text style={[estilos.etiqueta, { color: enfermedadActual.color }]}>
                {campo.etiqueta}
              </Text>

              {/* === SELECT DE ÁNIMO === */}
              {campo.tipo === 'select' ? (
                <View>
                  <TouchableOpacity
                    style={estilos.selectBox}
                    onPress={() =>
                      setSelectAbierto(selectAbierto === campo.id ? null : campo.id)
                    }
                  >
                    <Text style={estilos.selectTexto}>
                      {valores[campo.id] || 'Seleccionar...'}
                    </Text>
                    <Text style={estilos.selectFlecha}>▼</Text>
                  </TouchableOpacity>

                  {selectAbierto === campo.id && (
                    <View style={estilos.opcionesBox}>
                      {campo.opciones.map((op, i) => (
                        <TouchableOpacity
                          key={i}
                          style={estilos.opcionItem}
                          onPress={() => {
                            setValores(prev => ({ ...prev, [campo.id]: op }));
                            setSelectAbierto(null);
                          }}
                        >
                          <Text style={estilos.opcionTexto}>{op}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              ) : (
                /* === INPUT NUMÉRICO === */
                <View style={estilos.inputFila}>
                  <TextInput
                    style={estilos.entrada}
                    placeholder="0"
                    value={valores[campo.id]}
                    onChangeText={(v) =>
                      setValores(prev => ({ ...prev, [campo.id]: v }))
                    }
                    keyboardType="numeric"
                    placeholderTextColor="#9CA3AF"
                  />
                  <Text style={estilos.unidad}>{campo.unidad}</Text>
                </View>
              )}
            </View>
          ))}

          {/* BOTÓN GUARDAR */}
          <TouchableOpacity
            style={[estilos.botonGuardar, { backgroundColor: enfermedadActual.color }]}
            onPress={manejarGuardar}
            activeOpacity={0.85}
          >
            <Text style={estilos.textoBotonGuardar}>Guardar Registro</Text>
          </TouchableOpacity>
        </View>

        {/* ======== CARD DE CONSEJOS ======== */}
        <View style={[estilos.cardConsejos, { backgroundColor: enfermedadActual.colorClaro }]}>
          <Text style={[estilos.tituloConsejos, { color: enfermedadActual.colorOscuro }]}>
            Consejos para ti
          </Text>

          {cargandoConsejos ? (
            <ActivityIndicator size="small" color={enfermedadActual.color} />
          ) : consejos.length > 0 ? (
            consejos.map((c, i) => (
              <Text key={i} style={estilos.itemConsejo}>
                {c.icono ? `${c.icono} ` : '• '}{c.texto}
              </Text>
            ))
          ) : (
            <Text style={estilos.itemConsejo}>No hay consejos disponibles</Text>
          )}
        </View>

      </ScrollView>
    </ImageBackground>
  );
}

/* ================= ESTILOS ================== */

const estilos = StyleSheet.create({
  fondo: { flex: 1 },
  cargando: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContenido: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 40,
  },

  card: {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 22,
    padding: 25,
    paddingVertical: 32,
    borderWidth: 2,
    marginBottom: 24,
    elevation: 6,
  },

  headerCentro: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  areaFlecha: { width: 40 },
  textoAtras: { fontSize: 28, fontWeight: '700' },
  titulo: { fontSize: 23, fontWeight: '700' },
  subtitulo: {
    fontSize: 15,
    textAlign: 'center',
    color: '#6B7280',
    marginBottom: 25,
  },

  grupoEntrada: { marginBottom: 18 },
  etiqueta: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },

  inputFila: { flexDirection: 'row', alignItems: 'center' },
  entrada: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#F9FAFB',
    color: '#111827',
  },
  unidad: {
    marginLeft: 10,
    fontSize: 15,
    fontWeight: '600',
    color: '#4B5563',
  },

  /* === SELECT ESTADO DE ÁNIMO === */
  selectBox: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  selectTexto: {
    color: '#111827',
    fontSize: 16,
  },
  selectFlecha: {
    color: '#6B7280',
    fontSize: 16,
  },
  opcionesBox: {
    marginTop: 6,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    overflow: 'hidden',
  },
  opcionItem: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  opcionTexto: {
    fontSize: 15,
    color: '#111827',
  },

  botonGuardar: {
    borderRadius: 12,
    paddingVertical: 15,
    marginTop: 15,
  },
  textoBotonGuardar: {
    color: '#FFFFFF',
    fontSize: 17,
    textAlign: 'center',
    fontWeight: '700',
  },

  cardConsejos: {
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
  },
  tituloConsejos: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 12,
  },
  itemConsejo: {
    fontSize: 14,
    color: '#4B5563',
    marginBottom: 6,
  },
});
