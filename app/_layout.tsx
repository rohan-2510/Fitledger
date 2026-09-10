import { useColorScheme } from '@/hooks/use-color-scheme';
import { DarkTheme, DefaultTheme, ThemeProvider as NavigationThemeProvider } from '@react-navigation/native';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider, useThemeContext } from '../context/ThemeContext';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import React from 'react';
import { View } from 'react-native';

import { ThemeToggle } from '../components/ThemeToggle';
import { Colors } from '../constants/Colors';

export const unstable_settings = {
  anchor: '(tabs)',
};

function RootLayoutContent() {
  const { theme } = useThemeContext();

  const navTheme = {
    ...(theme === 'dark' ? DarkTheme : DefaultTheme),
    colors: {
      ...(theme === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
      background: Colors[theme].background,
      card: Colors[theme].card,
      text: Colors[theme].text,
      border: Colors[theme].border,
      primary: Colors[theme].primary,
    },
  };

  return (
    <NavigationThemeProvider value={navTheme}>
      <View style={{ flex: 1, backgroundColor: Colors[theme].background }}>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: Colors[theme].card },
            headerTintColor: Colors[theme].text,
            headerRight: () => <ThemeToggle size={18} style={{ width: 38, height: 38, borderRadius: 19, marginRight: 8 }} />,
          }}
        >
          <Stack.Screen 
            name="(tabs)" 
            options={{ headerShown: false }} 
          />
          <Stack.Screen name="login" options={{ title: 'Login' }} />
          <Stack.Screen name="register" options={{ title: 'Register' }} />
          <Stack.Screen name="complete-profile" options={{ title: 'Complete Profile' }} />
          <Stack.Screen name="profile-details" options={{ title: 'Profile Details' }} />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
      </View>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RootLayoutContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

