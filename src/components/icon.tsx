import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Text, type ColorValue } from 'react-native';

import { useResolveColor } from '@/constants/theme';

type Props = {
  name: SymbolViewProps['name'];
  size?: number;
  color: ColorValue;
  weight?: SymbolViewProps['weight'];
  /** SF Symbols が無い環境（Android / Web）での代替文字 */
  fallback?: string;
};

/** SF Symbols のアイコン（iOS 前提。他環境では代替文字を表示） */
export function Icon({ name, size = 20, color, weight = 'semibold', fallback = '•' }: Props) {
  // SF Symbols には自動で切り替わる色を渡せないので、今のモードの色にする
  const tint = useResolveColor()(color);
  return (
    <SymbolView
      name={name}
      size={size}
      tintColor={tint}
      weight={weight}
      style={{ width: size, height: size }}
      fallback={<Text style={{ color, fontSize: size * 0.8, lineHeight: size }}>{fallback}</Text>}
    />
  );
}
