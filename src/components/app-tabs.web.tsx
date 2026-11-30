import type { Href } from 'expo-router';
import { Tabs, TabList, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Palette } from '@/constants/theme';

type IconName = ComponentProps<typeof Icon>['name'];

/** Web 用の下タブ（iPhone アプリのタブと同じ並び・アイコン・色） */
export default function AppTabs() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs style={styles.root}>
      <TabSlot style={styles.slot} />
      <TabList style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 6) }]}>
        <TabTrigger name="record" href={'/' as Href} asChild>
          <TabButton icon="timer">記録</TabButton>
        </TabTrigger>
        <TabTrigger name="review" href="/review" asChild>
          <TabButton icon="chart.bar.fill">振り返り</TabButton>
        </TabTrigger>
        <TabTrigger name="history" href="/history" asChild>
          <TabButton icon="clock.arrow.circlepath">履歴</TabButton>
        </TabTrigger>
        <TabTrigger name="categories" href="/categories" asChild>
          <TabButton icon="square.grid.2x2.fill">カテゴリー</TabButton>
        </TabTrigger>
        <TabTrigger name="plan" href="/plan" asChild>
          <TabButton icon="bell.fill">プラン</TabButton>
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

function TabButton({
  children,
  isFocused,
  icon,
  ref: _ref,
  ...props
}: TabTriggerSlotProps & { icon: IconName }) {
  const color = isFocused ? Palette.primary : Palette.textSub;
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: !!isFocused }}
      style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
      <View style={[styles.indicator, isFocused && styles.indicatorActive]}>
        <Icon name={icon} size={22} color={color} />
      </View>
      <Text
        numberOfLines={1}
        style={[styles.label, { color }, isFocused && styles.labelActive]}>
        {children}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.bg },
  slot: { flex: 1 },
  bar: {
    flexDirection: 'row',
    backgroundColor: Palette.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.border,
    paddingTop: 6,
    paddingHorizontal: 4,
  },
  item: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    cursor: 'pointer',
  },
  pressed: { opacity: 0.6 },
  indicator: {
    width: 56,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicatorActive: { backgroundColor: Palette.primarySoft },
  label: { fontSize: 11, fontWeight: '600' },
  labelActive: { fontWeight: '700' },
});
