import * as Location from 'expo-location';
import { useCallback, useState } from 'react';
import { Linking } from 'react-native';

import { useAlertDialog } from '@/components/ui/alert-dialog';

export function useCurrentLocation() {
  const [loading, setLoading] = useState(false);
  const { showAlert } = useAlertDialog();

  const getCurrentLngLat = useCallback(async (): Promise<[number, number] | null> => {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        showAlert('Falta el permiso de ubicación', 'Habilitalo desde los ajustes del sistema.', [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Abrir ajustes', onPress: () => Linking.openSettings() },
        ]);
        return null;
      }
      const position = await Location.getCurrentPositionAsync({});
      return [position.coords.longitude, position.coords.latitude];
    } finally {
      setLoading(false);
    }
  }, [showAlert]);

  return { getCurrentLngLat, loading };
}
