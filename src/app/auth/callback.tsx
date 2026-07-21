import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { supabase } from '@/lib/supabase';

function extractTokens(url: string) {
  const raw = url.split('#')[1] ?? url.split('?')[1] ?? '';
  const params = new URLSearchParams(raw);
  return {
    accessToken: params.get('access_token'),
    refreshToken: params.get('refresh_token'),
    errorDescription: params.get('error_description'),
  };
}

export default function AuthCallbackScreen() {
  const url = Linking.useLinkingURL();
  const tokens = url ? extractTokens(url) : null;
  const [sessionError, setSessionError] = useState<string | null>(null);
  const error = tokens?.errorDescription ?? sessionError;

  useEffect(() => {
    if (!tokens || tokens.errorDescription || !tokens.accessToken || !tokens.refreshToken) return;

    supabase.auth
      .setSession({ access_token: tokens.accessToken, refresh_token: tokens.refreshToken })
      .then(({ error: signInError }) => {
        if (signInError) setSessionError(signInError.message);
        else router.replace('/');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- depender de `tokens` (objeto nuevo cada render) re-dispararía setSession en loop
  }, [tokens?.accessToken, tokens?.refreshToken, tokens?.errorDescription]);

  return (
    <SafeAreaView className="flex-1 items-center justify-center gap-3 bg-white dark:bg-neutral-950">
      {error ? (
        <>
          <Text className="text-center text-base font-semibold text-status-pending">
            No pudimos confirmar tu cuenta
          </Text>
          <Text className="px-8 text-center text-sm text-neutral-500 dark:text-neutral-400">{error}</Text>
        </>
      ) : (
        <>
          <ActivityIndicator />
          <Text className="text-sm text-neutral-500 dark:text-neutral-400">Confirmando tu cuenta...</Text>
        </>
      )}
    </SafeAreaView>
  );
}
