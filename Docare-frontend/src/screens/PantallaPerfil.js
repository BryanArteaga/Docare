import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  Modal,
  TextInput,
  Alert,
  ImageBackground,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import * as Notifications from "expo-notifications";
import authService from "../services/authService";


Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function PantallaPerfil({ navigation }) {
  const [fotoPerfil, setFotoPerfil] = useState(null);
  const [modoEditar, setModoEditar] = useState(false);
  const [modalSeleccionFoto, setModalSeleccionFoto] = useState(false);
  const [mostrarFotoCompleta, setMostrarFotoCompleta] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [enfermedadesUsuario, setEnfermedadesUsuario] = useState([]);
  const notificationListener = useRef();
  const responseListener = useRef();

  const [datos, setDatos] = useState({
    id: "",
    nombre: "",
    apellido: "",
    email: "",
    fecha_nacimiento: "",
    peso: "",
    altura: "",
    sexo: "",
  });

  const calcularEdad = (fecha) => {
    if (!fecha) return "-";

    // Manejar formato YYYY-MM-DD desde la BD
    let dia, mes, año;
    if (fecha.includes('-')) {
      const [a, m, d] = fecha.split('-').map(Number);
      dia = d;
      mes = m;
      año = a;
    } else if (fecha.includes('/')) {
      [dia, mes, año] = fecha.split("/").map(Number);
    } else {
      return "-";
    }

    const nacimiento = new Date(año, mes - 1, dia);
    const hoy = new Date();

    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const m = hoy.getMonth() - nacimiento.getMonth();

    if (m < 0 || (m === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--;
    }

    return edad > 0 ? edad : "-";
  };

  const cargarDatos = async () => {
    try {
      setCargando(true);
      const usuario = await authService.getUser();
      setDatos(usuario);
      
      // Cargar foto de perfil específica del usuario
      const foto = await AsyncStorage.getItem(`fotoPerfil_${usuario.id}`);
      if (foto) setFotoPerfil(foto);
      else setFotoPerfil(null);
      
      // Cargar enfermedades del usuario
      const enfsJson = await AsyncStorage.getItem('enfermedadesSeleccionadas');
      if (enfsJson) {
        try {
          const enfs = JSON.parse(enfsJson);
          setEnfermedadesUsuario(enfs);
        } catch (e) {
          console.warn('Error parseando enfermedades:', e);
        }
      }
    } catch (error) {
      console.log("Error al cargar datos:", error);
      Alert.alert("Error", "No se pudieron cargar los datos del perfil");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
    // Recargar cuando vuelve a la pantalla
    const unsubscribe = navigation.addListener('focus', cargarDatos);
    
    // Listener para notificaciones recibidas mientras la app está abierta
    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notificación recibida:', notification);
    });

    // Listener para cuando el usuario toca una notificación
    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notificación tocada:', response);
    });

    return () => {
      unsubscribe();
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, [navigation]);

  const seleccionarFoto = () => {
    if (!modoEditar) {
      setMostrarFotoCompleta(true);
    } else {
      setModalSeleccionFoto(true);
    }
  }

  const abrirCamara = async () => {
    const permiso = await ImagePicker.requestCameraPermissionsAsync();
    if (!permiso.granted) {
      Alert.alert("Permiso requerido", "Debes permitir acceso a la cámara.");
      return;
    }

    const res = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!res.canceled) {
      setFotoPerfil(res.assets[0].uri);
      await AsyncStorage.setItem(`fotoPerfil_${datos.id}`, res.assets[0].uri);
    }

    setModalSeleccionFoto(false);
  };

  const abrirGaleria = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!res.canceled) {
      setFotoPerfil(res.assets[0].uri);
      await AsyncStorage.setItem(`fotoPerfil_${datos.id}`, res.assets[0].uri);
    }

    setModalSeleccionFoto(false);
  };

  const guardarCambios = async () => {
    await AsyncStorage.setItem("datosPaciente", JSON.stringify(datos));
    setModoEditar(false);
    Alert.alert("Guardado", "Información actualizada");
  };

  const actualizarCampo = (campo, valor) => {
    setDatos((prev) => ({ ...prev, [campo]: valor }));
  };

  const pedirPermiso = async () => {
    const { status } = await Notifications.getPermissionsAsync();

    if (status !== "granted") {
      const { status: nuevo } = await Notifications.requestPermissionsAsync();
      return nuevo === "granted";
    }
    return true;
  };

  const probarNotificacion = async () => {
    try {
      const permitido = await pedirPermiso();

      if (!permitido) {
        Alert.alert("Permiso requerido", "No se pueden enviar notificaciones.");
        return;
      }

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: "Recordatorio de salud",
          body: "Es momento de registrar tus datos de salud.",
          sound: true,
          priority: "high",
        },
        trigger: {
          type: "time",
          seconds: 2,
        },
      });

      console.log('Notificación programada con ID:', id);
      Alert.alert("Notificación programada", "Se enviará en 2 segundos. Verifica que los sonidos estén activados.");
    } catch (error) {
      console.error('Error al enviar notificación:', error);
      Alert.alert("Error", "No se pudo enviar la notificación: " + error.message);
    }
  };

  const cerrarSesion = async () => {
    Alert.alert(
      "Cerrar sesión",
      "¿Estás seguro de que quieres cerrar sesión?",
      [
        {
          text: "Cancelar",
          onPress: () => {},
          style: "cancel",
        },
        {
          text: "Cerrar sesión",
          onPress: async () => {
            try {
              await authService.logout();
              navigation.replace("Auth", { screen: "Welcome" });
            } catch (error) {
              Alert.alert("Error", "No se pudo cerrar la sesión");
            }
          },
          style: "destructive",
        },
      ]
    );
  };


  return (
    <ImageBackground
      source={require("../../assets/images/background_2.png")}
      style={estilos.fondo}
      resizeMode="cover"
    >
      <ScrollView contentContainerStyle={estilos.scroll}>

        <View style={estilos.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="chevron-left" size={28} color="#2563EB" />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setModoEditar(!modoEditar)}>
            <MaterialCommunityIcons 
              name={modoEditar ? "check" : "pencil"} 
              size={24} 
              color="#2563EB" 
            />
          </TouchableOpacity>
        </View>

        <View style={estilos.card}>
          <Text style={estilos.tituloCard}>Datos personales</Text>
          <TouchableOpacity onPress={seleccionarFoto} style={estilos.boxFoto}>
            {fotoPerfil ? (
              <Image source={{ uri: fotoPerfil }} style={estilos.foto} />
            ) : (
              <View style={estilos.fotoPlaceholder}>
                <Text style={estilos.iconoFoto}>👤</Text>
              </View>
            )}

            {modoEditar && (
              <View style={estilos.overlayEditarTotal}>
                <Image
                  source={require("../../assets/images/camara.png")}
                  style={estilos.iconoCamaraGrande}
                />

              </View>
            )}
          </TouchableOpacity>

          <View style={estilos.grid}>
            <View style={estilos.columna}>
              <ItemCampo
                titulo="Nombre"
                valor={datos.nombre}
                editable={modoEditar}
                onChange={(v) => actualizarCampo("nombre", v)}
              />
              <ItemCampo
                titulo="Fecha de nacimiento"
                valor={datos.fecha_nacimiento}
                editable={modoEditar}
                onChange={(v) => actualizarCampo("fecha_nacimiento", v)}
              />
              <ItemCampo
                titulo="Altura (cm)"
                valor={String(datos.altura)}
                editable={modoEditar}
                onChange={(v) => actualizarCampo("altura", v)}
              />
            </View>

            <View style={estilos.columna}>
              <ItemCampo
                titulo="Apellido"
                valor={datos.apellido}
                editable={modoEditar}
                onChange={(v) => actualizarCampo("apellido", v)}
              />
              <ItemCampo
                titulo="Edad"
                valor={String(calcularEdad(datos.fecha_nacimiento))}
                editable={false}
              />
              <ItemCampo
                titulo="Peso (kg)"
                valor={String(datos.peso)}
                editable={modoEditar}
                onChange={(v) => actualizarCampo("peso", v)}
              />
            </View>
          </View>

          <ItemCampo
            titulo="Email"
            valor={datos.email}
            editable={false}
          />

          <ItemCampo
            titulo="Sexo"
            valor={datos.sexo}
            editable={modoEditar}
            onChange={(v) => actualizarCampo("sexo", v)}
          />

          {modoEditar && (
            <TouchableOpacity style={estilos.botonGuardar} onPress={guardarCambios}>
              <Text style={estilos.botonTexto}>Guardar cambios</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={estilos.botonProbar} onPress={probarNotificacion}>
            <Text style={estilos.botonProbarTexto}>Probar notificación</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={estilos.botonGestionarEnfermedades}
            onPress={() => navigation.navigate('SeleccionEnfermedad', {
              esAnadir: true,
              enfermedadesActuales: enfermedadesUsuario
            })}
          >
            <Text style={estilos.botonGestionarEnfermedadesTexto}>
              ➕ Gestionar Enfermedades ({enfermedadesUsuario.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={estilos.botonCerrarSesion} onPress={cerrarSesion}>
            <Text style={estilos.botonCerrarSesionTexto}>Cerrar sesión</Text>
          </TouchableOpacity>

        </View>

        <Modal visible={mostrarFotoCompleta} transparent>
          <View style={estilos.modalFondo}>
            <TouchableOpacity
              style={estilos.modalCerrar}
              onPress={() => setMostrarFotoCompleta(false)}
            >
              <Text style={estilos.modalCerrarTexto}>Cerrar</Text>
            </TouchableOpacity>

            <Image
              source={{ uri: fotoPerfil }}
              style={estilos.fotoCompleta}
              resizeMode="contain"
            />
          </View>
        </Modal>
        <Modal visible={modalSeleccionFoto} transparent animationType="slide">
          <View style={estilos.selectorOverlay}>

            {/* Caja principal */}
            <View style={estilos.selectorCard}>
              <Text style={estilos.selectorTitulo}>Cambiar foto de perfil</Text>

              <TouchableOpacity style={estilos.selectorBoton} onPress={abrirCamara}>
                <Text style={estilos.selectorTexto}>Tomar foto</Text>
              </TouchableOpacity>

              <TouchableOpacity style={estilos.selectorBoton} onPress={abrirGaleria}>
                <Text style={estilos.selectorTexto}>Elegir de galería</Text>
              </TouchableOpacity>
            </View>

            {/* Botón cancelar */}
            <TouchableOpacity
              style={estilos.selectorCancelar}
              onPress={() => setModalSeleccionFoto(false)}
            >
              <Text style={estilos.selectorCancelarTexto}>Cancelar</Text>
            </TouchableOpacity>

          </View>
        </Modal>


      </ScrollView>
    </ImageBackground>
  );


  function ItemCampo({ titulo, valor, editable, onChange }) {
    return (
      <View style={{ marginBottom: 15 }}>
        <Text style={estilos.etiqueta}>{titulo}</Text>

        {editable ? (
          <TextInput
            style={estilos.input}
            value={String(valor)}
            onChangeText={onChange}
          />
        ) : (
          <Text style={estilos.valor}>{valor}</Text>
        )}
      </View>
    );
  }
}

const estilos = StyleSheet.create({
  fondo: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 60 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 40,
    marginBottom: 20,
  },
  flecha: {
    fontSize: 32,
    fontWeight: "700",
    color: "#1E90FF",
  },
  editar: {
    fontSize: 28,
    color: "#1E90FF",
  },

  card: {
    backgroundColor: "#FFF",
    padding: 20,
    borderRadius: 25,
    elevation: 6,
    marginBottom: 25,
  },
  tituloCard: {
    textAlign: "center",
    fontSize: 18,
    fontWeight: "700",
    color: "#1E90FF",
    marginBottom: 15,
  },

  boxFoto: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: "center",
    overflow: "hidden",
    backgroundColor: "#EAF3FF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 22,
  },
  foto: { width: "100%", height: "100%" },
  fotoPlaceholder: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#E0E7FF",
  },

  overlayEditarTotal: {
    position: "absolute",
    backgroundColor: "rgba(0,0,0,0.55)",
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  iconoCamaraGrande: {
    width: 50,
    height: 50,
    tintColor: "#fff",
    opacity: 0.9,
  },

  grid: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 15,
  },
  columna: {
    flex: 1,
  },

  etiqueta: {
    fontSize: 13,
    color: "#666",
    marginBottom: 4,
  },
  valor: {
    fontSize: 16,
    fontWeight: "600",
    color: "#222",
  },
  input: {
    borderWidth: 1,
    borderColor: "#A7C7FF",
    backgroundColor: "#F1F6FF",
    padding: 8,
    borderRadius: 10,
    fontSize: 16,
  },

  botonGuardar: {
    backgroundColor: "#1E90FF",
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 10,
  },
  botonTexto: {
    color: "#fff",
    fontWeight: "700",
    textAlign: "center",
    fontSize: 16,
  },

  modalFondo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },

  selectorOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
    padding: 20,
  },

  selectorCard: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 15,
    marginBottom: 12,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },

  selectorTitulo: {
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
    color: "#333",
    marginBottom: 15,
  },

  selectorBoton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F7FF",
    paddingVertical: 14,
    borderRadius: 14,
    paddingHorizontal: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#D8E3FF",
  },

  selectorTexto: {
    fontSize: 16,
    color: "#1E40AF",
    fontWeight: "600",
  },

  selectorCancelar: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    elevation: 8,
  },

  selectorCancelarTexto: {
    fontSize: 16,
    color: "#666",
    fontWeight: "600",
  },

  botonCerrarSesion: {
    backgroundColor: "#EF4444",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 16,
  },

  botonCerrarSesionTexto: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  botonGestionarEnfermedades: {
    backgroundColor: "#8B5CF6",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },

  botonGestionarEnfermedadesTexto: {
    fontSize: 15,
    fontWeight: "600",
    color: "#FFFFFF",
  },

  modalCerrar: {
    position: "absolute",
    top: 40,
    right: 20,
  },
  modalCerrarTexto: {
    color: "#fff",
    fontSize: 18,
  },

  botonProbar: {
    backgroundColor: "#1E90FF",
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 10,
    marginBottom: 15,
  },
  botonProbarTexto: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },

  fotoCompleta: {
    width: "90%",
    height: "80%",
  },
});
