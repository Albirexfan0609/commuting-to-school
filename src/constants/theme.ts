/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

/** 通学アプリのカラーパレット（モックの深緑×生成り） */
export const Palette = {
  bg: '#F2F4EF',
  surface: '#FFFFFF',
  surfaceMuted: '#E6ECE6',
  primary: '#1E6B55',
  primaryPressed: '#17574A',
  primarySoft: '#DCEBE3',
  text: '#1B2420',
  textSub: '#6B746F',
  textFaint: '#9AA29D',
  border: '#E3E7E2',
  accent: '#E6B450',
  fromSchoolSoft: '#E6E6F5',
  fromSchoolText: '#5A5F9A',
  onPrimary: '#FFFFFF',
} as const;

/** カテゴリーに選べる色 */
export const CategoryColors = ['#1E6B55', '#E6B450', '#B79BC8', '#93A6CF', '#B5BDAE', '#D98C6E'] as const;

/** 片手操作用の最小タップ領域 */
export const MinTouch = 48;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
