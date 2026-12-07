import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import semiBold from 'expo-symbols/androidWeights/semiBold';
import { Text, type ColorValue } from 'react-native';

import { useResolveColor } from '@/constants/theme';

type Props = {
  name: SymbolViewProps['name'];
  size?: number;
  color: ColorValue;
  weight?: SymbolViewProps['weight'];
  /** 対応するアイコンが無いときの代替文字 */
  fallback?: string;
};

const WEIGHT = { ios: 'semibold', android: semiBold } as const;

type WebSymbol = NonNullable<Exclude<SymbolViewProps['name'], string>['web']>;

/** SF Symbols 名 → Web で使う Material Symbols 名 */
const WEB_SYMBOLS: Record<string, WebSymbol> = {
  timer: 'timer',
  'chart.bar.fill': 'bar_chart',
  'clock.arrow.circlepath': 'history',
  'square.grid.2x2': 'grid_view',
  'square.grid.2x2.fill': 'grid_view',
  'bell.fill': 'notifications',
  'play.fill': 'play_arrow',
  'stop.fill': 'stop',
  plus: 'add',
  checkmark: 'check',
  'chevron.left': 'chevron_left',
  'chevron.right': 'chevron_right',
  'flame.fill': 'local_fire_department',
  'questionmark.circle': 'help',
};

/** Web 用アイコン：SF Symbols の代わりに Material Symbols を表示する */
export function Icon({ name, size = 20, color, fallback = '•' }: Props) {
  const sf = typeof name === 'string' ? name : name.ios;
  const web = typeof name === 'object' && name.web ? name.web : sf ? WEB_SYMBOLS[sf] : undefined;
  const tint = useResolveColor()(color);
  const fallbackNode = (
    <Text style={{ color, fontSize: size * 0.8, lineHeight: size }}>{fallback}</Text>
  );
  if (!web) return fallbackNode;
  return (
    <SymbolView
      name={{ web }}
      size={size}
      tintColor={tint}
      weight={WEIGHT}
      style={{ width: size, height: size }}
      fallback={fallbackNode}
    />
  );
}
