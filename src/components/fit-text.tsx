import { useState } from 'react';
import { PixelRatio, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

type Props = {
  children: string;
  /** ふだんの文字の大きさ（入りきるときはこの大きさのまま） */
  fontSize: number;
  /** これより小さくはしない */
  minFontSize?: number;
  style?: StyleProp<TextStyle>;
  containerStyle?: StyleProp<ViewStyle>;
};

/**
 * 1 行に収まるよう、入りきらないときだけ文字を小さくするテキスト。
 * 日本語は 1 文字 ≒ 文字の大きさ 1 つ分の幅なので、置かれた幅 ÷ 文字数 で大きさを決める。
 * （「ト」だけ次の行に落ちる・「…」で切れる、を防ぐ。iOS / Android / Web で同じ動きにするため自前で計算）
 */
export function FitText({ children, fontSize, minFontSize = 10, style, containerStyle }: Props) {
  const [width, setWidth] = useState(0);
  const flat = StyleSheet.flatten(style) ?? {};
  const spacing = typeof flat.letterSpacing === 'number' ? flat.letterSpacing : 0;
  // 端末の「文字の大きさ」設定で拡大される分も含めて計算する
  const scale = PixelRatio.getFontScale();
  const chars = [...children].length;

  let size = fontSize;
  if (width > 0 && chars > 0) {
    // 半角文字は全角より狭いので、全角として数えれば必ず入る
    const fit = (width - spacing * chars - 1) / (chars * scale);
    size = Math.max(minFontSize, Math.min(fontSize, Math.floor(fit)));
  }

  return (
    <View style={containerStyle}>
      {/* 余白（padding）を除いた、文字を置ける幅を測る */}
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <Text numberOfLines={1} style={[style, { fontSize: size }]}>
          {children}
        </Text>
      </View>
    </View>
  );
}
