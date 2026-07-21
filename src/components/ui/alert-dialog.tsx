import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { Modal, Text, View } from 'react-native';

import { Button } from './button';

export type AlertButton = {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
};

export type ShowAlert = (title: string, message?: string, buttons?: AlertButton[]) => void;

type AlertConfig = {
  title: string;
  message?: string;
  buttons: AlertButton[];
};

type AlertDialogContextValue = {
  showAlert: ShowAlert;
};

const AlertDialogContext = createContext<AlertDialogContextValue | null>(null);

function buttonVariant(style: AlertButton['style']) {
  if (style === 'destructive') return 'destructive' as const;
  if (style === 'cancel') return 'secondary' as const;
  return 'primary' as const;
}

export function AlertDialogProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<AlertConfig | null>(null);

  const showAlert = useCallback<AlertDialogContextValue['showAlert']>((title, message, buttons) => {
    setConfig({ title, message, buttons: buttons?.length ? buttons : [{ text: 'OK' }] });
  }, []);

  const dismiss = () => setConfig(null);

  return (
    <AlertDialogContext.Provider value={{ showAlert }}>
      {children}
      <Modal visible={!!config} transparent animationType="fade" onRequestClose={dismiss}>
        <View className="flex-1 items-center justify-center bg-black/50 px-8">
          <View className="w-full max-w-sm gap-4 rounded-3xl bg-white p-5 dark:bg-neutral-900">
            <View className="gap-1">
              <Text className="text-lg font-bold text-black dark:text-white">{config?.title}</Text>
              {!!config?.message && (
                <Text className="text-sm text-neutral-500 dark:text-neutral-400">{config.message}</Text>
              )}
            </View>
            <View className={config && config.buttons.length > 2 ? 'gap-2' : 'flex-row gap-3'}>
              {config?.buttons.map((button, index) => (
                <Button
                  key={`${button.text}-${index}`}
                  label={button.text}
                  variant={buttonVariant(button.style)}
                  className={config.buttons.length > 2 ? '' : 'flex-1'}
                  onPress={() => {
                    dismiss();
                    button.onPress?.();
                  }}
                />
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </AlertDialogContext.Provider>
  );
}

export function useAlertDialog() {
  const ctx = useContext(AlertDialogContext);
  if (!ctx) throw new Error('useAlertDialog debe usarse dentro de AlertDialogProvider');
  return ctx;
}
