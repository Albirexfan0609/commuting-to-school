import { Pressable, StyleSheet, View, type SwitchProps } from 'react-native';

import { Palette } from '@/constants/theme';

const TRACK_W = 51;
const TRACK_H = 31;
const THUMB = 27;
const GAP = (TRACK_H - THUMB) / 2;

// CSS のトランジション（react-native-web が対応）
const transition = {
  transitionProperty: 'background-color, transform',
  transitionDuration: '200ms',
  transitionTimingFunction: 'ease-out',
} as object;

/** Web 用：iPhone の UISwitch に近い見た目のスイッチ */
export function Switch({ value, onValueChange, disabled, trackColor, style }: SwitchProps) {
  const on = !!value;
  const trackOn = (trackColor?.true as string | undefined) ?? Palette.primary;
  const trackOff = Palette.border;
  return (
    <Pressable
      accessibilityRole="switch"
      aria-checked={on}
      accessibilityState={{ checked: on, disabled: !!disabled }}
      disabled={disabled}
      onPress={() => onValueChange?.(!on)}
      hitSlop={8}
      style={[
        styles.track,
        transition,
        { backgroundColor: on ? trackOn : trackOff },
        disabled && { opacity: 0.4 },
        style,
      ]}>
      <View
        style={[styles.thumb, transition, { transform: [{ translateX: on ? TRACK_W - THUMB - GAP * 2 : 0 }] }]}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: TRACK_W,
    height: TRACK_H,
    borderRadius: TRACK_H / 2,
    padding: GAP,
    justifyContent: 'center',
    cursor: 'pointer',
  },
  thumb: {
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    backgroundColor: Palette.highlight,
    boxShadow: '0px 3px 8px rgba(0,0,0,0.15), 0px 3px 1px rgba(0,0,0,0.06)',
  },
});
