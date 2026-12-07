import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { FontSize, Palette, Space, useResolveColor } from '@/constants/theme';

type Slice = { key: string; value: number; color: string };

/** ドーナツ型の円グラフ（中央に任意の表示） */
export function DonutChart({
  slices,
  size = 200,
  thickness = 26,
  center,
}: {
  slices: Slice[];
  size?: number;
  thickness?: number;
  center?: ReactNode;
}) {
  const r = (size - thickness) / 2;
  const circumference = 2 * Math.PI * r;
  const total = slices.reduce((s, x) => s + x.value, 0);
  // 隣り合う区間の間にすき間を入れる（1 区間だけなら不要）
  const gap = slices.length > 1 ? 3 : 0;

  const resolve = useResolveColor();
  let offset = 0;
  return (
    <View style={{ width: size, height: size, alignSelf: 'center' }}>
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={resolve(Palette.surfaceMuted)}
            strokeWidth={thickness}
            fill="none"
          />
          {total > 0 &&
            slices.map((s) => {
              const length = (s.value / total) * circumference;
              const dash = Math.max(length - gap, 0);
              const el = (
                <Circle
                  key={s.key}
                  cx={size / 2}
                  cy={size / 2}
                  r={r}
                  stroke={s.color}
                  strokeWidth={thickness}
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-offset}
                  fill="none"
                />
              );
              offset += length;
              return el;
            })}
        </G>
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>{center}</View>
    </View>
  );
}

