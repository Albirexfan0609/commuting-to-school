/**
 * テーマ「青空」の色の定義。シィズ君（白い体・オレンジのくちばし）に合わせた、明るく元気な配色。
 * 端末のライト / ダーク設定に関係なく、常にこの明るい配色で表示する。
 * 色の値はこのファイルだけに書く。画面からは theme.ts の Palette を使う。
 * （+html.tsx からも読むので、CSS などの import は置かない）
 */

const light = {
  /** 画面の背景（ほんのり空色がかった白） */
  bg: '#F5FAFF',
  /** カード */
  surface: '#FFFFFF',
  /** 入力欄・選択前の部品・押した時 */
  surfaceMuted: '#E8F3FC',
  /** テーマカラー（空色。白い文字が読める濃さ） */
  primary: '#0A7BC0',
  primaryPressed: '#08679F',
  primarySoft: '#DDF0FC',
  /** テーマカラーの上の文字 */
  onPrimary: '#FFFFFF',
  text: '#1B2838',
  textSub: '#556579',
  textFaint: '#8794A6',
  border: '#DCE8F3',
  /** 連続記録の炎など、小さな差し色（シィズ君のくちばしのオレンジ） */
  accent: '#F28C28',
  accentSoft: '#FFF0DD',
  danger: '#D64541',
  /** 棒グラフの選ばれていない棒 */
  barMuted: '#C6E4F7',
  fromSchoolSoft: '#EEEBFF',
  fromSchoolText: '#5A4FC4',
  /** チュートリアルの背景を暗くする幕 */
  scrim: 'rgba(20, 40, 70, 0.55)',
  /** チュートリアルの枠 */
  highlight: '#FFFFFF',
  /** Web 版：スマホ画面の外側 */
  backdrop: '#DDEBF7',
} as const;

export type ColorName = keyof typeof light;

/** 常に明るい配色にするため、ダークでも同じ色を使う */
export const ThemeColors: Record<'light' | 'dark', Record<ColorName, string>> = { light, dark: light };

const NAMES = Object.keys(light) as ColorName[];

/** Palette の名前 → CSS 変数名（primarySoft → --c-primary-soft） */
export function cssVarName(name: ColorName) {
  return `--c-${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
}

/** Web 版で使う CSS 変数（常に明るい配色） */
export function themeCss() {
  const vars = NAMES.map((n) => `${cssVarName(n)}:${light[n]};`).join('');
  return `:root{color-scheme:light;${vars}}`;
}

export const COLOR_NAMES = NAMES;
