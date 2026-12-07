import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, FontSize, MaxContentWidth, MinTouch, Palette, Radius, Shadow, Space } from '@/constants/theme';
import {
  TOUR_STEPS,
  endTour,
  getTourTarget,
  nextTourStep,
  prevTourStep,
  registerTourTarget,
  useTourStep,
  type TourScreen,
} from '@/lib/tour';

type Rect = { x: number; y: number; width: number; height: number };

const PAD = 6; // 囲みの余白
const BUBBLE_SPACE = 190; // 吹き出しを置くのに必要な高さの目安

/** チュートリアルで説明したい部品を囲む */
export function TourTarget({
  id,
  children,
  style,
}: {
  id: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    registerTourTarget(id, ref.current);
    return () => registerTourTarget(id, null);
  }, [id]);
  return (
    <View ref={ref} collapsable={false} style={style}>
      {children}
    </View>
  );
}

/**
 * 画面の上に重ねる説明（Page の中で使う）。
 * 対象の部品が見える位置まで自動でスクロールし、周りを暗くして吹き出しを出す。
 */
export function TourOverlay({
  screen,
  scrollBy,
}: {
  screen: TourScreen;
  scrollBy: (dy: number) => void;
}) {
  const index = useTourStep();
  const step = index === null ? null : TOUR_STEPS[index];
  if (index === null || !step || step.screen !== screen) return null;
  return <Overlay key={index} index={index} scrollBy={scrollBy} />;
}

