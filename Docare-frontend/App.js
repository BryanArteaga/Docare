import React from 'react';
import { StatusBar } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import PantallaWelcome from './src/screens/PantallaWelcome';
import PantallaRegistroInicial from './src/screens/PantallaRegistroInicial';
import PantallaLogin from './src/screens/PantallaLogin';
import PantallaSeleccionEnfermedad from './src/screens/PantallaSeleccionEnfermedad';
import PantallaInicio from './src/screens/PantallaInicio';
import PantallaPerfil from './src/screens/PantallaPerfil';
import PantallaRegistroSalud from './src/screens/PantallaRegistroSalud';
import PantallaEjercicios from './src/screens/PantallaEjercicios';
import PantallaPersonalizacion from './src/screens/PantallaPersonalizacion';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Stack para pantallas de autenticación
function AuthStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={PantallaWelcome} />
      <Stack.Screen name="RegistroInicial" component={PantallaRegistroInicial} />
      <Stack.Screen name="Login" component={PantallaLogin} />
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
      <Stack.Screen name="SeleccionEnfermedad" component={PantallaSeleccionEnfermedad} />
      <Stack.Screen name="Personalizacion" component={PantallaPersonalizacion} />
    </Stack.Navigator>
  );
}

// Stack para Personalización
function PersonalizacionStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PersonalizacionMain" component={PantallaPersonalizacion} />
    </Stack.Navigator>
  );
}

// Navegador de pestañas para pantallas principales
function MainTabs() {
  const { theme } = useTheme();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.accentColor,
        tabBarInactiveTintColor: theme.textColor + '66',
        tabBarStyle: {
          backgroundColor: theme.primaryColor,
          borderTopColor: theme.accentColor + '33',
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
        unmountOnBlur: true,
      })}
      listeners={({ navigation }) => ({
        tabPress: (e) => {
          const state = navigation.getState();
          const route = e.target.split('-')[0];
          
          // Encontrar el stack actual del tab
          const tabState = state.routes.find(r => r.name === route)?.state;
          
          // Si el stack tiene más de una pantalla, resetéalo a la principal
          if (tabState && tabState.routes.length > 1) {
            navigation.navigate(route, {
              screen: route === 'Inicio' ? 'InicioMain' : route === 'Ejercicios' ? 'EjerciciosMain' : 'PerfilMain'
            });
          }
        }
      })}
    >
      <Tab.Screen
        name="Inicio"
        component={InicioStack}
        options={{
          tabBarLabel: 'Inicio',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home" color={color} size={size || 24} />
          ),
        }}
      />
      <Tab.Screen
        name="Ejercicios"
        component={EjerciciosStack}
        options={{
          tabBarLabel: 'Ejercicios',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="dumbbell" color={color} size={size || 24} />
          ),
        }}
      />
      <Tab.Screen
        name="Perfil"
        component={PerfilStack}
        options={{
          tabBarLabel: 'Perfil',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account" color={color} size={size || 24} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <StatusBarDinamica />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Auth" component={AuthStack} />
          <Stack.Screen name="Main" component={MainTabs} />
        </Stack.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  );
}

function StatusBarDinamica() {
  const { theme } = useTheme();
  return (
    <StatusBar 
      barStyle={theme.id === 'principal' ? 'dark-content' : 'light-content'}
      backgroundColor="transparent"
      translucent
    />
  );
}
