import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { colorScheme as nativewindColorScheme, useColorScheme } from 'nativewind';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import '@/global.css';
import { AlertDialogProvider } from '@/components/ui/alert-dialog';
import { AuthProvider, useAuth } from '@/features/auth/auth-provider';
import { getStoredThemePreference } from '@/features/settings/theme-preference';
import { queryClient } from '@/lib/query-client';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { session, loading } = useAuth();
  const [themeReady, setThemeReady] = useState(false);

  useEffect(() => {
    getStoredThemePreference().then((preference) => {
      nativewindColorScheme.set(preference);
      setThemeReady(true);
    });
  }, []);

  useEffect(() => {
    if (!loading && themeReady) SplashScreen.hideAsync();
  }, [loading, themeReady]);

  if (loading || !themeReady) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="report" options={{ presentation: 'modal' }} />
      </Stack.Protected>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Screen name="auth/callback" />
    </Stack>
  );
}

export default function RootLayout() {
  const { colorScheme } = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <AlertDialogProvider>
          <AuthProvider>
            <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
              <RootNavigator />
            </ThemeProvider>
          </AuthProvider>
        </AlertDialogProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
