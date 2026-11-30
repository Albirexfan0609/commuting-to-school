import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon } from '@/components/icon';
import { MinTouch, Palette } from '@/constants/theme';

type ButtonProps = {
  label: string;
  onPress?: () => void;
  icon?: Parameters<typeof Icon>[0]['name'];
  iconFallback?: string;
  variant?: 'primary' | 'secondary';
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
};

/** 画面下部に置く大きなボタン（高さ 56） */
export function Button({
  label,
  onPress,
  icon,
  iconFallback,
  variant = 'primary',
  style,
  disabled,
}: ButtonProps) {
  const primary = variant === 'primary';
  const fg = primary ? Palette.onPrimary : Palette.primary;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        primary ? styles.primary : styles.secondary,
        pressed && (primary ? styles.primaryPressed : styles.secondaryPressed),
        disabled && styles.disabled,
        style,
      ]}>
      {icon && <Icon name={icon} size={16} color={fg} fallback={iconFallback} />}
      <Text style={[styles.label, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

/** 丸いアイコンボタン（ヘッダー右上など） */
export function IconButton({
  icon,
  fallback,
  onPress,
  label,
}: {
  icon: Parameters<typeof Icon>[0]['name'];
  fallback?: string;
  onPress?: () => void;
  label: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.6 }]}>
      <Icon name={icon} size={20} color={Palette.primary} fallback={fallback} />
    </Pressable>
  );
}

/** 一覧の 1 行（右に ›） */
export function RowButton({
  children,
  onPress,
}: {
  children: ReactNode;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: Palette.surfaceMuted }]}>
      <View style={{ flex: 1 }}>{children}</View>
      <Icon name="chevron.right" size={14} color={Palette.textSub} fallback="›" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primary: { backgroundColor: Palette.primary },
  primaryPressed: { backgroundColor: Palette.primaryPressed },
  secondary: { backgroundColor: Palette.surface },
  secondaryPressed: { backgroundColor: Palette.surfaceMuted },
  disabled: { opacity: 0.4 },
  label: { fontSize: 16, fontWeight: '700' },
  iconButton: {
    width: MinTouch,
    height: MinTouch,
    borderRadius: 14,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: Palette.surface,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
});