/** 円形のプログレス（タイマー画面用） */
export function ProgressRing({
  progress,
  size = 240,
  thickness = 12,
  children,
}: {
  progress: number;
  size?: number;
  thickness?: number;
  children?: ReactNode;
}) {
  const r = (size - thickness) / 2;
  const circumference = 2 * Math.PI * r;
  const p = Math.min(Math.max(progress, 0), 1);
  const resolve = useResolveColor();
  return (
    <View style={{ width: size, height: size, alignSelf: 'center' }}>
      <Svg width={size} height={size}>
        <G rotation={-90} origin={`${size / 2}, ${size / 2}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={resolve(Palette.surfaceMuted)}
            strokeWidth={thickness}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={resolve(Palette.primary)}
            strokeWidth={thickness}
            strokeLinecap="round"
            strokeDasharray={`${circumference * p} ${circumference}`}
            fill="none"
          />
        </G>
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>{children}</View>
    </View>
  );
}

type BarDatum = { key: string; label: string; value: number };

/** 縦棒グラフ（値ラベル付き）。highlightKey の棒だけ濃い色にする */
export function BarChart({
  data,
  height = 160,
  highlightKey,
}: {
  data: BarDatum[];
  height?: number;
  highlightKey?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 0);
  // 目盛りの上限をきりのいい数に
  const step = max <= 30 ? 10 : max <= 60 ? 25 : max <= 150 ? 50 : 100;
  const top = Math.max(step, Math.ceil(max / step) * step);
  const ticks = [top, top / 2, 0];

  return (
    <View style={styles.barRoot}>
      <View style={[styles.axis, { height }]}>
        {ticks.map((t) => (
          <Text key={t} style={styles.axisLabel}>
            {t}
          </Text>
        ))}
      </View>
      <View style={{ flex: 1 }}>
        <View style={{ height }}>
          {ticks.map((t, i) => (
            <View
              key={t}
              style={[styles.grid, { top: (height * i) / (ticks.length - 1) }]}
            />
          ))}
          <View style={styles.bars}>
            {data.map((d) => {
              const h = top ? (d.value / top) * height : 0;
              const active = d.key === highlightKey;
              return (
                <View key={d.key} style={styles.barCol}>
                  {d.value > 0 && (
                    <Text style={[styles.value, active && { color: Palette.text }]}>{d.value}</Text>
                  )}
                  <View
                    style={[
                      styles.bar,
                      { height: h, backgroundColor: active ? Palette.primary : Palette.barMuted },
                    ]}
                  />
                </View>
              );
            })}
          </View>
        </View>
        <View style={styles.labels}>
          {data.map((d) => (
            <Text key={d.key} style={styles.label} numberOfLines={1}>
              {d.label}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

type StackSeries = { key: string; name: string; color: string };
type StackBarDatum = { key: string; label: string; total: number; parts: Record<string, number> };

/** 目盛りの上限（分）をきりのいい数にする */
function niceTop(max: number): number {
  const candidates = [30, 60, 90, 120, 180, 240, 300, 360, 480, 600, 900, 1200, 1800, 2400, 3000];
  return candidates.find((c) => c >= max) ?? Math.ceil(max / 600) * 600;
}

/**
 * カテゴリーごとに色分けした積み上げ縦棒グラフ（単位：分）。
 * series の順に下から積む。合計 0 の棒は高さ 0 で、ラベルだけ表示する。
 */
export function StackedBarChart({
  data,
  series,
  height = 180,
  highlightKey,
}: {
  data: StackBarDatum[];
  series: StackSeries[];
  height?: number;
  highlightKey?: string;
}) {
  const max = Math.max(...data.map((d) => d.total), 0);
  const top = niceTop(max);
  const ticks = [top, top / 2, 0];

  return (
    <View style={styles.barRoot}>
      <View style={[styles.axis, { height }]}>
        {ticks.map((t) => (
          <Text key={t} style={styles.axisLabel}>
            {t}
          </Text>
        ))}
      </View>
      <View style={{ flex: 1 }}>
        <View style={{ height }}>
          {ticks.map((t, i) => (
            <View key={t} style={[styles.grid, { top: (height * i) / (ticks.length - 1) }]} />
          ))}
          <View style={styles.bars}>
            {data.map((d) => {
              const parts = series.filter((s) => (d.parts[s.key] ?? 0) > 0);
              const label = [
                `${d.label} ${d.total}分`,
                ...parts.map((s) => `${s.name}${d.parts[s.key]}分`),
              ].join(' ');
              return (
                <View key={d.key} style={styles.barCol} accessible accessibilityLabel={label}>
                  {d.total > 0 && (
                    <Text
                      style={[styles.value, d.key === highlightKey && { color: Palette.text }]}
                      numberOfLines={1}>
                      {d.total}
                    </Text>
                  )}
                  <View style={[styles.stack, { height: (d.total / top) * height }]}>
                    {/* column-reverse で series の先頭を一番下に置く */}
                    {parts.map((s) => (
                      <View
                        key={s.key}
                        style={{
                          height: ((d.parts[s.key] ?? 0) / top) * height,
                          backgroundColor: s.color,
                        }}
                      />
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        </View>
        <View style={styles.labels}>
          {data.map((d) => (
            <Text
              key={d.key}
              style={[styles.label, d.key === highlightKey && styles.labelActive]}
              numberOfLines={1}>
              {d.label}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

/** グラフの色の凡例 */
export function ChartLegend({ series }: { series: StackSeries[] }) {
  return (
    <View style={styles.legend}>
      {series.map((s) => (
        <View key={s.key} style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: s.color }]} />
          <Text style={styles.legendText}>{s.name}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  barRoot: { flexDirection: 'row', gap: Space.sm },
  axis: { justifyContent: 'space-between', marginTop: -6, marginBottom: -6 },
  axisLabel: { fontSize: FontSize.micro, color: Palette.textFaint, textAlign: 'right', minWidth: 20 },
  grid: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: Palette.border,
  },
  bars: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
  },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: '62%', maxWidth: 28, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  value: { fontSize: FontSize.micro, fontWeight: '700', color: Palette.textSub, marginBottom: Space.xxs },
  labels: { flexDirection: 'row', justifyContent: 'space-around', marginTop: Space.sm },
  label: { flex: 1, textAlign: 'center', fontSize: FontSize.caption, color: Palette.textSub },
  labelActive: { color: Palette.primary, fontWeight: '800' },
  stack: {
    width: '62%',
    maxWidth: 28,
    flexDirection: 'column-reverse',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    overflow: 'hidden',
  },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: Space.md, rowGap: Space.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: Space.sm },
  legendDot: { width: 10, height: 10, borderRadius: 3 },
  legendText: { fontSize: FontSize.caption, color: Palette.textSub },
});