function Overlay({ index, scrollBy }: { index: number; scrollBy: (dy: number) => void }) {
  const step = TOUR_STEPS[index];
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const rootRef = useRef<ComponentRef<typeof View>>(null);
  const [size, setSize] = useState({ width: window.width, height: window.height });
  const [rect, setRect] = useState<Rect | null>(null);
  const [ready, setReady] = useState(false);

  const bottomReserved = Platform.OS === 'web' ? 0 : insets.bottom + BottomTabInset;

  // 対象の部品の位置を測る（必要ならスクロールしてから測り直す）
  useEffect(() => {
    let cancelled = false;
    let waits = 0;
    let scrolls = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(setTimeout(fn, ms));
    };

    const run = () => {
      if (cancelled) return;
      const root = rootRef.current;
      const target = getTourTarget(step.target);
      if (!root || !target) {
        // 画面を開いた直後はまだ部品が無いことがあるので少し待つ
        if (waits++ < 8) later(run, 120);
        else setReady(true);
        return;
      }
      root.measureInWindow((rx, ry, rw, rh) => {
        target.measureInWindow((x, y, width, height) => {
          if (cancelled) return;
          if (width === 0 && height === 0 && waits++ < 8) {
            later(run, 120);
            return;
          }
          const top = y - ry;
          const visibleTop = insets.top + 16;
          const visibleBottom = rh - bottomReserved - 16;
          const fitsBelow = top >= visibleTop && top + height <= visibleBottom - BUBBLE_SPACE;
          const fitsAbove = top - BUBBLE_SPACE >= visibleTop && top + height <= visibleBottom;
          // 見えていなければ、対象が画面の上の方に来るようにスクロールしてから測り直す
          if (!fitsBelow && !fitsAbove && scrolls++ < 2) {
            scrollBy(top - (visibleTop + 24));
            later(run, 380);
            return;
          }
          setSize({ width: rw, height: rh });
          setRect({ x: x - rx, y: top, width, height });
          setReady(true);
        });
      });
    };

    later(run, 60);
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [step.target, insets.top, bottomReserved, scrollBy, window.width, window.height]);

  const hole = rect && {
    x: Math.max(0, rect.x - PAD),
    y: Math.max(0, rect.y - PAD),
    width: rect.width + PAD * 2,
    height: rect.height + PAD * 2,
  };

  // 吹き出しは対象の下に置く。下に場所が無ければ上、どちらも無ければ画面下
  let bubblePos: ViewStyle = { bottom: bottomReserved + 16 };
  if (hole) {
    const below = hole.y + hole.height + 12;
    const spaceBelow = size.height - bottomReserved - below;
    if (spaceBelow >= BUBBLE_SPACE) bubblePos = { top: below };
    else if (hole.y - 12 - insets.top >= BUBBLE_SPACE) bubblePos = { bottom: size.height - hole.y + 12 };
  } else if (ready) {
    bubblePos = { top: size.height * 0.3 };
  }

  const isFirst = index === 0;
  const isLast = index === TOUR_STEPS.length - 1;

  return (
    <View
      ref={rootRef}
      collapsable={false}
      style={styles.root}
      accessibilityViewIsModal
      // 説明中は後ろの画面を触れないようにする
      onStartShouldSetResponder={() => true}>
      {hole ? (
        <>
          <View style={[styles.dim, { left: 0, right: 0, top: 0, height: hole.y }]} />
          <View style={[styles.dim, { left: 0, right: 0, top: hole.y + hole.height, bottom: 0 }]} />
          <View style={[styles.dim, { left: 0, width: hole.x, top: hole.y, height: hole.height }]} />
          <View
            style={[
              styles.dim,
              { left: hole.x + hole.width, right: 0, top: hole.y, height: hole.height },
            ]}
          />
          <View
            pointerEvents="none"
            style={[
              styles.ring,
              { left: hole.x, top: hole.y, width: hole.width, height: hole.height },
            ]}
          />
        </>
      ) : (
        <View style={[styles.dim, StyleSheet.absoluteFill]} />
      )}

      {ready && (
        <View style={[styles.bubbleWrap, bubblePos]}>
          <View style={styles.bubble} accessibilityLiveRegion="polite">
            <Text style={styles.counter}>
              {index + 1} / {TOUR_STEPS.length}
            </Text>
            <Text style={styles.title}>{step.title}</Text>
            <Text style={styles.text}>{step.text}</Text>
            <View style={styles.actions}>
              <Pressable accessibilityRole="button" onPress={endTour} hitSlop={8} style={styles.textBtn}>
                <Text style={styles.skip}>終了</Text>
              </Pressable>
              <View style={{ flex: 1 }} />
              {!isFirst && (
                <Pressable
                  accessibilityRole="button"
                  onPress={prevTourStep}
                  hitSlop={8}
                  style={styles.textBtn}>
                  <Text style={styles.back}>戻る</Text>
                </Pressable>
              )}
              <Pressable
                accessibilityRole="button"
                onPress={nextTourStep}
                style={({ pressed }) => [styles.next, pressed && { opacity: 0.8 }]}>
                <Text style={styles.nextText}>{isLast ? '完了' : '次へ'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { ...StyleSheet.absoluteFill, zIndex: 100 },
  dim: { position: 'absolute', backgroundColor: Palette.scrim },
  ring: {
    position: 'absolute',
    borderRadius: Radius.lg,
    borderWidth: 2,
    borderColor: Palette.highlight,
  },
  bubbleWrap: { position: 'absolute', left: 16, right: 16, alignItems: 'center' },
  bubble: {
    width: '100%',
    maxWidth: Math.min(MaxContentWidth, 480),
    backgroundColor: Palette.surface,
    borderRadius: Radius.xl,
    padding: Space.lg,
    gap: Space.sm,
    ...Shadow.overlay,
  },
  counter: { fontSize: FontSize.caption, fontWeight: '700', color: Palette.primary },
  title: { fontSize: FontSize.headline, fontWeight: '800', color: Palette.text },
  text: { fontSize: FontSize.callout, lineHeight: 22, color: Palette.textSub },
  actions: { flexDirection: 'row', alignItems: 'center', gap: Space.sm, marginTop: Space.sm },
  textBtn: { minHeight: MinTouch, justifyContent: 'center', paddingHorizontal: Space.sm },
  skip: { fontSize: FontSize.callout, fontWeight: '700', color: Palette.textSub },
  back: { fontSize: FontSize.callout, fontWeight: '700', color: Palette.primary },
  next: {
    minHeight: MinTouch,
    minWidth: 88,
    paddingHorizontal: Space.xl,
    borderRadius: Radius.lg,
    backgroundColor: Palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextText: { fontSize: FontSize.body, fontWeight: '700', color: Palette.onPrimary },
});
