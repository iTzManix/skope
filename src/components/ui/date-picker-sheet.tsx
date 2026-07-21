import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';

const MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

function daysInMonth(month: number, year: number) {
  return new Date(year, month + 1, 0).getDate();
}

function Column({
  items,
  selectedIndex,
  onSelect,
}: {
  items: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
}) {
  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      {items.map((item, index) => {
        const selected = index === selectedIndex;
        return (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityLabel={item}
            accessibilityState={{ selected }}
            onPress={() => onSelect(index)}
            className={`items-center justify-center rounded-xl py-3 ${selected ? 'bg-primary/10' : ''}`}>
            <Text
              className={
                selected
                  ? 'text-base font-bold text-primary'
                  : 'text-base text-neutral-500 dark:text-neutral-400'
              }>
              {item}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

type DatePickerBodyProps = {
  initialValue: Date;
  maximumDate?: Date;
  title: string;
  onCancel: () => void;
  onConfirm: (date: Date) => void;
};

function DatePickerBody({ initialValue, maximumDate, title, onCancel, onConfirm }: DatePickerBodyProps) {
  const [day, setDay] = useState(initialValue.getDate());
  const [month, setMonth] = useState(initialValue.getMonth());
  const [year, setYear] = useState(initialValue.getFullYear());

  const maxYear = maximumDate?.getFullYear() ?? new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => maxYear - i);
  const dayCount = daysInMonth(month, year);
  const days = Array.from({ length: dayCount }, (_, i) => i + 1);
  const clampedDay = Math.min(day, dayCount);

  return (
    <Pressable onPress={() => {}} className="gap-3 rounded-t-3xl bg-white p-4 dark:bg-neutral-900">
      <View className="flex-row items-center justify-between">
        <Pressable accessibilityRole="button" accessibilityLabel="Cancelar" onPress={onCancel}>
          <Text className="text-base text-neutral-500 dark:text-neutral-400">Cancelar</Text>
        </Pressable>
        <Text className="text-base font-semibold text-black dark:text-white">{title}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Confirmar fecha"
          onPress={() => onConfirm(new Date(year, month, clampedDay))}>
          <Text className="text-base font-semibold text-primary">Listo</Text>
        </Pressable>
      </View>
      <View className="flex-row gap-2" style={{ height: 220 }}>
        <View className="flex-1">
          <Column items={days.map(String)} selectedIndex={clampedDay - 1} onSelect={(i) => setDay(i + 1)} />
        </View>
        <View style={{ flex: 1.6 }}>
          <Column items={MONTHS} selectedIndex={month} onSelect={setMonth} />
        </View>
        <View className="flex-1">
          <Column
            items={years.map(String)}
            selectedIndex={years.indexOf(year)}
            onSelect={(i) => setYear(years[i])}
          />
        </View>
      </View>
    </Pressable>
  );
}

type DatePickerSheetProps = {
  visible: boolean;
  value: Date;
  onCancel: () => void;
  onConfirm: (date: Date) => void;
  maximumDate?: Date;
  title?: string;
};

export function DatePickerSheet({
  visible,
  value,
  onCancel,
  onConfirm,
  maximumDate,
  title = 'Fecha',
}: DatePickerSheetProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <Pressable className="flex-1 justify-end bg-black/50" onPress={onCancel}>
        {visible && (
          <DatePickerBody
            key={value.getTime()}
            initialValue={value}
            maximumDate={maximumDate}
            title={title}
            onCancel={onCancel}
            onConfirm={onConfirm}
          />
        )}
      </Pressable>
    </Modal>
  );
}
