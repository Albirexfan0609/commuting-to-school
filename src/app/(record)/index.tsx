import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { RowButton } from '@/components/buttons';
import { GoalProgressList, StreakSummary } from '@/components/goal-progress';
import { Icon } from '@/components/icon';
import { TodayLogRow } from '@/components/log-card';
import { Card, Note, Page, SectionTitle } from '@/components/page';
import { RideCard } from '@/components/ride-card';
import { TourTarget } from '@/components/tour';
import { FontSize, Palette, Space } from '@/constants/theme';
import { useCategories } from '@/lib/categories';
import { formatMonthDay, todayKey } from '@/lib/date';
import { computeStreak, goalProgress, useGoalSettings } from '@/lib/goals';
import { compareWithinDay, confirmDeleteLog, useLogs } from '@/lib/logs';
import { useRideTimer } from '@/lib/ride-timer';
import { rangeOf } from '@/lib/stats';
import { startTour } from '@/lib/tour';

export default function RecordHome() {
  const categories = useCategories();
  const today = todayKey();
  const ride = useRideTimer();

  const logs = useLogs();
  const todayLogs = logs.filter((l) => l.date === today).sort(compareWithinDay);

  const settings = useGoalSettings();
  const streak = computeStreak(logs, today, settings.streakWeekdaysOnly);
  const goals = goalProgress(logs, categories, settings.weeklyGoals, rangeOf('week', today));

  return (
    <Page
      eyebrow="通学を自分の時間に"
      title="記録"
      tour="record">
      <View style={styles.dateRow}>
        <Text style={styles.date}>{formatMonthDay(today)}</Text>
        <Image
          source={require('@/assets/images/character.png')}
          style={styles.character}
          contentFit="contain"
          accessible={false}
          pointerEvents="none"
        />
      </View>

      <Card>
        <StreakSummary streak={streak} />
      </Card>

      <TourTarget id="record.start">
        <RideCard />
      </TourTarget>

      <TourTarget id="record.manual">
        <RowButton onPress={() => router.push({ pathname: '/manual', params: { direction: ride?.direction ?? 'to_school' } })}>
          <View style={styles.manualRow}>
            <Icon name="plus" size={14} color={Palette.primary} fallback="+" />
            <Text style={styles.manualText}>あとから手動で記録</Text>
          </View>
          <Text style={styles.manualHint}>（上記の計測をし忘れた場合に活用）</Text>
        </RowButton>
      </TourTarget>

      <TourTarget id="record.today" style={styles.todaySection}>
        <SectionTitle>今日の記録</SectionTitle>

        <Card>
          {todayLogs.length === 0 ? (
            <Text style={styles.empty}>まだ記録がありません</Text>
          ) : (
            todayLogs.map((log) => (
              <TodayLogRow
                key={log.id}
                log={log}
                categories={categories}
                onLongPress={() => confirmDeleteLog(log)}
              />
            ))
          )}
          {todayLogs.length > 0 && <Text style={styles.hint}>長押しで削除できます</Text>}
        </Card>
      </TourTarget>

      <View style={styles.todaySection}>
        <SectionTitle>今週の目標</SectionTitle>
        {goals.length > 0 ? (
          <Card>
            <GoalProgressList items={goals} />
          </Card>
        ) : (
          <RowButton onPress={() => router.navigate('/plan')}>
            <Text style={styles.manualText}>週の目標を設定する</Text>
            <Text style={styles.goalHint}>（プランタブでカテゴリーごとに設定できます）</Text>
          </RowButton>
        )}
      </View>

      <RowButton onPress={startTour}>
        <View style={styles.manualRow}>
          <Icon name="questionmark.circle" size={16} color={Palette.primary} fallback="?" />
          <Text style={styles.manualText}>チュートリアルを見る</Text>
        </View>
        <Text style={styles.manualHint}>（アプリの使い方を確認できます）</Text>
      </RowButton>

      <Note>自分のペースで通学時間をもっと豊かに</Note>
    </Page>
  );
}

const styles = StyleSheet.create({
  // 日付は画面タイトルより一段小さく、本文より大きく
  date: {
    fontSize: FontSize.title3,
    fontWeight: '700',
    color: Palette.textSub,
    fontVariant: ['tabular-nums'],
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginTop: -Space.sm,
  },
  // 512x409 の横長の透過PNG。他画面のキャラクター（約 88x112 の縦長）と見た目の大きさ（面積）を揃えて 111x89
  // 上下を負のマージンで食い込ませ、行の高さを日付の高さに保つ（タイトルとの間に隙間を作らない）
  character: { width: 111, height: 89, marginTop: -65, marginBottom: 4 },
  manualRow: { flexDirection: 'row', alignItems: 'center', gap: Space.sm },
  manualText: { fontSize: FontSize.body, fontWeight: '700', color: Palette.primary },
  manualHint: { fontSize: FontSize.caption, color: Palette.textSub, marginTop: Space.xxs, marginLeft: Space.xxl },
  todaySection: { gap: Space.lg },
  goalHint: { fontSize: FontSize.caption, color: Palette.textSub, marginTop: Space.xxs },
  hint: { fontSize: FontSize.micro, color: Palette.textFaint, textAlign: 'right' },
  empty: { fontSize: FontSize.callout, color: Palette.textSub, textAlign: 'center', paddingVertical: Space.sm },
});
