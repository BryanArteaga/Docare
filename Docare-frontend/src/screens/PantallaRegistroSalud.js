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
  Modal,
  Pressable,
  StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ENFERMEDADES } from '../data/enfermedades_nueva';
import { diseaseService } from '../services/diseaseService';
import { obtenerColorEnfermedad } from '../data/coloresEnfermedades';
import healthDataService from '../services/healthDataService';
import { useTheme } from '../context/ThemeContext';

export default function PantallaRegistroSalud({ navigation }) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const [enfermedadActual, setEnfermedadActual] = useState(null);
  const [enfermedadesDisponibles, setEnfermedadesDisponibles] = useState([]);
  const [valores, setValores] = useState({});
  const [valoresValidos, setValoresValidos] = useState({});
  const [selectAbierto, setSelectAbierto] = useState(null);
  const [consejos, setConsejos] = useState([]);
  const [cargandoConsejos, setCargandoConsejos] = useState(false);
  const [mostrarModalEstado, setMostrarModalEstado] = useState(false);
  const [estadoSalud, setEstadoSalud] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [alturaUsuario, setAlturaUsuario] = useState(null);

  useEffect(() => {
    cargarEnfermedad();
  }, []);

  const cargarEnfermedad = async () => {
    try {
      // Cargar altura del usuario del perfil
      const pacienteData = await AsyncStorage.getItem('datosPaciente');
      if (pacienteData) {
        const usuario = JSON.parse(pacienteData);
        if (usuario.altura) {
          setAlturaUsuario(parseFloat(usuario.altura));
        }
      }

      // Cargar enfermedades disponibles del usuario
      const enfsJson = await AsyncStorage.getItem('enfermedadesSeleccionadas');
      let enfs = [];
      if (enfsJson) {
        try {
          enfs = JSON.parse(enfsJson);
          setEnfermedadesDisponibles(enfs);
        } catch (e) {
          console.warn('Error parseando enfermedades:', e);
        }
      }

      const enfermedadSeleccionada = await AsyncStorage.getItem('enfermedadSeleccionada');

      if (enfermedadSeleccionada) {
        // Intentar cargar desde BD, si falla usar fallback local
        let enf = null;
        try {
          const enfermedad = await diseaseService.getDiseaseBySlug(enfermedadSeleccionada);
          enf = await diseaseService.convertDiseaseToEnfermedadFormat(enfermedad);
        } catch (error) {
          console.warn('No se pudo cargar de BD, usando fallback:', error);
          enf = ENFERMEDADES[enfermedadSeleccionada.toUpperCase()];
        }

        if (enf) {
          setEnfermedadActual(enf);

          const valoresInicial = {};
          enf.campos.forEach(c => (valoresInicial[c.id] = ''));
          setValores(valoresInicial);

          // Cargar consejos
          cargarConsejos(enfermedadSeleccionada);
        }
      }
    } catch (error) {
      console.error('Error al cargar enfermedad:', error);
    }
  };

  const cambiarEnfermedad = async (enfermedad) => {
    try {
      setCargando(true);
      // Guardar la nueva enfermedad actual
      await AsyncStorage.setItem('enfermedadSeleccionada', enfermedad);
      
      // Recargar datos
      await cargarEnfermedad();
    } catch (error) {
      console.error('Error al cambiar enfermedad:', error);
    } finally {
      setCargando(false);
    }
  };

  const cargarConsejos = async (enfermedad) => {
    try {
      setCargandoConsejos(true);
      
      // Intentar cargar consejos desde la API primero
      try {
        const diseaseData = await diseaseService.getDiseaseBySlug(enfermedad);
        const consejosData = diseaseData.advice.map(a => ({ texto: a.advice }));
        setConsejos(consejosData);
        return;
      } catch (error) {
        console.warn('No se pudo cargar consejos de BD:', error);
      }

      // Fallback: cargar desde healthDataService
      const consejosData = await healthDataService.getConsejos(enfermedad);
      setConsejos(consejosData);
    } catch (error) {
      console.error('Error al cargar consejos:', error);
      // Fallback final: usar consejos locales
      const enf = ENFERMEDADES[enfermedad.toUpperCase()];
      if (enf) {
        setConsejos(enf.consejos.map(texto => ({ texto })));
      }
    } finally {
      setCargandoConsejos(false);
      setCargando(false);
    }
  };

  // Calcular IMC automáticamente
  const calcularIMC = (peso, altura) => {
    if (peso && altura) {
      const heightInMeters = parseFloat(altura) / 100;
      const imc = parseFloat(peso) / (heightInMeters * heightInMeters);
      return imc.toFixed(1);
    }
    return '';
  };

  const manejarCambioValor = (campo, valor) => {
    setValores(prev => ({ ...prev, [campo]: valor }));

    // Validar rango en tiempo real
    const campoData = enfermedadActual?.campos?.find(c => c.id === campo);
    if (campoData && campoData.min !== undefined && campoData.max !== undefined && valor) {
      const valorNum = parseFloat(valor);
      const esValido = valorNum >= campoData.min && valorNum <= campoData.max;
      setValoresValidos(prev => ({ ...prev, [campo]: esValido }));
    } else if (!valor) {
      // Si está vacío, marcarlo como válido (se valida cuando se intenta guardar)
      setValoresValidos(prev => ({ ...prev, [campo]: true }));
    }

    // Calcular automáticamente IMC si es Sobrepeso y cambian peso o altura
    if (enfermedadActual.id === 'sobrepeso' && (campo === 'peso' || campo === 'altura')) {
      // Usar la altura del formulario actual si existe, sino usar la del perfil
      const peso = campo === 'peso' ? valor : valores.peso;
      const altura = campo === 'altura' ? valor : (valores.altura || alturaUsuario);
      
      if (peso && altura) {
        const imc = calcularIMC(peso, altura);
        if (imc) {
          setValores(prev => ({ ...prev, imc }));
          
          // Validar si el IMC calculado está en rango
          const imcData = enfermedadActual.campos.find(c => c.id === 'imc');
          if (imcData && imcData.min !== undefined && imcData.max !== undefined) {
            const imcNum = parseFloat(imc);
            const esValido = imcNum >= imcData.min && imcNum <= imcData.max;
            setValoresValidos(prev => ({ ...prev, imc: esValido }));
          }
        }
      }
    }
  };

  // Función auxiliar para clasificar un valor
  const clasificarValor = (valor, umbralBajo, umbralAlto) => {
    if (valor <= umbralBajo) return 'baja';
    if (valor >= umbralAlto) return 'alta';
    return 'media';
  };

  // Calcular estado de salud con detalles de cada parámetro
  const evaluarEstadoSalud = () => {
    const umbrales = enfermedadActual.umbrales;
    if (!umbrales) return { estado: 'bien', color: '#10B981', detalles: [] };

    let puntuacion = 0;
    let detalles = [];

    // COLESTEROL
    if (enfermedadActual.id === 'colesterol') {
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
      
      // LDL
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
      
      // HDL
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
    else if (enfermedadActual.id === 'hipertension') {
      const sistolica = parseFloat(valores.presionSistolica) || 0;
      const diastolica = parseFloat(valores.presionDiastolica) || 0;
      const pulso = parseFloat(valores.pulso) || 0;
      
      // Presión Sistólica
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
      
      // Presión Diastólica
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
      
      // Pulso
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
    else if (enfermedadActual.id === 'diabetes') {
      const glucosa = parseFloat(valores.glucosa) || 0;
      const pulso = parseFloat(valores.pulso) || 0;
      
      // Glucosa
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
      
      // Pulso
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
    else if (enfermedadActual.id === 'sobrepeso') {
      const imc = parseFloat(valores.imc) || 0;
      const calorias = parseFloat(valores.calorias) || 0;
      const tiempoEjercicio = parseFloat(valores.tiempoEjercicio) || 0;
      
      // IMC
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
      
      // Tiempo de Ejercicio
      let estadoEjercicio = '';
      if (tiempoEjercicio < 30) {
        puntuacion = Math.max(puntuacion, 1);
        estadoEjercicio = tiempoEjercicio === 0 ? 'Sin actividad' : 'Insuficiente (<30 min)';
      } else {
        estadoEjercicio = 'Adecuado (≥30 min)';
      }
      detalles.push({ nombre: 'Tiempo de Ejercicio', valor: tiempoEjercicio, unidad: 'min', estado: estadoEjercicio });
      
      // Calorías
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

    // Determinar estado final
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

  // Verificar si el formulario está completo y válido
  const puedeGuardar = () => {
    const camposObligatorios = enfermedadActual.campos.filter(c => c.obligatorio === true);
    
    // Verificar que todos los campos obligatorios estén completos
    const todosCompletos = camposObligatorios.every(c => valores[c.id] && valores[c.id] !== '');
    if (!todosCompletos) return false;

    // Verificar que todos los campos numéricos obligatorios estén en rango válido
    const todosValidos = camposObligatorios.every(c => {
      // Saltar validación de rango para campos select o sin rango definido
      if (c.tipo === 'select' || c.min === undefined || c.max === undefined) return true;
      const valor = parseFloat(valores[c.id]);
      // Si parseFloat falla (NaN), no es válido
      if (isNaN(valor)) return false;
      return valor >= c.min && valor <= c.max;
    });
    
    return todosValidos;
  };

  const manejarGuardar = async () => {
    // Validar que todos los campos obligatorios estén llenos
    const camposObligatorios = enfermedadActual.campos.filter(c => c.obligatorio === true);
    const camposVacios = camposObligatorios.filter(c => !valores[c.id] || valores[c.id] === '');

    if (camposVacios.length > 0) {
      Alert.alert(
        'Campos incompletos',
        `Debes completar: ${camposVacios.map(c => c.etiqueta).join(', ')}`
      );
      return;
    }

    // Validar que no haya campos fuera de rango
    const camposConRango = enfermedadActual.campos.filter(c => c.min !== undefined && c.max !== undefined);
    const hayFueraDeRango = camposConRango.some(c => {
      const valor = parseFloat(valores[c.id]);
      return valor < c.min || valor > c.max;
    });

    if (hayFueraDeRango) {
      Alert.alert(
        'Error',
        'Revisa los campos en rojo. Todos deben estar dentro de los rangos válidos.'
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

      // Evaluar estado de salud
      const evaluacion = evaluarEstadoSalud();
      setEstadoSalud(evaluacion);

      const registro = {
        fecha: new Date().toISOString(),
        enfermedad: enfermedadActual.id,
        enfermedadNombre: enfermedadActual.nombre,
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

      // Mostrar modal de estado de salud
      setMostrarModalEstado(true);

      // limpiar campos después de 2 segundos
      setTimeout(() => {
        setValores(prev => {
          const limpio = {};
          Object.keys(prev).forEach(k => (limpio[k] = ''));
          return limpio;
        });
      }, 2000);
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
        contentContainerStyle={[estilos.scrollContenido, { paddingTop: 70 }]}
      >

        {/* ======== CARD PRINCIPAL ======== */}
        <View style={[estilos.card, { borderColor: obtenerColorEnfermedad(enfermedadActual?.id).color, backgroundColor: theme.cardBackground }]}>

          {/* Header centrado */}
          <View style={estilos.headerCentro}>
            <TouchableOpacity style={estilos.areaFlecha} onPress={() => navigation.goBack()}>
              <MaterialCommunityIcons name="chevron-left" size={28} color={theme.accentColor} />
            </TouchableOpacity>

            <Text style={[estilos.titulo, { color: theme.accentColor }]}>
              Registrar {enfermedadActual.nombre}
            </Text>

            <View style={estilos.areaFlecha} />
          </View>

          <Text style={[estilos.subtitulo, { color: theme.textColor }]}>
            Completa tus datos de salud del día
          </Text>

          {/* Selector de enfermedades si hay más de 1 */}
          {enfermedadesDisponibles.length > 1 && (
            <View style={estilos.selectorEnfermedades}>
              <Text style={estilos.labelSelector}>Cambiar a:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {enfermedadesDisponibles.map((enf) => {
                  const estaActiva = enf === (enfermedadActual?.id || '');
                  return (
                    <TouchableOpacity
                      key={enf}
                      style={[
                        estilos.botonEnfermedadSelector,
                        estaActiva && estilos.botonEnfermedadSelectorActivo
                      ]}
                      onPress={() => cambiarEnfermedad(enf)}
                    >
                      <Text style={[estilos.textoEnfermedadSelector, estaActiva && { color: '#FFF' }]}>
                        {enf.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* FORMULARIO DINÁMICO */}
          {enfermedadActual.campos.map(campo => (
            <View key={campo.id} style={estilos.grupoEntrada}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={[estilos.etiqueta, { color: theme.accentColor }]}>
                  {campo.etiqueta}
                </Text>
                {campo.automatico && (
                  <Text style={{ fontSize: 10, color: '#9CA3AF', fontStyle: 'italic' }}>Automático</Text>
                )}
              </View>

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
                      {campo.opciones && campo.opciones.map((op, i) => (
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
              ) : campo.tipo === 'presion' ? (
                /* === PRESIÓN ARTERIAL (DOS CAMPOS) === */
                <View style={estilos.filaDosInputs}>
                  {campo.campos_internos && campo.campos_internos.map(subCampo => (
                    <View key={subCampo.id} style={estilos.inputMitad}>
                      <Text style={[estilos.etiquetaPequena, { color: theme.accentColor }]}>
                        {subCampo.etiqueta}
                      </Text>
                      <TextInput
                        style={estilos.entrada}
                        placeholder={subCampo.etiqueta}
                        placeholderTextColor="#9CA3AF"
                        keyboardType="numeric"
                        value={valores[subCampo.id] || ''}
                        onChangeText={(valor) => {
                          setValores(prev => ({ ...prev, [subCampo.id]: valor }));
                        }}
                      />
                      <Text style={estilos.unidad}>{subCampo.unidad}</Text>
                    </View>
                  ))}
                </View>
              ) : (
                /* === INPUT NUMÉRICO === */
                <View>
                  <View style={estilos.inputFila}>
                    <TextInput
                      style={[
                        estilos.entrada, 
                        campo.automatico && { backgroundColor: '#F3F4F6' },
                        valores[campo.id] && !valoresValidos[campo.id] && { borderColor: '#EF4444', borderWidth: 2 }
                      ]}
                      placeholder="0"
                      value={String(valores[campo.id] || '')}
                      onChangeText={(v) => manejarCambioValor(campo.id, v)}
                      keyboardType="numeric"
                      placeholderTextColor="#9CA3AF"
                      editable={!campo.automatico}
                    />
                    <Text style={estilos.unidad}>{campo.unidad}</Text>
                  </View>
                  {valores[campo.id] && !valoresValidos[campo.id] && campo.min !== undefined && campo.max !== undefined && (
                    <Text style={{ color: '#EF4444', fontSize: 12, marginTop: 4 }}>
                      Debe estar entre {campo.min} y {campo.max} {campo.unidad || ''}
                    </Text>
                  )}
                </View>
              )}
            </View>
          ))}

          {/* BOTÓN GUARDAR */}
          <TouchableOpacity
            style={[
              estilos.botonGuardar, 
              { backgroundColor: puedeGuardar() ? obtenerColorEnfermedad(enfermedadActual?.id).color : '#D1D5DB' }
            ]}
            onPress={manejarGuardar}
            activeOpacity={0.85}
            disabled={!puedeGuardar()}
          >
            <Text style={estilos.textoBotonGuardar}>Guardar Registro</Text>
          </TouchableOpacity>
        </View>

        {/* ======== CARD DE CONSEJOS ======== */}
        <View style={[estilos.cardConsejos, { backgroundColor: theme.cardBackground }]}>
          <Text style={[estilos.tituloConsejos, { color: theme.textColor }]}>
            💡 Consejos para ti
          </Text>

          {cargandoConsejos ? (
            <ActivityIndicator size="small" color={theme.accentColor} />
          ) : consejos.length > 0 ? (
            consejos.map((c, i) => (
              <Text key={i} style={[estilos.itemConsejo, { color: theme.textColor }]}>
                {c.icono ? `${c.icono} ` : '• '}{c.texto}
              </Text>
            ))
          ) : (
            <Text style={[estilos.itemConsejo, { color: theme.textColor }]}>No hay consejos disponibles</Text>
          )}
        </View>

      </ScrollView>

      {/* MODAL DE ESTADO DE SALUD */}
      {mostrarModalEstado && estadoSalud && (
        <Pressable 
          style={estilos.modalOverlay}
          onPress={() => setMostrarModalEstado(false)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
          >
            <View style={[estilos.modalContenido, { borderColor: estadoSalud.color, borderTopWidth: 5 }]}>
            <View style={[estilos.circuloEstado, { backgroundColor: estadoSalud.color }]}>
              <Text style={estilos.iconoEstado}>
                {estadoSalud.estado === 'bien' ? '✓' : estadoSalud.estado === 'advertencia' ? '!' : '✕'}
              </Text>
            </View>

            <Text style={[estilos.tituloModal, { color: estadoSalud.color }]}>
              {estadoSalud.mensaje}
            </Text>

            <Text style={estilos.textoModal}>
              Tu registro ha sido guardado. {estadoSalud.estado === 'bien' ? '¡Estás bien de salud!' : estadoSalud.estado === 'advertencia' ? 'Debes cuidarte más.' : 'Necesitas atención médica.'}
            </Text>

            {/* DETALLES DE PARÁMETROS */}
            {estadoSalud.detalles && estadoSalud.detalles.length > 0 && (
              <View style={estilos.detallesContenedor}>
                <Text style={estilos.tituloDetalles}>Análisis de tus parámetros:</Text>
                {estadoSalud.detalles.map((detalle, index) => (
                  <View key={index} style={estilos.detalleItem}>
                    <View style={estilos.detalleEncabezado}>
                      <Text style={estilos.nombreParametro}>{detalle.nombre}</Text>
                      <View style={[estilos.estadoBadge, { 
                        backgroundColor: detalle.estado === 'Normal' || detalle.estado === 'Óptimo (bueno)' || detalle.estado === 'Adecuado (≥30 min)' ? '#D1FAE5' :
                                        detalle.estado.includes('bajo') || detalle.estado.includes('Bajo') || detalle.estado.includes('Bajo') ? '#DBEAFE' :
                                        detalle.estado.includes('alto') || detalle.estado.includes('Alto') || detalle.estado.includes('Elevado') || detalle.estado.includes('elevado') ? '#FEF08A' :
                                        detalle.estado.includes('crítico') || detalle.estado.includes('Crítico') ? '#FECACA' :
                                        '#F3F4F6'
                      }]}>
                        <Text style={[estilos.textoEstadoBadge, {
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
                    <Text style={estilos.valorParametro}>
                      {detalle.valor} <Text style={estilos.unidadParametro}>{detalle.unidad}</Text>
                    </Text>
                  </View>
                ))}
              </View>
            )}

            <View style={estilos.botonesModal}>
              <TouchableOpacity
                style={[estilos.botonModalSecundario]}
                onPress={() => {
                  setMostrarModalEstado(false);
                  navigation.popToTop();
                }}
                activeOpacity={0.7}
              >
                <Text style={[estilos.textoBotonModal, { color: estadoSalud.color }]}>
                  Ir a Inicio
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[estilos.botonModalPrimario, { backgroundColor: estadoSalud.color }]}
                onPress={() => setMostrarModalEstado(false)}
                activeOpacity={0.7}
              >
                <Text style={estilos.textoBotonModalBlanco}>Continuar</Text>
              </TouchableOpacity>
            </View>
            </View>
          </Pressable>
        </Pressable>
      )}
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

  selectorEnfermedades: {
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  labelSelector: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 10,
  },
  botonEnfermedadSelector: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F3F4F6',
    marginRight: 10,
  },
  botonEnfermedadSelectorActivo: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  textoEnfermedadSelector: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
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

  /* === PRESIÓN ARTERIAL === */
  filaDosInputs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  inputMitad: {
    flex: 1,
  },
  etiquetaPequena: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  unidad: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 4,
    fontStyle: 'italic',
  },

  /* === MODAL DE ESTADO === */
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContenido: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    width: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  circuloEstado: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconoEstado: {
    fontSize: 40,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  tituloModal: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 10,
    textAlign: 'center',
  },
  textoModal: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  botonesModal: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
  },
  botonModalSecundario: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 2,
    justifyContent: 'center',
  },
  botonModalPrimario: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    justifyContent: 'center',
  },
  textoBotonModal: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  textoBotonModalBlanco: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    color: '#FFFFFF',
  },
  detallesContenedor: {
    width: '100%',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
  },
  tituloDetalles: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 12,
  },
  detalleItem: {
    marginBottom: 12,
  },
  detalleEncabezado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  nombreParametro: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  estadoBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 10,
  },
  textoEstadoBadge: {
    fontSize: 11,
    fontWeight: '600',
  },
  valorParametro: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },
  unidadParametro: {
    fontSize: 12,
    fontWeight: '400',
    color: '#9CA3AF',
  },
});
