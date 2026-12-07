import { useId, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ColorValue } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { FontSize, MinTouch, Palette, Radius, Space } from '@/constants/theme';
import type { Category } from '@/lib/types';

/** 端のフェードの幅 */
const FADE_W = 40;
/** スクロールの端とみなす余裕（px） */
const EDGE = 4;

/** カテゴリーを横スクロールで選ぶチップ */
export function CategoryChips({
  categories,
  value,
  onChange,
  background = Palette.surface,
}: {
  categories: Category[];
  value: string;
  onChange: (id: string) => void;
  /** チップを置く場所の背景色（端のフェードをこの色にする） */
  background?: ColorValue;
}) {
  const [viewW, setViewW] = useState(0);
  const [contentW, setContentW] = useState(0);
  const [x, setX] = useState(0);
  const overflow = contentW > viewW + EDGE;
  // まだ右に続きがある／左に戻れるときだけ、その端をぼかして「横に動かせる」ことを伝える
  const showRight = overflow && x + viewW < contentW - EDGE;
  const showLeft = overflow && x > EDGE;
  // 白いカードの上では、チップを薄い色にして形がわかるようにする
  const chipBg = background === Palette.surface ? Palette.surfaceMuted : Palette.surface;

  return (
    <View style={styles.scroll}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onLayout={(e) => setViewW(e.nativeEvent.layout.width)}
        onContentSizeChange={(w) => setContentW(w)}
        onScroll={(e) => setX(e.nativeEvent.contentOffset.x)}
        contentContainerStyle={styles.row}>
        {categories.map((c) => {
          const selected = c.id === value;
          return (
            <Pressable
              key={c.id}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => onChange(c.id)}
              style={[styles.chip, { backgroundColor: chipBg }, selected && styles.chipSelected]}>
              <Text numberOfLines={1} style={[styles.label, selected && styles.labelSelected]}>
                {c.name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {showLeft && <Fade color={background} side="left" />}
      {showRight && <Fade color={background} side="right" />}
    </View>
  );
}

function Fade({ color, side }: { color: ColorValue; side: 'left' | 'right' }) {
  const id = `fade-${useId().replace(/:/g, '')}`;
  return (
    <View pointerEvents="none" style={[styles.fade, side === 'left' ? { left: 0 } : { right: 0 }]}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={color} stopOpacity={side === 'left' ? 1 : 0} />
            <Stop offset="1" stopColor={color} stopOpacity={side === 'left' ? 0 : 1} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  // カードの内側の余白（16）を打ち消して、カードの端まで流れるようにする
  scroll: { marginHorizontal: -Space.lg },
  // 右端にも左と同じ余白を取り、最後のチップが端に貼りつかないようにする
  row: { gap: Space.sm, paddingHorizontal: Space.lg },
  chip: {
    minHeight: MinTouch - 4,
    minWidth: 72,
    paddingHorizontal: Space.lg,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: Palette.primary },
  label: { fontSize: FontSize.body, fontWeight: '700', color: Palette.text },
  labelSelected: { color: Palette.onPrimary },
  fade: { position: 'absolute', top: 0, bottom: 0, width: FADE_W },
});
