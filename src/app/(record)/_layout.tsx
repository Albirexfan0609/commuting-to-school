import { Stack } from 'expo-router';

import { Palette } from '@/constants/theme';

/** 記録タブ内の画面遷移（ホーム → 記録スタート / 保存前の確認 / 手動記録） */
export default function RecordLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Palette.bg },
      }}
    />
  );
}
