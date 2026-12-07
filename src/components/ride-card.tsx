import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/buttons';
import { CategoryChips } from '@/components/category-chips';
import { DirectionBadge, findCategory } from '@/components/log-card';
import { Card } from '@/components/page';
import { FontSize, Palette, Radius, Space } from '@/constants/theme';
import { useCategories } from '@/lib/categories';
import { formatElapsed } from '@/lib/date';
import {
  elapsedSeconds,
  stopRide,
  switchRideCategory,
  useNow,
  useRideTimer,
} from '@/lib/ride-timer';
import { DIRECTION_LABEL } from '@/lib/types';

const pad = (n: number) => String(n).padStart(2, '0');
const hhmm = (ms: number) => {
  const d = new Date(ms);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** ホーム画面の乗車タイマー（未計測 / 計測中 / 保存前の確認待ち） */
export function RideCard() {
  const categories = useCategories();
  const ride = useRideTimer();
  const running = !!ride && ride.stoppedAt === null;
  const now = useNow(running);

  if (!ride) {
    return (
      <Card muted style={styles.card}>
        <Text style={styles.title}>これからの通学何をしよう？</Text>
        <Text style={styles.caption}>行き／帰りとやったことを選んで計測をはじめます</Text>
        <Button
          label="記録スタート"
          icon="play.fill"
          iconFallback="▶"
          onPress={() => router.push('/start')}
          style={styles.bigButton}
        />
      </Card>
    );
  }

  if (ride.stoppedAt !== null) {
    return (
      <Card muted style={styles.card}>
        <Text style={styles.title}>計測を止めました</Text>
        <Text style={styles.caption}>内容を確認して保存してください</Text>
        <Button label="内容を確認して保存" onPress={() => router.push('/finish')} />
      </Card>
    );
  }

  const firstStart = ride.segments[0]?.startedAt ?? ride.current.startedAt;
  const total = elapsedSeconds(firstStart, now);
  const currentSec = elapsedSeconds(ride.current.startedAt, now);
  const category = findCategory(categories, ride.current.categoryId);

  const stop = () => {
    stopRide();
    router.push('/finish');
  };

  return (
    <Card muted style={styles.card}>
      <View style={styles.statusRow}>
        <View style={styles.status}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>計測中</Text>
        </View>
        <DirectionBadge direction={ride.direction} />
      </View>

      <View style={styles.clockBox} accessible accessibilityLabel={`経過時間 ${formatElapsed(total)}`}>
        <Text style={styles.clock}>{formatElapsed(total)}</Text>
        <Text style={styles.caption}>
          {hhmm(firstStart)} に{DIRECTION_LABEL[ride.direction]}スタート
        </Text>
      </View>

      <View style={styles.nowRow}>
        <View style={[styles.dot, { backgroundColor: category.color }]} />
        <Text style={styles.nowName}>いま：{category.name}</Text>
        <Text style={styles.nowTime}>{formatElapsed(currentSec)}</Text>
      </View>

      <View style={{ gap: Space.sm }}>
        <Text style={styles.label}>やったことを切り替える</Text>
        <CategoryChips
          categories={categories}
          value={ride.current.categoryId}
          onChange={switchRideCategory}
          background={Palette.surfaceMuted}
        />
        {ride.segments.length > 0 && (
          <Text style={styles.caption}>
            区切った記録：{ride.segments.length}件（記録を終了した後にまとめて確認します）
          </Text>
        )}
      </View>

      <Button
        label="記録を終了する"
        icon="stop.fill"
        iconFallback="■"
        onPress={stop}
        style={styles.bigButton}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: Space.xl, gap: Space.lg },
  title: { fontSize: FontSize.headline, fontWeight: '800', color: Palette.text },
  caption: { fontSize: FontSize.caption, color: Palette.textSub },
  label: { fontSize: FontSize.footnote, fontWeight: '600', color: Palette.textSub },
  bigButton: { minHeight: 72, borderRadius: Radius.xl },
  statusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
    backgroundColor: Palette.primarySoft,
    paddingHorizontal: Space.md,
    paddingVertical: Space.sm,
    borderRadius: Radius.pill,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Palette.primary },
  statusText: { fontSize: FontSize.caption, fontWeight: '700', color: Palette.primary },
  clockBox: { alignItems: 'center', gap: Space.xs },
  clock: {
    fontSize: FontSize.giant,
    fontWeight: '800',
    color: Palette.text,
    fontVariant: ['tabular-nums'],
    letterSpacing: 1,
  },
  nowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
    backgroundColor: Palette.surface,
    borderRadius: Radius.lg,
    paddingHorizontal: Space.lg,
    paddingVertical: Space.md,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  nowName: { flex: 1, fontSize: FontSize.body, fontWeight: '700', color: Palette.text },
  nowTime: { fontSize: FontSize.body, fontWeight: '700', color: Palette.textSub, fontVariant: ['tabular-nums'] },
});
