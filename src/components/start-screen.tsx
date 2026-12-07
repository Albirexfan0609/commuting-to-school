import { Image } from 'expo-image';
import { router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Polygon, Polyline } from 'react-native-svg';

import { Button } from '@/components/buttons';
import { FitText } from '@/components/fit-text';
import { FontSize, Palette, Radius, Shadow, Space, ThemeColors } from '@/constants/theme';

/** 消えるときのフェードの時間（ミリ秒） */
const FADE_MS = 400;
/** ふんわり浮かび上がる時間（ミリ秒） */
const APPEAR_MS = 1800;
/** 出てくる部品どうしの時間差（ミリ秒） */
const POP_STAGGER_MS = 400;
/** シィズ君がふわふわ上下する幅（px）と、上がる（下がる）のにかける時間（ミリ秒） */
const BOB_HEIGHT = 14;
const BOB_HALF_MS = 600;

/** 吹き出しのセリフ（アプリを開くたびに 1 つをランダムに選ぶ）。
 *  長いものは、言葉の途中で折り返さないよう改行の位置を決めておく */
const LINES = [
  '今日も一日\n盛り上がるゾ！',
  '今日も一日\n楽しむゾ！',
  '記録を忘れないデ！',
  '自分の時間を\n有意義に使うゾ',
  '応援してるゾ！',
];
/** キャラクター画像の大きさ（453x512 の透過PNG） */
const CHAR_W = 220;
const CHAR_H = 249;
/** 吹き出しがキャラクターの右にはみ出してよい最大の幅 */
const BUBBLE_OVERHANG = 50;
/** 吹き出しの位置（キャラクター画像の左上が 0,0）。羽（右上 x≥176, y≥40）にかからない高さに置く */
const BUBBLE_LEFT = 136;
const BUBBLE_BOTTOM_Y = 4;
/** しっぽの先：シィズ君の頭の右上の輪郭あたり（顔から話しているように見せる） */
const TAIL_TIP = { x: 156, y: 38 };
/** しっぽの付け根（吹き出しの左端から）と太さ */
const TAIL_BASE_X = 12;
const TAIL_BASE_W = 16;
const BORDER = 2;

/**
 * アプリを開いたときに出すスタート画面（吹き出しでしゃべる大喜びのシィズ君＋「今日も一日楽しもう！」＋スタートボタン）。
 * 表示されるとき、シィズ君 → 吹き出し → メッセージ → ボタンの順に、ぼんやりと浮かび上がるように出てくる。
 * スタートボタンを押すと記録画面に進み、スタート画面はふわっと消える。
 */
export function StartScreen() {
  const [visible, setVisible] = useState(true);
  const [opacity] = useState(() => new Animated.Value(1));
  const closing = useRef(false);
  // 0 → 1 で浮かび上がる（キャラクター・吹き出し・メッセージ・ボタンの 4 つ）
  const [pops] = useState(() => [0, 1, 2, 3].map(() => new Animated.Value(0)));
  // 吹き出しのセリフ。画面が表示されたあと（popIn）に 1 回だけ選ぶ。
  // 最初の描画で選ぶと、Web 版ではサーバーで作った HTML と文字が食い違ってエラーになるため
  const [line, setLine] = useState('');
  // 狭い画面でも吹き出しが画面の外に出ないよう、右へのはみ出しを画面の余白までにする
  // 画面の幅は表示後に測る（最初の描画で使うと、Web 版でサーバーの HTML と食い違うため）
  const [screenW, setScreenW] = useState(0);
  const overhang =
    screenW === 0
      ? BUBBLE_OVERHANG
      : Math.max(0, Math.min(BUBBLE_OVERHANG, (screenW - CHAR_W) / 2 - Space.sm));
  // 吹き出しの幅（はみ出さないよう左へずらすのに使う）
  const [bubbleW, setBubbleW] = useState(0);
  const bubbleLeft = Math.min(BUBBLE_LEFT, CHAR_W + overhang - bubbleW);
  const popped = useRef(false);
  // 0 → 1 → 0 をくり返して、シィズ君（と吹き出し）をふわふわ上下させる
  const [bob] = useState(() => new Animated.Value(0));
  const bobLoop = useRef<Animated.CompositeAnimation | null>(null);

  /** 浮かび上がったあとに上下の揺れを始める（端末で「動きを減らす」がオンなら揺らさない） */
  const startBob = async () => {
    const reduceMotion = await AccessibilityInfo.isReduceMotionEnabled().catch(() => false);
    if (reduceMotion || closing.current) return;
    const half = (toValue: number) =>
      Animated.timing(bob, {
        toValue,
        duration: BOB_HALF_MS,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });
    bobLoop.current = Animated.loop(Animated.sequence([half(1), half(0)]));
    bobLoop.current.start();
  };

  const popIn = () => {
    if (popped.current) return;
    popped.current = true;
    setLine(LINES[Math.floor(Math.random() * LINES.length)]);
    Animated.stagger(
      POP_STAGGER_MS,
      pops.map((v) =>
        Animated.timing(v, {
          toValue: 1,
          duration: APPEAR_MS,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ),
    ).start(() => {
      startBob();
    });
  };

  /** 浮かび上がる見た目（透明でほんの少し大きい状態から、ゆっくり濃くなって元の大きさに落ち着く） */
  const popStyle = (v: Animated.Value) => ({
    opacity: v,
    transform: [
      { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) },
      { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1.04, 1] }) },
    ],
  });

  const start = () => {
    if (closing.current) return;
    closing.current = true;
    bobLoop.current?.stop();
    // 記録画面（記録タブのいちばん上）へ
    router.navigate('/');
    Animated.timing(opacity, { toValue: 0, duration: FADE_MS, useNativeDriver: true }).start(() =>
      setVisible(false),
    );
  };

  if (!visible) return null;

  return (
    <Animated.View style={[styles.overlay, { opacity }]}>
      <View
        // 画面が表示されたら OS の起動画面（app.json の splash）を消す
        // 表示されたら起動画面を消してから、中身を浮かび上がらせる
        onLayout={(e) => {
          setScreenW(e.nativeEvent.layout.width);
          SplashScreen.hideAsync().catch(() => {});
          popIn();
        }}
        style={styles.content}>
        <Animated.View
          style={[
            styles.characterArea,
            {
              transform: [
                { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -BOB_HEIGHT] }) },
              ],
            },
          ]}>
          {/* シィズ君の右上に出る吹き出し。しっぽは頭（顔）の輪郭に向かってのびる */}
          <Animated.View pointerEvents="none" style={[styles.bubbleLayer, popStyle(pops[1])]}>
            {line !== '' && (
              <>
                {/* 置き場所の幅を広く取り、吹き出しは文字の長さに合わせて縮む（左端そろえ） */}
                <View style={[styles.bubbleSlot, { left: bubbleLeft }]}>
                  <View
                    onLayout={(e) => setBubbleW(e.nativeEvent.layout.width)}
                    style={styles.bubble}>
                    <Text style={styles.bubbleText}>{line}</Text>
                  </View>
                </View>
                <BubbleTail left={bubbleLeft} />
              </>
            )}
          </Animated.View>
          <Animated.View style={popStyle(pops[0])}>
            <Image
            source={require('@/assets/images/character-start.png')}
              style={styles.character}
              contentFit="contain"
              accessible={false}
            />
          </Animated.View>
        </Animated.View>
        <Animated.View style={[styles.messageWrap, popStyle(pops[2])]}>
          <FitText fontSize={FontSize.title2} minFontSize={FontSize.headline} style={styles.message}>
            今日も一日楽しもう！
          </FitText>
        </Animated.View>
        <Animated.View style={[styles.buttonWrap, popStyle(pops[3])]}>
          <Button label="スタート" onPress={start} />
        </Animated.View>
      </View>
    </Animated.View>
  );
}

