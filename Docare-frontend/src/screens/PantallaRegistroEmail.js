import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  Alert,
  ActivityIndicator,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function PantallaRegistroEmail({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [errores, setErrores] = useState({});

  const validar = () => {
    const nuevosErrores = {};

    if (!email.trim()) {
      nuevosErrores.email = "El email es requerido";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nuevosErrores.email = "Email inválido";
    }

    if (!password.trim()) {
      nuevosErrores.password = "La contraseña es requerida";
    } else if (password.length < 6) {
      nuevosErrores.password = "La contraseña debe tener al menos 6 caracteres";
    }

    if (!passwordConfirm.trim()) {
      nuevosErrores.passwordConfirm = "Debe confirmar la contraseña";
    } else if (password !== passwordConfirm) {
      nuevosErrores.passwordConfirm = "Las contraseñas no coinciden";
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const manejarSiguiente = async () => {
    if (!validar()) {
      return;
    }

    try {
      setCargando(true);
      // Guardar en AsyncStorage para usarlo en la siguiente pantalla
      await AsyncStorage.setItem(
        "registroTemporal",
        JSON.stringify({
          email,
          password,
        })
      );

      // Ir a la siguiente pantalla
      navigation.navigate("RegistroPersonal");
    } catch (error) {
      Alert.alert("Error", "No se pudo procesar la información");
    } finally {
      setCargando(false);
    }
  };

  return (
    <ImageBackground
      source={require("../../assets/images/background_2.png")}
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
            <Text style={estilos.tituloCard}>Crear Cuenta</Text>
            <Text style={estilos.subtituloCard}>Paso 1: Email y Contraseña</Text>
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
                if (errores.email) setErrores({ ...errores, email: "" });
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
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (errores.password) setErrores({ ...errores, password: "" });
                }}
                secureTextEntry={!mostrarPassword}
                placeholderTextColor="#9CA3AF"
              />
              <TouchableOpacity
                onPress={() => setMostrarPassword(!mostrarPassword)}
                style={estilos.botonOjo}
              >
                <Text style={estilos.textoOjo}>{mostrarPassword ? "Ocultar" : "Ver"}</Text>
              </TouchableOpacity>
            </View>
            {errores.password && <Text style={estilos.textoError}>{errores.password}</Text>}
          </View>

          {/* Confirmar Contraseña */}
          <View style={estilos.grupoEntrada}>
            <Text style={estilos.etiqueta}>Confirmar Contraseña</Text>
            <TextInput
              style={[estilos.entrada, errores.passwordConfirm && estilos.entradaError]}
              placeholder="Repite la contraseña"
              value={passwordConfirm}
              onChangeText={(text) => {
                setPasswordConfirm(text);
                if (errores.passwordConfirm) setErrores({ ...errores, passwordConfirm: "" });
              }}
              secureTextEntry={!mostrarPassword}
              placeholderTextColor="#9CA3AF"
            />
            {errores.passwordConfirm && (
              <Text style={estilos.textoError}>{errores.passwordConfirm}</Text>
            )}
          </View>

          {/* Botón Siguiente */}
          <TouchableOpacity
            style={[estilos.botonSiguiente, cargando && estilos.botonDeshabilitado]}
            onPress={manejarSiguiente}
            disabled={cargando}
            activeOpacity={0.85}
          >
            {cargando ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Text style={estilos.textoBoton}>Siguiente</Text>
            )}
          </TouchableOpacity>

          {/* Link a Login */}
          <View style={estilos.pieCard}>
            <Text style={estilos.textoNormal}>¿Ya tienes cuenta? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
              <Text style={estilos.enlace}>Inicia sesión</Text>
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
    borderBottomColor: "#E5E7EB",
  },
  tituloCard: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0066CC",
    marginBottom: 4,
  },
  subtituloCard: {
    fontSize: 13,
    color: "#6B7280",
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    shadowColor: "#000",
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
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 8,
  },
  entrada: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: "#1F2937",
    backgroundColor: "#FFFFFF",
  },
  entradaError: {
    borderColor: "#EF4444",
    backgroundColor: "#FEF2F2",
  },
  contenedorPassword: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
  },
  entradaPassword: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: "#1F2937",
  },
  botonOjo: {
    paddingHorizontal: 12,
  },
  textoOjo: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500",
  },
  textoError: {
    color: "#EF4444",
    fontSize: 12,
    marginTop: 6,
  },
  botonSiguiente: {
    backgroundColor: "#0066CC",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
  },
  botonDeshabilitado: {
    opacity: 0.6,
  },
  textoBoton: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  pieCard: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 16,
  },
  textoNormal: {
    fontSize: 14,
    color: "#6B7280",
  },
  enlace: {
    fontSize: 14,
    color: "#0066CC",
    fontWeight: "600",
  },
});
