import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ImageBackground,
  Image,
  Pressable,
  StatusBar
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { diseaseService } from '../services/diseaseService';
import { ENFERMEDADES } from '../data/enfermedades_nueva';
import { obtenerColorEnfermedad } from '../data/coloresEnfermedades';
import { useTheme } from '../context/ThemeContext';

export default function PantallaInicio({ navigation }) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const [datosPaciente, setDatosPaciente] = useState(null);
  const [enfermedadActual, setEnfermedadActual] = useState(null);
  const [enfermedadesUsuario, setEnfermedadesUsuario] = useState([]);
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
  const [estadoRegistroSeleccionado, setEstadoRegistroSeleccionado] = useState(null);


  const cargarDatos = async () => {
    try {
      const paciente = await AsyncStorage.getItem('datosPaciente');
      const enfsJson = await AsyncStorage.getItem('enfermedadesSeleccionadas');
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
      
      // Cargar enfermedades seleccionadas del usuario
      let enfsUsuario = [];
      if (enfsJson) {
        try {
          enfsUsuario = JSON.parse(enfsJson);
          setEnfermedadesUsuario(enfsUsuario);
        } catch (e) {
          console.warn('Error parseando enfermedades:', e);
        }
      }
      
      // Cargar enfermedad actual (primera o la especificada)
      const enfActual = enfermedad || (enfsUsuario.length > 0 ? enfsUsuario[0] : null);
      if (enfActual) {
        try {
          const enfData = await diseaseService.getDiseaseBySlug(enfActual);
          const enfFormateada = await diseaseService.convertDiseaseToEnfermedadFormat(enfData);
          setEnfermedadActual(enfFormateada);
        } catch (error) {
          console.warn('No se pudo cargar enfermedad de BD:', error);
        }
      }
    } catch (error) {
      console.error('Error al cargar datos:', error);
    }
  };

  // Función para obtener la etiqueta y unidad de un campo
  const obtenerDatosCampo = (fieldId) => {
    if (!enfermedadActual) return { etiqueta: fieldId, unidad: '' };
    
    // Buscar en campos principales
    const campo = enfermedadActual.campos?.find(c => c.id === fieldId);
    if (campo) {
      return { etiqueta: campo.etiqueta, unidad: campo.unidad || '' };
    }

    // Buscar en campos internos (como presión sistólica/diastólica)
    for (const campoPrincipal of (enfermedadActual.campos || [])) {
      if (campoPrincipal.campos_internos) {
        const subCampo = campoPrincipal.campos_internos.find(c => c.id === fieldId);
        if (subCampo) {
          return { etiqueta: subCampo.etiqueta, unidad: subCampo.unidad || '' };
        }
      }
    }

    // Fallback: buscar en enfermedades_nueva.js local
    const enfLocal = ENFERMEDADES[enfermedadActual.id?.toUpperCase()];
    if (enfLocal && enfLocal.campos) {
      const campoLocal = enfLocal.campos.find(c => c.id === fieldId);
      if (campoLocal) {
        return { etiqueta: campoLocal.etiqueta, unidad: campoLocal.unidad || '' };
      }
    }

    return { etiqueta: fieldId, unidad: '' };
  };

  // Función para evaluar el estado de salud de un registro
  const evaluarEstadoRegistro = (registro, enfermedadRegistro = null) => {
    // Si no se especifica enfermedad, usar la actual
    const enfermedad = enfermedadRegistro || enfermedadActual;
    
    if (!enfermedad || !enfermedad.umbrales) {
      return { estado: 'bien', color: '#10B981', mensaje: 'Estado Normal', detalles: [] };
    }

    const valores = registro.valores;
    let puntuacion = 0;
    let detalles = [];

    // COLESTEROL
    if (enfermedad.id === 'colesterol') {
      const colesterol = parseFloat(valores.colesterolTotal) || 0;
      const ldl = parseFloat(valores.ldl) || 0;
      const hdl = parseFloat(valores.hdl) || 0;
      
      // Colesterol total
      let estadoColesterol = '';
      if (colesterol <= 200) {
        puntuacion = 0;
        estadoColesterol = 'Normal';
      } else if (colesterol <= 240) {
        puntuacion = 1;
        estadoColesterol = 'Elevado';
      } else {
        puntuacion = 2;
        estadoColesterol = 'Muy elevado';
      }
      detalles.push({ nombre: 'Colesterol Total', valor: colesterol, unidad: 'mg/dL', estado: estadoColesterol });
      
      if (ldl > 0) {
        let estadoLDL = '';
        if (ldl > 160) {
          puntuacion = Math.max(puntuacion, 2);
          estadoLDL = 'Muy elevado';
        } else if (ldl > 130) {
          puntuacion = Math.max(puntuacion, 1);
          estadoLDL = 'Elevado';
        } else {
          estadoLDL = 'Normal';
        }
        detalles.push({ nombre: 'LDL (colesterol "malo")', valor: ldl, unidad: 'mg/dL', estado: estadoLDL });
      }
      
      if (hdl > 0) {
        let estadoHDL = '';
        if (hdl < 40) {
          puntuacion = Math.max(puntuacion, 1);
          estadoHDL = 'Bajo (malo)';
        } else if (hdl >= 60) {
          estadoHDL = 'Óptimo (bueno)';
        } else {
          estadoHDL = 'Normal';
        }
        detalles.push({ nombre: 'HDL (colesterol "bueno")', valor: hdl, unidad: 'mg/dL', estado: estadoHDL });
      }
    }
    
    // HIPERTENSIÓN
    else if (enfermedad.id === 'hipertension') {
      const sistolica = parseFloat(valores.presionSistolica) || 0;
      const diastolica = parseFloat(valores.presionDiastolica) || 0;
      const pulso = parseFloat(valores.pulso) || 0;
      
      let estadoSistolica = '';
      if (sistolica <= 120) {
        puntuacion = 0;
        estadoSistolica = 'Normal';
      } else if (sistolica <= 139) {
        puntuacion = 1;
        estadoSistolica = 'Elevada';
      } else {
        puntuacion = 2;
        estadoSistolica = 'Alta';
      }
      detalles.push({ nombre: 'Presión Sistólica', valor: sistolica, unidad: 'mmHg', estado: estadoSistolica });
      
      if (diastolica > 0) {
        let estadoDiastolica = '';
        if (diastolica <= 80) {
          estadoDiastolica = 'Normal';
        } else if (diastolica <= 90) {
          puntuacion = Math.max(puntuacion, 1);
          estadoDiastolica = 'Elevada';
        } else {
          puntuacion = Math.max(puntuacion, 2);
          estadoDiastolica = 'Alta';
        }
        detalles.push({ nombre: 'Presión Diastólica', valor: diastolica, unidad: 'mmHg', estado: estadoDiastolica });
      }
      
      if (pulso > 0) {
        let estadoPulso = '';
        if (pulso < 60 || pulso > 100) {
          puntuacion = Math.max(puntuacion, 1);
          estadoPulso = pulso < 60 ? 'Bajo' : 'Elevado';
        } else {
          estadoPulso = 'Normal';
        }
        detalles.push({ nombre: 'Pulso', valor: pulso, unidad: 'lpm', estado: estadoPulso });
      }
    }
    
    // DIABETES
    else if (enfermedad.id === 'diabetes') {
      const glucosa = parseFloat(valores.glucosa) || 0;
      const pulso = parseFloat(valores.pulso) || 0;
      
      let estadoGlucosa = '';
      if (glucosa <= 100) {
        puntuacion = 0;
        estadoGlucosa = 'Normal';
      } else if (glucosa <= 126) {
        puntuacion = 1;
        estadoGlucosa = 'Prediabetes';
      } else {
        puntuacion = 2;
        estadoGlucosa = 'Elevada (crítico)';
      }
      detalles.push({ nombre: 'Glucosa en Sangre', valor: glucosa, unidad: 'mg/dL', estado: estadoGlucosa });
      
      if (pulso > 0) {
        let estadoPulso = '';
        if (pulso > 100) {
          puntuacion = Math.max(puntuacion, 1);
          estadoPulso = 'Elevado';
        } else {
          estadoPulso = 'Normal';
        }
        detalles.push({ nombre: 'Pulso', valor: pulso, unidad: 'lpm', estado: estadoPulso });
      }
    }
    
    // SOBREPESO/OBESIDAD
    else if (enfermedad.id === 'sobrepeso') {
      const imc = parseFloat(valores.imc) || 0;
      const calorias = parseFloat(valores.calorias) || 0;
      const tiempoEjercicio = parseFloat(valores.tiempoEjercicio) || 0;
      
      let estadoIMC = '';
      if (imc <= 18.5) {
        estadoIMC = 'Bajo peso';
      } else if (imc <= 24.9) {
        puntuacion = 0;
        estadoIMC = 'Normal';
      } else if (imc <= 29.9) {
        puntuacion = 1;
        estadoIMC = 'Sobrepeso';
      } else {
        puntuacion = 2;
        estadoIMC = 'Obesidad';
      }
      detalles.push({ nombre: 'Índice de Masa Corporal', valor: imc.toFixed(2), unidad: 'kg/m²', estado: estadoIMC });
      
      let estadoEjercicio = '';
      if (tiempoEjercicio < 30) {
        puntuacion = Math.max(puntuacion, 1);
        estadoEjercicio = tiempoEjercicio === 0 ? 'Sin actividad' : 'Insuficiente (<30 min)';
      } else {
        estadoEjercicio = 'Adecuado (≥30 min)';
      }
      detalles.push({ nombre: 'Tiempo de Ejercicio', valor: tiempoEjercicio, unidad: 'min', estado: estadoEjercicio });
      
      let estadoCalorias = '';
      if (calorias > 2500) {
        puntuacion = Math.max(puntuacion, 1);
        estadoCalorias = 'Alto';
      } else if (calorias > 2000) {
        estadoCalorias = 'Moderado';
      } else {
        estadoCalorias = 'Normal';
      }
      detalles.push({ nombre: 'Calorías Consumidas', valor: calorias, unidad: 'kcal', estado: estadoCalorias });
    }

    let estado, color, mensaje;
    if (puntuacion === 0) {
      estado = 'bien';
      color = '#10B981';
      mensaje = 'Estado Normal ✓';
    } else if (puntuacion === 1) {
      estado = 'advertencia';
      color = '#F59E0B';
      mensaje = 'Requiere Cuidados ⚠';
    } else {
      estado = 'peligro';
      color = '#EF4444';
      mensaje = 'Estado Crítico ⚠⚠';
    }

    return { estado, color, mensaje, detalles };
  };

  if (!datosPaciente || !enfermedadActual) {
    return (
      <View style={estilos.cargando}>
        <Text style={{ color: '#FFF' }}>Cargando datos...</Text>
      </View>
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
      resizeMode="cover"
    >
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <ScrollView
        contentContainerStyle={[
          estilos.scrollContenido,
          { paddingTop: 45 }
        ]}
      >


        <View style={[estilos.cardBienvenida, { borderLeftColor: obtenerColorEnfermedad(enfermedadActual.id).color, backgroundColor: theme.primaryColor }]}>
          <View style={estilos.encabezadoBienvenida}>
            <View style={estilos.saludoSection}>
              <Text style={[estilos.textoBienvenida, { color: theme.textColor }]}>
                ¡Bienvenido, {datosPaciente.nombre}!
              </Text>
              <Text style={[estilos.subtextoEmpowerment, { color: theme.textColor + '99' }]}>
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

          {enfermedadesUsuario.length > 1 && (
            <TouchableOpacity 
              style={[estilos.botonCambiarEnfermedadMejorado, { backgroundColor: theme.accentColor }]}
              onPress={() => navigation.navigate('SeleccionEnfermedad', { 
                esAnadir: false, 
                enfermedadesActuales: enfermedadesUsuario 
              })}
            >
              {enfermedadActual?.iconoImagen && (
                <Image source={enfermedadActual.iconoImagen} style={estilos.iconoCambiar} />
              )}
              <View style={estilos.textoBotonCambiar}>
                <Text style={[estilos.textoPrincipalBoton, { 
                  color: '#FFFFFF' 
                }]}>Cambiar Condición</Text>
                <Text style={[estilos.textoSecundarioBoton, { 
                  color: 'rgba(255, 255, 255, 0.8)' 
                }]}>Ver otras enfermedades ({enfermedadesUsuario.length})</Text>
              </View>
              <Text style={[estilos.flechaCambiar, { 
                color: '#FFFFFF' 
              }]}>›</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={estilos.barraSuperior}>
          <View style={estilos.seccionIzquierda}>
            <Text style={estilos.textoBarra}>
              Hola, {datosPaciente?.nombre}
            </Text>
            {enfermedadesUsuario.length > 1 && (
              <TouchableOpacity 
                style={[estilos.botonCambiarEnfermedad, { borderColor: obtenerColorEnfermedad(enfermedadActual.id).color }]}
                onPress={() => navigation.navigate('SeleccionEnfermedad', { 
                  esAnadir: false, 
                  enfermedadesActuales: enfermedadesUsuario 
                })}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  {enfermedadActual?.iconoImagen && (
                    <Image source={enfermedadActual.iconoImagen} style={{ width: 18, height: 18 }} />
                  )}
                  <Text style={[estilos.textoBotoncito, { color: obtenerColorEnfermedad(enfermedadActual.id).color }]}>
                    Cambiar
                  </Text>
                </View>
              </TouchableOpacity>
            )}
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

        <View style={[estilos.cardEnfermedad, { borderColor: obtenerColorEnfermedad(enfermedadActual.id).color, backgroundColor: theme.primaryColor }]}>
          <Image
            source={enfermedadActual.iconoImagen}
            style={estilos.iconoEnfermedad}
          />


          <Text style={[estilos.tituloEnfermedad, { color: theme.textColor }]}>
            {enfermedadActual.nombre}
          </Text>

          <Text style={[estilos.descripcionEnfermedad, { color: theme.textColor + '99' }]}>
            {enfermedadActual.descripcion}
          </Text>
        </View>

        <View style={[estilos.card, { backgroundColor: theme.primaryColor }]}>
          <Text style={[estilos.cardTitulo, { color: theme.textColor }]}>Acciones Rápidas</Text>

          <View style={estilos.filaBotones}>
            <TouchableOpacity
              style={[estilos.botonAccion, { backgroundColor: theme.accentColor }]}
              onPress={() => navigation.navigate('RegistroSalud')}
            >
              <Text style={[estilos.botonTexto, { color: '#FFFFFF' }]}>Registro Salud</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[estilos.botonAccion, { backgroundColor: theme.accentColor }]}
              onPress={() => navigation.navigate('Ejercicios')}
            >
              <Text style={[estilos.botonTexto, { color: '#FFFFFF' }]}>Ejercicios</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[estilos.card, { backgroundColor: theme.primaryColor }]}>
          <Text style={[estilos.cardTitulo, { color: theme.textColor }]}>Últimos Registros</Text>

          {historialRegistros.length > 0 ? (
            historialRegistros.slice(-5).reverse().map((registro, index) => {
              // Obtener la enfermedad del registro
              const enfermedadDelRegistro = Object.values(ENFERMEDADES).find(enf => enf.id === registro.enfermedad);
              const colorRegistro = obtenerColorEnfermedad(registro.enfermedad).color;
              const valorPrincipal = registro.valores
                ? Object.values(registro.valores)[0]
                : 'N/A';

              return (
                <TouchableOpacity
                  key={index}
                  style={[estilos.itemRegistro, { borderLeftColor: colorRegistro, borderLeftWidth: 5 }]}
                  onPress={() => {
                    setRegistroSeleccionado(registro);
                    // Pasar la enfermedad del registro para evaluación correcta
                    setEstadoRegistroSeleccionado(evaluarEstadoRegistro(registro, enfermedadDelRegistro));
                  }}
                >
                  <View style={estilos.columnaTexto}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={estilos.fecha}>
                        {new Date(registro.fecha).toLocaleDateString('es-ES')}
                      </Text>
                      {registro.enfermedadNombre && (
                        <View style={[estilos.etiquetaEnfermedad, { backgroundColor: colorRegistro }]}>
                          <Text style={estilos.textoEtiquetaEnfermedad}>
                            {registro.enfermedadNombre.substring(0, 1).toUpperCase()}
                          </Text>
                        </View>
                      )}
                    </View>
                    
                    {registro.enfermedadNombre && (
                      <Text style={[estilos.textoSecundario, { fontWeight: '600', color: colorRegistro, marginTop: 4 }]}>
                        ○ {registro.enfermedadNombre}
                      </Text>
                    )}

                    <View style={{ marginTop: 6 }}>
                      {Object.entries(registro.valores).slice(0, 2).map(([clave, valor], i) => {
                        const { etiqueta, unidad } = obtenerDatosCampo(clave);
                        return (
                          <Text key={i} style={estilos.textoSecundario}>
                            {etiqueta}: {valor || 'N/A'} {unidad && unidad}
                          </Text>
                        );
                      })}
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

      </ScrollView>

      {registroSeleccionado && (
        <Pressable 
          style={estilos.modalFondo}
          onPress={() => {
            setRegistroSeleccionado(null);
            setEstadoRegistroSeleccionado(null);
          }}
        >
            <View style={estilos.modalCentrado}>
              <Pressable
                onPress={(e) => e.stopPropagation()}
                style={estilos.modalCardContainer}
              >
                <View style={[
                  estilos.modalContenido,
                  { borderTopColor: estadoRegistroSeleccionado?.color || '#2563EB' }
                ]}>

                  {/* Indicador de estado de salud */}
                  {estadoRegistroSeleccionado && (
                    <View style={estilos.seccionEstado}>
                      <View style={[estilos.circuloEstado, { backgroundColor: estadoRegistroSeleccionado.color }]}>
                        <Text style={estilos.iconoEstado}>
                          {estadoRegistroSeleccionado.estado === 'bien' ? '✓' : estadoRegistroSeleccionado.estado === 'advertencia' ? '!' : '✕'}
                        </Text>
                      </View>
                      <Text style={[estilos.estadoTexto, { color: estadoRegistroSeleccionado.color }]}>
                        {estadoRegistroSeleccionado.mensaje}
                      </Text>
                    </View>
                  )}

                  {/* Header del modal */}
                  <Text style={[estilos.modalTitulo, { color: '#2563EB' }]}>
                    Detalles del Registro
                  </Text>

                  {registroSeleccionado.enfermedadNombre && (
                    <Text style={[estilos.modalSubtitulo, { color: obtenerColorEnfermedad(registroSeleccionado.enfermedad).color }]}>
                      ○ {registroSeleccionado.enfermedadNombre}
                    </Text>
                  )}

                  <Text style={estilos.modalFecha}>
                    {new Date(registroSeleccionado.fecha).toLocaleString('es-ES')}
                  </Text>

                  <View style={estilos.modalDivider} />

                  {/* DETALLES DE PARÁMETROS */}
                  {estadoRegistroSeleccionado?.detalles && estadoRegistroSeleccionado.detalles.length > 0 && (
                    <View style={estilos.detallesContenedorModal}>
                      <Text style={estilos.tituloDetallesModal}>Análisis de parámetros:</Text>
                      {estadoRegistroSeleccionado.detalles.map((detalle, index) => (
                        <View key={index} style={estilos.detalleItemModal}>
                          <View style={estilos.detalleEncabezadoModal}>
                            <Text style={estilos.nombreParametroModal}>{detalle.nombre}</Text>
                            <View style={[estilos.estadoBadgeModal, { 
                              backgroundColor: detalle.estado === 'Normal' || detalle.estado === 'Óptimo (bueno)' || detalle.estado === 'Adecuado (≥30 min)' ? '#D1FAE5' :
                                              detalle.estado.includes('bajo') || detalle.estado.includes('Bajo') || detalle.estado.includes('Bajo') ? '#DBEAFE' :
                                              detalle.estado.includes('alto') || detalle.estado.includes('Alto') || detalle.estado.includes('Elevado') || detalle.estado.includes('elevado') ? '#FEF08A' :
                                              detalle.estado.includes('crítico') || detalle.estado.includes('Crítico') ? '#FECACA' :
                                              '#F3F4F6'
                            }]}>
                              <Text style={[estilos.textoEstadoBadgeModal, {
                                color: detalle.estado === 'Normal' || detalle.estado === 'Óptimo (bueno)' || detalle.estado === 'Adecuado (≥30 min)' ? '#065F46' :
                                       detalle.estado.includes('bajo') || detalle.estado.includes('Bajo') ? '#0C4A6E' :
                                       detalle.estado.includes('alto') || detalle.estado.includes('Alto') || detalle.estado.includes('Elevado') || detalle.estado.includes('elevado') ? '#854D0E' :
                                       detalle.estado.includes('crítico') || detalle.estado.includes('Crítico') ? '#991B1B' :
                                       '#374151'
                              }]}>
                                {detalle.estado}
                              </Text>
                            </View>
                          </View>
                          <Text style={estilos.valorParametroModal}>
                            {detalle.valor} <Text style={estilos.unidadParametroModal}>{detalle.unidad}</Text>
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}

                  {/* Valores */}
                  <View style={{ marginTop: 5 }}>
                    {Object.entries(registroSeleccionado.valores).map(([clave, valor], i) => {
                      const { etiqueta, unidad } = obtenerDatosCampo(clave);
                      // Remover paréntesis de la etiqueta
                      const etiquetaLimpia = etiqueta.replace(/\s*\([^)]*\)\s*/g, '');
                      return (
                        <View key={i} style={estilos.modalItem}>
                          <Text style={estilos.modalClave}>{etiquetaLimpia}</Text>
                          <Text style={[estilos.modalValor, { color: '#1F2937' }]}>
                            {valor}{unidad ? ` ${unidad}` : ''}
                          </Text>
                        </View>
                      );
                    })}
                  </View>

                  {/* Botón cerrar */}
                  <Text style={{ fontSize: 11, color: '#9CA3AF', textAlign: 'center', marginBottom: 12 }}>
                    Toca fuera del popup para cerrarlo
                  </Text>
                  <TouchableOpacity
                    style={[estilos.modalBoton, { backgroundColor: '#2563EB' }]}
                    onPress={() => {
                      setRegistroSeleccionado(null);
                      setEstadoRegistroSeleccionado(null);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text style={estilos.modalBotonTexto}>Cerrar</Text>
                  </TouchableOpacity>

                </View>
              </Pressable>
            </View>
          </Pressable>
      )}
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
    marginBottom: 4,
  },

  subtextoEmpowerment: {
    fontSize: 14,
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
    width: 32,
    height: 32,
    marginRight: 12,
    resizeMode: 'contain',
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
    marginHorizontal: 16,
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
    marginHorizontal: 16,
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
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },

  modalCentrado: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },

  modalCardContainer: {
    width: '100%',
    maxWidth: 350,
  },

  modalScrollView: {
    maxHeight: '80%',
    width: '100%',
  },

  modalScrollContent: {
    flexGrow: 0,
    justifyContent: 'center',
    width: '100%',
  },

  modalAnimado: {
    width: '100%',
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

  modalSubtitulo: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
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

  seccionEstado: {
    alignItems: 'center',
    marginBottom: 16,
  },

  circuloEstado: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },

  iconoEstado: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
  },

  estadoTexto: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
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

  etiquetaEnfermedad: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },

  textoEtiquetaEnfermedad: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 12,
  },

  detallesContenedorModal: {
    width: '100%',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },

  tituloDetallesModal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 10,
  },

  detalleItemModal: {
    marginBottom: 10,
  },

  detalleEncabezadoModal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },

  nombreParametroModal: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },

  estadoBadgeModal: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginLeft: 8,
  },

  textoEstadoBadgeModal: {
    fontSize: 10,
    fontWeight: '600',
  },

  valorParametroModal: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1F2937',
  },

  unidadParametroModal: {
    fontSize: 11,
    fontWeight: '400',
    color: '#9CA3AF',
  },
});