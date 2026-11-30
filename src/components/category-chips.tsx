import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { MinTouch, Palette } from '@/constants/theme';
import type { Category } from '@/lib/types';

/** カテゴリーを横スクロールで選ぶチップ */
export function CategoryChips({
  categories,
  value,
  onChange,
}: {
  categories: Category[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      style={styles.scroll}>
      {categories.map((c) => {
        const selected = c.id === value;
        return (
          <Pressable
            key={c.id}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(c.id)}
            style={[styles.chip, selected && styles.chipSelected]}>
            <Text style={[styles.label, selected && styles.labelSelected]}>{c.name}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { marginHorizontal: -16 },
  row: { gap: 8, paddingHorizontal: 16 },
  chip: {
    minHeight: MinTouch - 4,
    minWidth: 80,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: Palette.primary },
  label: { fontSize: 15, fontWeight: '700', color: Palette.text },
  labelSelected: { color: Palette.onPrimary },
});
