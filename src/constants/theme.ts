/**
 * アプリ全体の見た目（テーマ「青空」。常に明るい配色）。
 * 色・文字の大きさ・余白・角の丸み・影はこのファイル（色の値は colors.ts）にまとめ、全画面でここを使う。
 */

import '@/global.css';

import { Platform, type ColorValue, type ViewStyle } from 'react-native';

import { COLOR_NAMES, ThemeColors, cssVarName, themeCss, type ColorName } from '@/constants/colors';

export { ThemeColors, type ColorName };

export type Scheme = 'light' | 'dark';

/**
 * 画面で使う色。端末のライト / ダークに関係なく、常に明るい配色にする。
 * - Web: CSS 変数（themeCss で入れる）
 * - iOS / Android: 色の値そのもの
 */
function dynamicColor(name: ColorName): ColorValue {
  if (Platform.OS === 'web') return `var(${cssVarName(name)})`;
  return ThemeColors.light[name];
}

export const Palette = Object.fromEntries(COLOR_NAMES.map((n) => [n, dynamicColor(n)])) as Record<
  ColorName,
  ColorValue
>;

// Web 版：CSS 変数をページに入れる（サーバー描画では +html.tsx が入れる）
if (Platform.OS === 'web' && typeof document !== 'undefined' && !document.getElementById('theme-vars')) {
  const style = document.createElement('style');
  style.id = 'theme-vars';
  style.textContent = themeCss();
  document.head.appendChild(style);
}

const tokenName = new Map<unknown, ColorName>(COLOR_NAMES.map((n) => [Palette[n], n]));

/**
 * Palette の色を、今のモードの実際の色（#RRGGBB）にする。
 * SVG・SF Symbols・ネイティブのタブなど、自動切り替えの色を受け取れない部品に渡すときに使う。
 */
export function resolveColor(color: ColorValue, scheme: Scheme): string {
  const name = tokenName.get(color);
  return name ? ThemeColors[scheme][name] : (color as string);
}

/** 今の配色。常に明るい配色にするので、いつも 'light' */
export function useScheme(): Scheme {
  return 'light';
}

/** resolveColor を今のモードで使う */
export function useResolveColor() {
  const scheme = useScheme();
  return (color: ColorValue) => resolveColor(color, scheme);
}

/** 文字の大きさ（移動中でも読みやすいよう、いちばん小さい文字でも 12） */
export const FontSize = {
  /** バッジ・グラフの目盛り */
  micro: 12,
  /** 補足・注意書き */
  caption: 13,
  /** 小見出し・ラベル */
  footnote: 14,
  /** 一覧の補足 */
  callout: 15,
  /** 本文・ボタン */
  body: 16,
  /** カードの見出し */
  headline: 18,
  title3: 20,
  title2: 24,
  /** 画面タイトル */
  title1: 30,
  /** 大きな数字（時刻など） */
  display: 34,
  hero: 48,
  /** タイマー */
  giant: 64,
} as const;

/** 余白（4 の倍数） */
export const Space = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

/** 角の丸み */
export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

/** 影 */
export const Shadow = {
  /** カード。明るい背景の上でふんわり浮かせる（空色がかった薄い影） */
  card: {
    shadowColor: '#0A4A7A',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  /** 選ばれたタブなど、少し浮かせる */
  raised: {
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  /** 吹き出しなど、大きく浮かせる */
  overlay: {
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
} as const satisfies Record<string, ViewStyle>;

/** 片手操作用の最小タップ領域（Apple の基準 44pt より少し大きめ） */
export const MinTouch = 48;

/** カテゴリーに選べる色（見分けやすい 12 色。最初の 6 色はこれまでの初期カテゴリーの色） */
export const CategoryColors = [
  '#1E6B55',
  '#E6B450',
  '#B79BC8',
  '#93A6CF',
  '#B5BDAE',
  '#D98C6E',
  '#4F7CC2',
  '#5FA8A0',
  '#7C9A3D',
  '#D9534F',
  '#C96B8A',
  '#B08850',
] as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

/* ---- ここから下はテンプレート由来の部品（themed-text など）用。アプリの画面では使わない ---- */

export const Colors = {
  light: {
    text: ThemeColors.light.text,
    background: ThemeColors.light.bg,
    backgroundElement: ThemeColors.light.surface,
    backgroundSelected: ThemeColors.light.surfaceMuted,
    textSecondary: ThemeColors.light.textSub,
  },
  dark: {
    text: ThemeColors.dark.text,
    background: ThemeColors.dark.bg,
    backgroundElement: ThemeColors.dark.surface,
    backgroundSelected: ThemeColors.dark.surfaceMuted,
    textSecondary: ThemeColors.dark.textSub,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: { sans: 'system-ui', serif: 'ui-serif', rounded: 'ui-rounded', mono: 'ui-monospace' },
  default: { sans: 'normal', serif: 'serif', rounded: 'normal', mono: 'monospace' },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: Space.xxs,
  one: Space.xs,
  two: Space.sm,
  three: Space.lg,
  four: Space.xxl,
  five: Space.xxxl,
  six: 64,
} as const;
