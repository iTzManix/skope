import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAlertDialog } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { useAuth } from '@/features/auth/auth-provider';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const { showAlert } = useAlertDialog();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const canSubmit = email.trim().length > 0 && password.length > 0;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await signIn(email.trim(), password);
    } catch (error: any) {
      showAlert('No se pudo iniciar sesión', error?.message ?? 'Intentá de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-neutral-950">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          contentContainerClassName="justify-center gap-6 px-6"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View className="items-center gap-1">
            <Text className="text-3xl font-bold text-primary">Skope</Text>
            <Text className="text-center text-sm text-neutral-500 dark:text-neutral-400">
              Iniciá sesión para reportar y ver lo que pasa en tu barrio
            </Text>
          </View>

          <Card className="gap-3 p-4">
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              placeholderTextColor="#A3A3A3"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              className="rounded-xl bg-neutral-100 p-3 text-lg text-black dark:bg-neutral-800 dark:text-white"
            />
            <View className="flex-row items-center rounded-xl bg-neutral-100 pr-3 dark:bg-neutral-800">
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Contraseña"
                placeholderTextColor="#A3A3A3"
                secureTextEntry={!showPassword}
                autoComplete="password"
                className="flex-1 p-3 text-lg text-black dark:text-white"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                onPress={() => setShowPassword((prev) => !prev)}
                hitSlop={8}>
                <Icon name={showPassword ? 'visibility-off' : 'visibility'} size={20} />
              </Pressable>
            </View>
          </Card>

          <Button label="Iniciar sesión" onPress={handleSubmit} loading={loading} disabled={!canSubmit} />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Crear cuenta"
            onPress={() => router.push('/(auth)/register')}
            className="items-center py-2">
            <Text className="text-sm text-neutral-500 dark:text-neutral-400">
              ¿No tenés cuenta? <Text className="font-semibold text-primary">Registrate</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
