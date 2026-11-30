import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { IconButton, RowButton } from '@/components/buttons';
import { Icon } from '@/components/icon';
import { HistoryLogRow } from '@/components/log-card';
import { Card, Note, Page } from '@/components/page';
import { TourTarget } from '@/components/tour';
import { Palette } from '@/constants/theme';
import { useCategories } from '@/lib/categories';
import { formatDuration, formatMonthDay, todayKey } from '@/lib/date';
import { compareWithinDay, confirmDeleteLog, useLogs } from '@/lib/logs';
import type { CommuteLog } from '@/lib/types';

type DayGroup = { date: string; logs: CommuteLog[]; total: number };

function groupByDate(logs: CommuteLog[]): DayGroup[] {
  const map = new Map<string, CommuteLog[]>();
  for (const log of logs) {
    const list = map.get(log.date);
    if (list) list.push(log);
    else map.set(log.date, [log]);
  }
  return [...map.entries()]
    .sort(([a], [b]) => b.localeCompare(a)) // 新しい日付が上
    .map(([date, dayLogs]) => ({
      date,
      logs: [...dayLogs].sort(compareWithinDay),
      total: dayLogs.reduce((s, l) => s + l.durationMinutes, 0),
    }));
}

export default function HistoryScreen() {
  const categories = useCategories();
  const today = todayKey();
  const logs = useLogs();
  const days = groupByDate(logs);

  return (
    <Page
      eyebrow="小さな積み重ねを見返そう"
      title="履歴"
      tour="history"
      right={
        <IconButton
          icon="square.grid.2x2"
          fallback="▦"
          label="カテゴリー編集"
          onPress={() => router.navigate('/categories')}
        />
      }>
      <TourTarget id="history.add">
        <RowButton onPress={() => router.push('/history-manual')}>
          <View style={styles.addRow}>
            <Icon name="plus" size={14} color={Palette.primary} fallback="+" />
            <Text style={styles.addText}>記録を手動で追加</Text>
          </View>
        </RowButton>
      </TourTarget>

      {days.length === 0 ? (
        <TourTarget id="history.list">
          <Card>
            <Text style={styles.empty}>まだ記録がありません</Text>
          </Card>
        </TourTarget>
      ) : (
        days.map((day, i) => (
          <DayWrap key={day.date} first={i === 0}>
            <View style={styles.dayHeader}>
              <View style={styles.dayTitleRow}>
                <Text style={styles.dayTitle}>{formatMonthDay(day.date)}</Text>
                {day.date === today && <Text style={styles.today}>今日</Text>}
              </View>
              <Text style={styles.dayTotal}>合計 {formatDuration(day.total)}</Text>
            </View>
            <Card style={styles.dayCard}>
              {day.logs.map((log, i) => (
                <View key={log.id}>
                  {i > 0 && <View style={styles.divider} />}
                  <HistoryLogRow
                    log={log}
                    categories={categories}
                    onLongPress={() => confirmDeleteLog(log)}
                  />
                </View>
              ))}
            </Card>
          </DayWrap>
        ))
      )}

      {days.length > 0 && <Note>記録を長押しすると削除できます</Note>}
    </Page>
  );
}

/** 1 日分のまとまり。いちばん上の日はチュートリアルで説明する対象にする */
function DayWrap({ first, children }: { first: boolean; children: ReactNode }) {
  return first ? (
    <TourTarget id="history.list" style={styles.day}>
      {children}
    </TourTarget>
  ) : (
    <View style={styles.day}>{children}</View>
  );
}

const styles = StyleSheet.create({
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  addText: { fontSize: 15, fontWeight: '700', color: Palette.primary },
  day: { gap: 8 },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dayTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dayTitle: { fontSize: 16, fontWeight: '800', color: Palette.text },
  today: { fontSize: 12, fontWeight: '700', color: Palette.primary },
  dayTotal: { fontSize: 14, fontWeight: '700', color: Palette.textSub },
  dayCard: { padding: 0, gap: 0, overflow: 'hidden' },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: Palette.border, marginLeft: 16 },
  empty: { fontSize: 14, color: Palette.textSub, textAlign: 'center', paddingVertical: 16 },
});
