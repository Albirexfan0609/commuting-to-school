import { router } from 'expo-router';
import { useCallback, useRef, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { TourOverlay } from '@/components/tour';
import { BottomTabInset, MaxContentWidth, MinTouch, Palette } from '@/constants/theme';
import type { TourScreen } from '@/lib/tour';

type PageProps = {
  /** タイトル上の小さな一言 */
  eyebrow?: string;
  title: string;
  /** 戻るボタンを出す（Stack の子画面） */
  showBack?: boolean;
  /** ヘッダー右側 */
  right?: ReactNode;
  children: ReactNode;
  /** 画面下部（タブバーの上）に固定するボタン類 */
  footer?: ReactNode;
  /** この画面でチュートリアル（実際の画面を使った説明）を表示する */
  tour?: TourScreen;
};

/** モック共通の画面レイアウト：小見出し＋大見出し＋スクロール本文＋下部固定ボタン */
export function Page({ eyebrow, title, showBack, right, children, footer, tour }: PageProps) {
  const insets = useSafeAreaInsets();
  // Web は下タブが本文の外（下）にあるので、タブ分の余白はいらない
  const bottomInset = Platform.OS === 'web' ? 0 : insets.bottom + BottomTabInset;
  const scrollRef = useRef<ScrollViewInstance>(null);
  const scrollY = useRef(0);
  const scrollBy = useCallback((dy: number) => {
    scrollRef.current?.scrollTo({ y: Math.max(0, scrollY.current + dy), animated: true });
  }, []);

  return (
    <View style={styles.root}>
      <ScrollView
        ref={scrollRef}
        style={styles.root}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onScroll={(e) => {
          scrollY.current = e.nativeEvent.contentOffset.y;
        }}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Platform.OS === 'web' ? insets.top + 20 : insets.top + 12,
            paddingBottom: (footer ? 16 : bottomInset) + 16,
          },
        ]}>
        <View style={styles.inner}>
          <View style={styles.header}>
            {showBack && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="戻る"
                onPress={() => router.back()}
                hitSlop={8}
                style={styles.back}>
                <Icon name="chevron.left" size={20} color={Palette.text} fallback="‹" />
              </Pressable>
            )}
            <View style={{ flex: 1 }}>
              {eyebrow && <Text style={styles.eyebrow}>{eyebrow}</Text>}
              <Text style={styles.title}>{title}</Text>
            </View>
            {right}
          </View>
          {children}
        </View>
      </ScrollView>
      {footer && (
        <View style={[styles.footer, { paddingBottom: bottomInset + 12 }]}>
          <View style={styles.inner}>{footer}</View>
        </View>
      )}
      {tour && <TourOverlay screen={tour} scrollBy={scrollBy} />}
    </View>
  );
}

export function Card({
  children,
  style,
  muted,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  muted?: boolean;
}) {
  return <View style={[styles.card, muted && styles.cardMuted, style]}>{children}</View>;
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{children}</Text>
      {right}
    </View>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return <Text style={styles.fieldLabel}>{children}</Text>;
}

export function Note({ children }: { children: ReactNode }) {
  return <Text style={styles.note}>{children}</Text>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Palette.bg },
  content: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 16 },
  inner: { width: '100%', maxWidth: MaxContentWidth, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: MinTouch },
  back: {
    width: 36,
    height: MinTouch,
    marginLeft: -8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: { fontSize: 12, color: Palette.textSub, fontWeight: '500' },
  title: { fontSize: 28, fontWeight: '800', color: Palette.text, letterSpacing: 0.5 },
  card: { backgroundColor: Palette.surface, borderRadius: 20, padding: 16, gap: 12 },
  cardMuted: { backgroundColor: Palette.surfaceMuted },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: Palette.text },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: Palette.textSub },
  note: { fontSize: 12, color: Palette.textSub, textAlign: 'center' },
  footer: {
    paddingTop: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    backgroundColor: Palette.bg,
  },
});
