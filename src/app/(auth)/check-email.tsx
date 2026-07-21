import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAlertDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import { useAuth } from '@/features/auth/auth-provider';

export default function CheckEmailScreen() {
  const { email } = useLocalSearchParams<{ email?: string }>();
  const { resendConfirmation } = useAuth();
  const { showAlert } = useAlertDialog();
  const [sending, setSending] = useState(false);

  const handleResend = async () => {
    if (!email) return;
    setSending(true);
    try {
      await resendConfirmation(email);
      showAlert('Listo', 'Te reenviamos el correo de confirmación.');
    } catch (error: any) {
      showAlert('No se pudo reenviar', error?.message ?? 'Intentá de nuevo.');
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-neutral-950">
      <View className="flex-1 items-center justify-center gap-4 px-8">
        <View className="h-16 w-16 items-center justify-center rounded-full bg-primary/10">
          <Icon name="email" color="#004AC6" size={28} />
        </View>
        <Text className="text-center text-xl font-bold text-black dark:text-white">Revisá tu correo</Text>
        <Text className="text-center text-sm text-neutral-500 dark:text-neutral-400">
          Te enviamos un link de confirmación{email ? ` a ${email}` : ''}. Abrilo desde tu celular para
          activar tu cuenta.
        </Text>
        <Button
          label="Reenviar correo"
          variant="secondary"
          onPress={handleResend}
          loading={sending}
          disabled={!email}
        />
        <Text
          onPress={() => router.replace('/(auth)/login')}
          className="mt-2 text-sm font-semibold text-primary">
          Volver al inicio de sesión
        </Text>
      </View>
    </SafeAreaView>
  );
}
