import { useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Palette } from '@/constants/theme';

/** 横方向の色相（赤 → 黄 → 緑 → 水色 → 青 → 紫 → 赤） */
const HUE_STOPS = ['#FF0000', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF', '#FF00FF', '#FF0000'];
const GRAY = '#808080';
const MARKER = 22;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** 色相 h(0-360)・彩度 s(0-1)、明度 50% → #RRGGBB */
function hslToHex(h: number, s: number): string {
  const l = 0.5;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const hex = (x: number) => Math.round(x * 255).toString(16).padStart(2, '0');
  return `#${hex(f(0))}${hex(f(8))}${hex(f(4))}`.toUpperCase();
}

/** #RRGGBB → パレット上の位置（x=色相, y=彩度の低さ） */
function hexToPosition(hex: string): { x: number; y: number } {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return { x: 0.5, y: 0.5 };
  const n = parseInt(m[1], 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  return { x: (((h * 60) + 360) % 360) / 360, y: 1 - clamp(s) };
}

type Props = {
  value: string;
  onChange: (hex: string) => void;
  height?: number;
};

/** 写真のような色選択パレット。触った・なぞった位置の色を選ぶ */
export function ColorPicker({ value, onChange, height = 220 }: Props) {
  const [width, setWidth] = useState(0);
  // 自分で選んだ位置を保持（hex との往復でマーカーがずれないように）
  const [picked, setPicked] = useState<{ hex: string; x: number; y: number } | null>(null);
  const pos = picked && picked.hex === value ? picked : hexToPosition(value);

  const pick = (e: GestureResponderEvent) => {
    if (!width) return;
    const x = clamp(e.nativeEvent.locationX / width);
    const y = clamp(e.nativeEvent.locationY / height);
    const hex = hslToHex(x * 360, 1 - y);
    setPicked({ hex, x, y });
    onChange(hex);
  };

  return (
    <View
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      style={[styles.box, { height }]}
      accessibilityRole="adjustable"
      accessibilityLabel={`表示カラー ${value}`}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={pick}
      onResponderMove={pick}>
      <Svg width="100%" height="100%" pointerEvents="none">
        <Defs>
          <LinearGradient id="hue" x1="0" y1="0" x2="1" y2="0">
            {HUE_STOPS.map((c, i) => (
              <Stop key={i} offset={i / (HUE_STOPS.length - 1)} stopColor={c} />
            ))}
          </LinearGradient>
          <LinearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={GRAY} stopOpacity={0} />
            <Stop offset="1" stopColor={GRAY} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#hue)" />
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#fade)" />
      </Svg>
      {width > 0 && (
        <View
          pointerEvents="none"
          style={[styles.marker, { left: pos.x * width - MARKER / 2, top: pos.y * height - MARKER / 2 }]}>
          <View style={[styles.bar, styles.barH, { left: 0 }]} />
          <View style={[styles.bar, styles.barH, { right: 0 }]} />
          <View style={[styles.bar, styles.barV, { top: 0 }]} />
          <View style={[styles.bar, styles.barV, { bottom: 0 }]} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: Palette.surfaceMuted,
  },
  marker: { position: 'absolute', width: MARKER, height: MARKER },
  bar: { position: 'absolute', backgroundColor: '#000' },
  barH: { width: 7, height: 3, top: MARKER / 2 - 1.5 },
  barV: { width: 3, height: 7, left: MARKER / 2 - 1.5 },
});
