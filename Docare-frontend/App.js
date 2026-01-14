import React from 'react';
import { StatusBar, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import PantallaWelcome from './src/screens/PantallaWelcome';
import PantallaRegistroEmail from './src/screens/PantallaRegistroEmail';
import PantallaRegistroPersonal from './src/screens/PantallaRegistroPersonal';
import PantallaLogin from './src/screens/PantallaLogin';
import PantallaSeleccionEnfermedad from './src/screens/PantallaSeleccionEnfermedad';
import PantallaInicio from './src/screens/PantallaInicio';
import PantallaPerfil from './src/screens/PantallaPerfil';
import PantallaRegistroSalud from './src/screens/PantallaRegistroSalud';
import PantallaEjercicios from './src/screens/PantallaEjercicios';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Stack para pantallas de autenticación
function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={PantallaWelcome} />
      <Stack.Screen name="RegistroEmail" component={PantallaRegistroEmail} />
      <Stack.Screen name="RegistroPersonal" component={PantallaRegistroPersonal} />
      <Stack.Screen name="Login" component={PantallaLogin} />
      <Stack.Screen name="SeleccionEnfermedad" component={PantallaSeleccionEnfermedad} />
    </Stack.Navigator>
  );
}

// Stack para Inicio con opción de abrir RegistroSalud
function InicioStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="InicioMain" component={PantallaInicio} />
      <Stack.Screen name="RegistroSalud" component={PantallaRegistroSalud} />
      <Stack.Screen name="SeleccionEnfermedad" component={PantallaSeleccionEnfermedad} />
    </Stack.Navigator>
  );
}

// Stack para Ejercicios
function EjerciciosStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="EjerciciosMain" component={PantallaEjercicios} />
    </Stack.Navigator>
  );
}

// Stack para Perfil
function PerfilStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PerfilMain" component={PantallaPerfil} />
    </Stack.Navigator>
  );
}

// Navegador de pestañas para pantallas principales
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#0066CC',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E5E7EB',
          borderTopWidth: 1,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
          marginBottom: 2,
        },
      }}
    >
      <Tab.Screen
        name="Inicio"
        component={InicioStack}
        options={{
          tabBarLabel: 'Inicio',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24, color }}>🏠</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Ejercicios"
        component={EjerciciosStack}
        options={{
          tabBarLabel: 'Ejercicios',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24, color }}>💪</Text>
          ),
        }}
      />
      <Tab.Screen
        name="Perfil"
        component={PerfilStack}
        options={{
          tabBarLabel: 'Perfil',
          tabBarIcon: ({ color }) => (
            <Text style={{ fontSize: 24, color }}>👤</Text>
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar backgroundColor="#FFF" barStyle="dark-content" />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Auth" component={AuthStack} />
        <Stack.Screen name="Main" component={MainTabs} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
