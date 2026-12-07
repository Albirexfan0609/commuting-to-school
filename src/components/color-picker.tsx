import { Pressable, StyleSheet, View } from 'react-native';

import { Palette } from '@/constants/theme';

/** 色相（列）。読み上げ用の名前つき */
const HUES: { h: number; name: string }[] = [
  { h: 0, name: '赤' },
  { h: 25, name: 'オレンジ' },
  { h: 45, name: '黄色' },
  { h: 75, name: '黄緑' },
  { h: 120, name: '緑' },
  { h: 160, name: '青緑' },
  { h: 190, name: '水色' },
  { h: 215, name: '青' },
  { h: 245, name: '藍色' },
  { h: 275, name: '紫' },
  { h: 310, name: '赤紫' },
  { h: 340, name: 'ピンク' },
];

/** 明るさ（行）。上ほど明るい */
const SHADES: { s: number; l: number; name: string }[] = [
  { s: 75, l: 85, name: 'とても明るい' },
  { s: 75, l: 72, name: '明るい' },
  { s: 70, l: 60, name: 'やや明るい' },
  { s: 70, l: 50, name: 'ふつう' },
  { s: 70, l: 40, name: 'やや濃い' },
  { s: 70, l: 30, name: '濃い' },
  { s: 65, l: 20, name: 'とても濃い' },
];

function hslToHex(h: number, s: number, l: number): string {
  const sat = s / 100;
  const lig = l / 100;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = lig - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

type Cell = { hex: string; label: string };

/** 色の表（行ごと）。最後の行は白〜黒のグレー */
const TABLE: Cell[][] = [
  ...SHADES.map((sh) =>
    HUES.map((hu) => ({ hex: hslToHex(hu.h, sh.s, sh.l), label: `${hu.name}・${sh.name}` }))
  ),
  Array.from({ length: HUES.length }, (_, i) => {
    const l = Math.round(100 - (i * 100) / (HUES.length - 1));
    return { hex: hslToHex(0, 0, l), label: i === 0 ? '白' : i === HUES.length - 1 ? '黒' : `グレー${i}` };
  }),
];

const same = (a: string, b: string) => a.trim().toUpperCase() === b.trim().toUpperCase();

type Props = {
  value: string;
  onChange: (hex: string) => void;
};

/**
 * カテゴリーの色を選ぶ。色相 × 明るさの「色の表」からタップで選ぶ。
 * （なぞって選ぶ方式は、指の動きで画面がスクロールしてしまうため、タップだけにしている）
 */
export function ColorPicker({ value, onChange }: Props) {
  return (
    <View style={styles.table} accessibilityRole="radiogroup" accessibilityLabel="表示カラー">
      {TABLE.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.map((c) => {
            const selected = same(c.hex, value);
            return (
              <Pressable
                key={c.hex + r}
                accessibilityRole="radio"
                accessibilityLabel={c.label}
                accessibilityState={{ selected, checked: selected }}
                onPress={() => onChange(c.hex)}
                hitSlop={1}
                style={({ pressed }) => [
                  styles.cell,
                  { backgroundColor: c.hex },
                  c.hex === '#FFFFFF' && styles.cellWhite,
                  selected && styles.cellSelected,
                  pressed && { opacity: 0.7 },
                ]}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

const GAP = 3;

const styles = StyleSheet.create({
  table: { gap: GAP },
  row: { flexDirection: 'row', gap: GAP },
  cell: { flex: 1, aspectRatio: 1, borderRadius: 4 },
  cellWhite: { borderWidth: StyleSheet.hairlineWidth, borderColor: Palette.border },
  // 選ばれているマスは白い内枠＋濃い外枠で囲み、少し大きくする（どんな色の上でも見える）
  cellSelected: {
    borderWidth: 2,
    borderColor: '#FFFFFF',
    outlineWidth: 2,
    outlineColor: Palette.text,
    outlineStyle: 'solid',
    transform: [{ scale: 1.15 }],
    zIndex: 1,
  },
});