/** 吹き出しのしっぽ（付け根は吹き出しの下の枠、先はシィズ君の頭）。枠の線を消して吹き出しとつなげる */
function BubbleTail({ left }: { left: number }) {
  const y0 = BUBBLE_BOTTOM_Y - BORDER - 0.5; // 吹き出しの下の枠に重ねる
  const x1 = left + TAIL_BASE_X;
  const x2 = x1 + TAIL_BASE_W;
  const { x, y } = TAIL_TIP;
  return (
    <Svg style={styles.tail} width={CHAR_W + BUBBLE_OVERHANG} height={TAIL_TIP.y + 4}>
      <Polygon points={`${x1},${y0} ${x2},${y0} ${x},${y}`} fill={Palette.surface} />
      <Polyline
        points={`${x1},${y0 + BORDER} ${x},${y} ${x2},${y0 + BORDER}`}
        fill="none"
        stroke={Palette.primary}
        strokeWidth={BORDER}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    // 起動画面（app.json の splash）と同じ色にして、切り替わりを目立たせない
    backgroundColor: ThemeColors.light.bg,
    zIndex: 1000,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Space.xxl,
    paddingHorizontal: Space.xxl,
  },
  // 吹き出しをシィズ君に重ねて置くための土台（キャラクターの大きさと同じ）
  characterArea: { width: CHAR_W, height: CHAR_H },
  character: { width: CHAR_W, height: CHAR_H },
  // 吹き出しとしっぽを、キャラクター画像と同じ座標で重ねる
  bubbleLayer: { ...StyleSheet.absoluteFill, zIndex: 1 },
  bubbleSlot: {
    position: 'absolute',
    bottom: CHAR_H - BUBBLE_BOTTOM_Y,
    width: 160,
    alignItems: 'flex-start',
  },
  bubble: {
    paddingHorizontal: Space.md,
    paddingVertical: Space.sm,
    borderRadius: Radius.lg,
    backgroundColor: Palette.surface,
    borderWidth: BORDER,
    borderColor: Palette.primary,
    ...Shadow.card,
  },
  bubbleText: {
    fontSize: FontSize.footnote,
    lineHeight: 19,
    fontWeight: '800',
    color: Palette.text,
    textAlign: 'center',
  },
  tail: { position: 'absolute', left: 0, top: 0, overflow: 'visible' },
  messageWrap: { alignSelf: 'stretch' },
  message: {
    fontWeight: '800',
    color: Palette.primary,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  // 押しやすいよう横幅を広めに取る
  buttonWrap: { width: '100%', maxWidth: 320, marginTop: Space.sm },
});
