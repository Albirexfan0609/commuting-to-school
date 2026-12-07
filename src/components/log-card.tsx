import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FontSize, Palette, Radius, Space } from '@/constants/theme';
import { findCategory } from '@/lib/categories';
import { formatDuration } from '@/lib/date';
import { DIRECTION_LABEL, type Category, type CommuteLog, type Direction } from '@/lib/types';

// 表示用のカテゴリー（自動の色・削除済みの扱い）は lib/categories にまとめている
export { findCategory };

export function DirectionBadge({ direction }: { direction: Direction }) {
  const to = direction === 'to_school';
  return (
    <View style={[styles.badge, { backgroundColor: to ? Palette.primarySoft : Palette.fromSchoolSoft }]}>
      <Text style={[styles.badgeText, { color: to ? Palette.primary : Palette.fromSchoolText }]}>
        {DIRECTION_LABEL[direction]}
      </Text>
    </View>
  );
}

function timeRange(log: CommuteLog) {
  return log.startTime && log.endTime ? `${log.startTime} – ${log.endTime}` : null;
}

/** ホーム「今日の記録」の 1 件 */
export function TodayLogRow({
  log,
  categories,
  onLongPress,
}: {
  log: CommuteLog;
  categories: Category[];
  onLongPress?: () => void;
}) {
  const category = findCategory(categories, log.categoryId);
  const sub = [timeRange(log), log.memo].filter(Boolean).join(' ／ ');
  return (
    <Pressable
      onLongPress={onLongPress}
      delayLongPress={400}
      disabled={!onLongPress}
      accessibilityRole="button"
      accessibilityLabel={`${DIRECTION_LABEL[log.direction]} ${category.name} ${formatDuration(log.durationMinutes)}${log.memo ? ` メモ ${log.memo}` : ''}`}
      accessibilityHint={onLongPress ? '長押しで削除できます' : undefined}
      accessibilityActions={onLongPress ? [{ name: 'longpress', label: '削除' }] : undefined}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'longpress') onLongPress?.();
      }}
      style={({ pressed }) => [styles.todayRow, pressed && { opacity: 0.6 }]}>
      <View style={[styles.accent, { backgroundColor: category.color }]} />
      <View style={{ flex: 1, gap: Space.xs }}>
        <Text style={styles.todayTitle}>
          {DIRECTION_LABEL[log.direction]} ・ {category.name}
        </Text>
        {!!sub && (
          <Text style={styles.sub} numberOfLines={1}>
            {sub}
          </Text>
        )}
      </View>
      <Text style={styles.minutes}>
        {log.durationMinutes}
        <Text style={styles.unit}> 分</Text>
      </Text>
    </Pressable>
  );
}

/** 履歴画面の 1 件。長押しで onLongPress（削除の確認など） */
export function HistoryLogRow({
  log,
  categories,
  onLongPress,
}: {
  log: CommuteLog;
  categories: Category[];
  onLongPress: () => void;
}) {
  const category = findCategory(categories, log.categoryId);
  const range = timeRange(log);
  return (
    <Pressable
      onLongPress={onLongPress}
      delayLongPress={400}
      accessibilityRole="button"
      accessibilityLabel={`${DIRECTION_LABEL[log.direction]} ${category.name} ${formatDuration(log.durationMinutes)}${log.memo ? ` メモ ${log.memo}` : ''}`}
      accessibilityHint="長押しで削除できます"
      accessibilityActions={[{ name: 'longpress', label: '削除' }]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'longpress') onLongPress();
      }}
      style={({ pressed }) => [styles.historyRow, pressed && { backgroundColor: Palette.surfaceMuted }]}>
      <View style={styles.historyTop}>
        <DirectionBadge direction={log.direction} />
        <View style={[styles.dot, { backgroundColor: category.color }]} />
        <Text style={styles.historyTitle} numberOfLines={1}>
          {category.name}
        </Text>
        <Text style={styles.historyDuration}>{formatDuration(log.durationMinutes)}</Text>
      </View>
      {range && <Text style={styles.sub}>{range}</Text>}
      {!!log.memo && <Text style={styles.memo}>{log.memo}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', paddingHorizontal: Space.md, paddingVertical: Space.xs, borderRadius: Radius.sm },
  badgeText: { fontSize: FontSize.caption, fontWeight: '700' },
  todayRow: { flexDirection: 'row', alignItems: 'center', gap: Space.md },
  accent: { width: 4, alignSelf: 'stretch', borderRadius: 2 },
  todayTitle: { fontSize: FontSize.body, fontWeight: '700', color: Palette.text },
  sub: { fontSize: FontSize.caption, color: Palette.textSub },
  minutes: { fontSize: FontSize.title2, fontWeight: '800', color: Palette.text },
  unit: { fontSize: FontSize.callout, fontWeight: '700' },
  historyRow: { paddingHorizontal: Space.lg, paddingVertical: Space.lg, gap: Space.sm, minHeight: 56 },
  historyTop: { flexDirection: 'row', alignItems: 'center', gap: Space.sm },
  historyTitle: { flex: 1, fontSize: FontSize.body, fontWeight: '700', color: Palette.text },
  historyDuration: { fontSize: FontSize.body, fontWeight: '800', color: Palette.text },
  dot: { width: 8, height: 8, borderRadius: 4 },
  memo: { fontSize: FontSize.footnote, color: Palette.text, lineHeight: 20 },
});
