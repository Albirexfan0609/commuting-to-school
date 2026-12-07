import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import AppTabs from '@/components/app-tabs';
import { StartScreen } from '@/components/start-screen';
import { ThemeColors, useScheme } from '@/constants/theme';
import { useHydrated } from '@/hooks/use-hydrated';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // 常に明るい配色（ナビゲーションには実際の色を渡す）
  const hydrated = useHydrated();
  const scheme = useScheme();
  const c = ThemeColors[scheme];
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = {
    ...base,
    colors: {
      ...base.colors,
      primary: c.primary,
      background: c.bg,
      card: c.surface,
      text: c.text,
      border: c.border,
    },
  };

  // Web のサーバー描画では何も描かない（日付が端末とずれるため。ブラウザで描き直す）
  if (!hydrated) return null;

  return (
    <ThemeProvider value={theme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <AppTabs />
      {/* アプリを開いたときのスタート画面（タブの上に重ねて表示） */}
      <StartScreen />
    </ThemeProvider>
  );
}
