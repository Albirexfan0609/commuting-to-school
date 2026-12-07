import { Stack } from 'expo-router';

import { Palette } from '@/constants/theme';

// 履歴タブの最初の画面（initialRouteName は非推奨になったので anchor を使う）
export const unstable_settings = { anchor: 'history' };

/** 履歴タブ内の画面遷移（履歴 → 手動で記録） */
export default function HistoryLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Palette.bg },
      }}
    />
  );
}
