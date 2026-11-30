import { Stack } from 'expo-router';

import { Palette } from '@/constants/theme';

export const unstable_settings = { initialRouteName: 'history' };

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
