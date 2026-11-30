import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Palette } from '@/constants/theme';
import { formatDuration } from '@/lib/date';
import type { GoalProgress, Streak } from '@/lib/goals';

/** 背景色に対して読みやすい文字色（明るい色には濃い文字） */
function textOn(hex: string): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return Palette.onPrimary;
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r + 0.587 * g + 0.114 * b > 160 ? Palette.text : Palette.onPrimary;
}

/** 「勉強 2時間10分 / 3時間（72%）」と進捗バー。達成したら「達成！」 */
export function GoalProgressRow({ item }: { item: GoalProgress }) {
  const { category, goal, minutes, ratio, achieved } = item;
  // 切り捨てにして、達成前に 100% と表示されないようにする
  const percent = Math.floor(ratio * 100);
  return (
    <View
      style={[
        styles.row,
        // 達成したらカテゴリーの色をうすく敷く（#RRGGBB のときだけ透明度を付けられる）
        achieved && category.color.length === 7 && { backgroundColor: `${category.color}1F` },
      ]}
      accessible
      accessibilityLabel={`${category.name} ${formatDuration(minutes)} / ${formatDuration(goal)} ${percent}パーセント${achieved ? ' 達成' : ''}`}>
      <View style={styles.header}>
        <View style={[styles.dot, { backgroundColor: category.color }]} />
        <Text style={styles.name} numberOfLines={1}>
          {category.name}
        </Text>
        {achieved && (
          <View style={[styles.badge, { backgroundColor: category.color }]}>
            <Icon name="checkmark" size={10} color={textOn(category.color)} fallback="✓" />
            <Text style={[styles.badgeText, { color: textOn(category.color) }]}>達成！</Text>
          </View>
        )}
      </View>
      <Text style={styles.value}>
        {formatDuration(minutes)}
        <Text style={styles.goal}> / {formatDuration(goal)}</Text>
        <Text style={[styles.percent, achieved && { color: Palette.text }]}>（{percent}%）</Text>
      </Text>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${Math.min(ratio, 1) * 100}%`, backgroundColor: category.color },
          ]}
        />
      </View>
    </View>
  );
}

export function GoalProgressList({ items }: { items: GoalProgress[] }) {
  return (
    <View style={styles.list}>
      {items.map((item) => (
        <GoalProgressRow key={item.category.id} item={item} />
      ))}
    </View>
  );
}

/** 「〇日連続で記録中」 */
export function StreakSummary({ streak }: { streak: Streak }) {
  const { days, recordedToday, todayCounts } = streak;
  let sub: string;
  if (!todayCounts) sub = '今日はお休みの日です（連続は途切れません）';
  else if (recordedToday) sub = '今日の記録もばっちり！';
  else sub = `今日記録すると${days + 1}日連続`;

  return (
    <View style={styles.streak} accessible accessibilityLabel={`${days}日連続で記録中。${sub}`}>
      <View style={styles.flame}>
        <Icon name="flame.fill" size={22} color={Palette.accent} fallback="🔥" />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        {days > 0 ? (
          <Text style={styles.streakMain}>
            <Text style={styles.streakNum}>{days}</Text>日連続で記録中
          </Text>
        ) : (
          <Text style={styles.streakMain}>連続記録をはじめよう</Text>
        )}
        <Text style={[styles.streakSub, !recordedToday && todayCounts && styles.streakCall]}>
          {sub}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 6 },
  row: { gap: 6, borderRadius: 12, padding: 8, marginHorizontal: -8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  name: { flex: 1, fontSize: 14, fontWeight: '700', color: Palette.text },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  badgeText: { fontSize: 11, fontWeight: '800' },
  value: { fontSize: 14, fontWeight: '800', color: Palette.text },
  goal: { fontSize: 13, fontWeight: '600', color: Palette.textSub },
  percent: { fontSize: 12, fontWeight: '600', color: Palette.textSub },
  track: { height: 10, borderRadius: 5, backgroundColor: Palette.surfaceMuted, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flame: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FBF1DC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakMain: { fontSize: 15, fontWeight: '800', color: Palette.text },
  streakNum: { fontSize: 24, fontWeight: '800', color: Palette.primary },
  streakSub: { fontSize: 12, color: Palette.textSub },
  streakCall: { color: Palette.primary, fontWeight: '700' },
});
