import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MinTouch, Palette } from '@/constants/theme';

type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
  /** 選択中の項目に ● を付ける（登校 / 下校 切り替え用） */
  showDot?: boolean;
};

/** 登校/下校・日/週/月 などの切り替え */
export function Segmented<T extends string>({ options, value, onChange, showDot }: Props<T>) {
  return (
    <View style={styles.track} accessibilityRole="tablist">
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.value)}
            style={[styles.item, selected && styles.itemSelected]}>
            {showDot && selected && <View style={styles.dot} />}
            <Text style={[styles.label, selected && styles.labelSelected]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: Palette.surfaceMuted,
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  item: {
    flex: 1,
    minHeight: MinTouch - 4,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  itemSelected: {
    backgroundColor: Palette.surface,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Palette.primary },
  label: { fontSize: 15, fontWeight: '600', color: Palette.textSub },
  labelSelected: { color: Palette.primary, fontWeight: '700' },
});
