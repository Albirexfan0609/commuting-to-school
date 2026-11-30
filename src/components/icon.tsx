import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Text } from 'react-native';

type Props = {
  name: SymbolViewProps['name'];
  size?: number;
  color: string;
  weight?: SymbolViewProps['weight'];
  /** SF Symbols が無い環境（Android / Web）での代替文字 */
  fallback?: string;
};

/** SF Symbols のアイコン（iOS 前提。他環境では代替文字を表示） */
export function Icon({ name, size = 20, color, weight = 'semibold', fallback = '•' }: Props) {
  return (
    <SymbolView
      name={name}
      size={size}
      tintColor={color}
      weight={weight}
      style={{ width: size, height: size }}
      fallback={<Text style={{ color, fontSize: size * 0.8, lineHeight: size }}>{fallback}</Text>}
    />
  );
}
