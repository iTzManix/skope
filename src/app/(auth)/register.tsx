import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
import { DatePickerSheet } from '@/components/ui/date-picker-sheet';
import { Icon } from '@/components/ui/icon';
import { useAuth } from '@/features/auth/auth-provider';
import { searchPlaces, type PlaceSuggestion } from '@/features/location/geocode';

const CARNET_MIN_DIGITS = 7;

function toISODateString(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const { showAlert } = useAlertDialog();

  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [carnetUnico, setCarnetUnico] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [direccionQuery, setDireccionQuery] = useState('');
  const [direccionSuggestions, setDireccionSuggestions] = useState<PlaceSuggestion[]>([]);
  const [direccionPlace, setDireccionPlace] = useState<PlaceSuggestion | null>(null);
  const [searching, setSearching] = useState(false);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(async () => {
      if (direccionPlace && direccionQuery === direccionPlace.label) return;
      setSearching(true);
      const results = await searchPlaces(direccionQuery, null);
      setDireccionSuggestions(results);
      setSearching(false);
    }, 350);
    return () => clearTimeout(timeout);
  }, [direccionQuery, direccionPlace]);

  const carnetTrimmed = carnetUnico.trim();
  const carnetError =
    carnetTrimmed.length > 0 && !new RegExp(`^\\d{${CARNET_MIN_DIGITS},}$`).test(carnetTrimmed);

  const canSubmit =
    nombre.trim().length > 0 &&
    apellido.trim().length > 0 &&
    email.trim().length > 0 &&
    password.length >= 6 &&
    password === confirmPassword &&
    !carnetError;

  const handleSubmit = async () => {
    if (password !== confirmPassword) {
      showAlert('Las contraseñas no coinciden', 'Revisá que ambos campos sean iguales.');
      return;
    }
    if (carnetError) {
      showAlert('Carnet único inválido', `Tiene que tener al menos ${CARNET_MIN_DIGITS} dígitos.`);
      return;
    }
    setLoading(true);
    try {
      await signUp({
        email: email.trim(),
        password,
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        carnetUnico: carnetTrimmed || undefined,
        fechaNacimiento: fechaNacimiento ? toISODateString(fechaNacimiento) : undefined,
        direccion: direccionQuery.trim() || undefined,
        ubicacionLng: direccionPlace?.lngLat[0],
        ubicacionLat: direccionPlace?.lngLat[1],
      });
      router.replace({ pathname: '/(auth)/check-email', params: { email: email.trim() } });
    } catch (error: any) {
      showAlert('No se pudo crear la cuenta', error?.message ?? 'Intentá de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-neutral-950">
      <View className="flex-row items-center justify-between px-4 py-3">
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Cerrar"
          className="h-10 w-10 items-center justify-center">
          <Icon name="close" />
        </Pressable>
        <Text className="text-lg font-bold text-black dark:text-white">Crear cuenta</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView
          className="flex-1 px-5"
          contentContainerClassName="gap-5 pb-8 pt-2"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <Card className="gap-3 p-4">
            <Text className="text-lg font-semibold text-black dark:text-white">Cuenta</Text>
            <TextInput
              value={nombre}
              onChangeText={setNombre}
              placeholder="Nombre"
              placeholderTextColor="#A3A3A3"
              className="rounded-xl bg-neutral-100 p-3 text-lg text-black dark:bg-neutral-800 dark:text-white"
            />
            <TextInput
              value={apellido}
              onChangeText={setApellido}
              placeholder="Apellido"
              placeholderTextColor="#A3A3A3"
              className="rounded-xl bg-neutral-100 p-3 text-lg text-black dark:bg-neutral-800 dark:text-white"
            />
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
                placeholder="Contraseña (mínimo 6 caracteres)"
                placeholderTextColor="#A3A3A3"
                secureTextEntry={!showPassword}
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
            <View className="flex-row items-center rounded-xl bg-neutral-100 pr-3 dark:bg-neutral-800">
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirmar contraseña"
                placeholderTextColor="#A3A3A3"
                secureTextEntry={!showConfirmPassword}
                className="flex-1 p-3 text-lg text-black dark:text-white"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={showConfirmPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                onPress={() => setShowConfirmPassword((prev) => !prev)}
                hitSlop={8}>
                <Icon name={showConfirmPassword ? 'visibility-off' : 'visibility'} size={20} />
              </Pressable>
            </View>
          </Card>

          <Card className="gap-3 p-4">
            <Text className="text-lg font-semibold text-black dark:text-white">Datos adicionales</Text>
            <Text className="text-xs text-neutral-500 dark:text-neutral-400">Opcional, se puede completar después</Text>

            <View className="gap-1">
              <TextInput
                value={carnetUnico}
                onChangeText={setCarnetUnico}
                placeholder="Carnet único"
                placeholderTextColor="#A3A3A3"
                keyboardType="number-pad"
                className={`rounded-xl bg-neutral-100 p-3 text-lg text-black dark:bg-neutral-800 dark:text-white ${
                  carnetError ? 'border border-status-pending' : ''
                }`}
              />
              {carnetError && (
                <Text className="px-1 text-xs text-status-pending">
                  Tiene que tener al menos {CARNET_MIN_DIGITS} dígitos.
                </Text>
              )}
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fecha de nacimiento"
              onPress={() => setShowDatePicker(true)}
              className="flex-row items-center gap-2 rounded-xl bg-neutral-100 p-3 dark:bg-neutral-800">
              <Icon name="cake" size={18} />
              <Text className="flex-1 text-lg text-black dark:text-white">
                {fechaNacimiento ? toISODateString(fechaNacimiento) : 'Fecha de nacimiento'}
              </Text>
            </Pressable>

            <View className="relative" style={{ zIndex: 50, elevation: 50 }}>
              <View className="flex-row items-center gap-2 rounded-xl bg-neutral-100 px-3 py-2 dark:bg-neutral-800">
                <Icon name="home" size={18} />
                <TextInput
                  value={direccionQuery}
                  onChangeText={(text) => {
                    setDireccionQuery(text);
                    setDireccionPlace(null);
                  }}
                  placeholder="Dirección"
                  placeholderTextColor="#A3A3A3"
                  className="flex-1 py-1 text-lg text-black dark:text-white"
                />
                {searching && <ActivityIndicator size="small" />}
              </View>

              {direccionSuggestions.length > 0 && (
                <View
                  className="absolute bottom-full left-0 right-0 mb-2 gap-1 rounded-2xl bg-white p-2 shadow-lg dark:bg-neutral-800"
                  style={{ zIndex: 50, elevation: 50 }}>
                  {direccionSuggestions.map((place) => (
                    <Pressable
                      key={place.id}
                      accessibilityRole="button"
                      accessibilityLabel={place.label}
                      onPress={() => {
                        setDireccionQuery(place.label);
                        setDireccionPlace(place);
                        setDireccionSuggestions([]);
                      }}
                      className="flex-row items-center gap-3 rounded-xl px-3 py-2.5 active:bg-neutral-100 dark:active:bg-neutral-700">
                      <Icon name="place" size={18} color="#9CA3AF" />
                      <View className="flex-1">
                        <Text className="text-sm font-semibold text-black dark:text-white" numberOfLines={1}>
                          {place.label}
                        </Text>
                        {!!place.sublabel && (
                          <Text className="text-xs text-neutral-500 dark:text-neutral-400" numberOfLines={1}>
                            {place.sublabel}
                          </Text>
                        )}
                      </View>
                    </Pressable>
                  ))}
                </View>
              )}
            </View>
          </Card>

          <Button label="Crear cuenta" onPress={handleSubmit} loading={loading} disabled={!canSubmit} />
        </ScrollView>
      </KeyboardAvoidingView>

      <DatePickerSheet
        visible={showDatePicker}
        value={fechaNacimiento ?? new Date(2000, 0, 1)}
        maximumDate={new Date()}
        title="Fecha de nacimiento"
        onCancel={() => setShowDatePicker(false)}
        onConfirm={(date) => {
          setFechaNacimiento(date);
          setShowDatePicker(false);
        }}
      />
    </SafeAreaView>
  );
}
