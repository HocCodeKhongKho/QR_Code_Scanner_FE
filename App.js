import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { C } from './src/ui/tokens';
import { ScannerTabIcon } from './src/ui/icons';
import ExportHost from './src/ui/ExportHost';
import { AppStoreProvider, useApp, useTheme } from './src/store/AppStore';
import ScannerScreen from './src/screens/ScannerScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import SearchScreen from './src/screens/SearchScreen';
import CreateScreen from './src/screens/CreateScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import FormScreen from './src/screens/FormScreen';
import ResultScreen from './src/screens/ResultScreen';
import MultiResultScreen from './src/screens/MultiResultScreen';
import ProductScreen from './src/screens/ProductScreen';
import SplashScreen from './src/screens/SplashScreen';
import PolicyScreen from './src/screens/PolicyScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const ICON = { History: ['time-outline', 'time'], 'Create Code': ['add-circle-outline', 'add-circle'], Settings: ['settings-outline', 'settings'] };

function Tabs() {
  const theme = useTheme();
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: theme.primary,
      tabBarInactiveTintColor: theme.inactive,
      tabBarLabelStyle: { fontSize: 10 },
      tabBarStyle: { backgroundColor: theme.bg, borderTopColor: theme.line },
      tabBarIcon: ({ focused, color, size }) => route.name === 'Scanner'
        ? <ScannerTabIcon size={size + 2} color={color} />
        : <Ionicons name={ICON[route.name][focused ? 1 : 0]} size={size} color={color} />,
    })}>
      <Tab.Screen name="Scanner" component={ScannerScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Create Code" component={CreateScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

function MainApp() {
  const theme = useTheme();
  const { isDark } = useApp() || {};

  const baseTheme = isDark ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...baseTheme,
    dark: !!isDark,
    colors: {
      ...baseTheme.colors,
      primary: theme.primary,
      background: theme.bg,
      card: theme.bg,
      text: theme.text,
      border: theme.line,
      notification: theme.danger,
    },
  };

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} backgroundColor={theme.bg} />
      <NavigationContainer theme={navTheme}>
        <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.bg } }}>
          <Stack.Screen name="Tabs" component={Tabs} />
          <Stack.Screen name="Form" component={FormScreen} />
          <Stack.Screen name="Result" component={ResultScreen} />
          <Stack.Screen name="MultiResult" component={MultiResultScreen} />
          <Stack.Screen name="Search" component={SearchScreen} />
          <Stack.Screen name="Product" component={ProductScreen} />
          <Stack.Screen name="Policy" component={PolicyScreen} />
        </Stack.Navigator>
      </NavigationContainer>
      <ExportHost />
    </>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return (
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <SplashScreen onFinish={() => setShowSplash(false)} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <AppStoreProvider>
        <MainApp />
      </AppStoreProvider>
    </SafeAreaProvider>
  );
}
