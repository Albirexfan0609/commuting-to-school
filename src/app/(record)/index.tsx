import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { IconButton, RowButton } from '@/components/buttons';
import { GoalProgressList, StreakSummary } from '@/components/goal-progress';
import { Icon } from '@/components/icon';
import { TodayLogRow } from '@/components/log-card';
import { Card, Note, Page, SectionTitle } from '@/components/page';
import { RideCard } from '@/components/ride-card';
import { TourTarget } from '@/components/tour';
import { Palette } from '@/constants/theme';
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
      tour="record"
      right={
        <IconButton
          icon="square.grid.2x2"
          fallback="▦"
          label="カテゴリー編集"
          onPress={() => router.navigate('/categories')}
        />
      }>
      <Text style={styles.date}>{formatMonthDay(today)}</Text>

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
  date: { fontSize: 13, color: Palette.textSub, marginTop: -8 },
  manualRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  manualText: { fontSize: 15, fontWeight: '700', color: Palette.primary },
  manualHint: { fontSize: 12, color: Palette.textSub, marginTop: 2, marginLeft: 22 },
  todaySection: { gap: 16 },
  goalHint: { fontSize: 12, color: Palette.textSub, marginTop: 2 },
  hint: { fontSize: 11, color: Palette.textFaint, textAlign: 'right' },
  empty: { fontSize: 14, color: Palette.textSub, textAlign: 'center', paddingVertical: 8 },
});
