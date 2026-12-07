import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { HistoryLogRow } from '@/components/log-card';
import { Card, Note, Page } from '@/components/page';
import { TourTarget } from '@/components/tour';
import { FontSize, Palette, Space } from '@/constants/theme';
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
        <Image
          source={require('@/assets/images/character-history.png')}
          style={styles.character}
          contentFit="contain"
          accessible={false}
          pointerEvents="none"
        />
      }>
      {days.length === 0 ? (
        <TourTarget id="history.list" style={styles.belowCharacter}>
          <Card>
            <Text style={styles.empty}>まだ記録がありません</Text>
          </Card>
        </TourTarget>
      ) : (
        days.map((day, i) => (
          <DayWrap key={day.date} first={i === 0}>
            <View style={styles.dayHeader}>
              <View style={styles.dayTitleRow}>
                <Text style={styles.dayTitle} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                  {formatMonthDay(day.date)}
                </Text>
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
    <TourTarget id="history.list" style={[styles.day, styles.firstDay]}>
      {children}
    </TourTarget>
  ) : (
    <View style={styles.day}>{children}</View>
  );
}

const styles = StyleSheet.create({
  // 391x512 の透過PNG。記録・振り返りと同じ高さ112・同じ位置（振り返りと同じ負のマージン）
  character: { width: 86, height: 112, marginTop: -16, marginBottom: -46 },
  // 空表示のカードは横幅いっぱいなので、キャラクターの下端（見出しから 46 はみ出す）と重ならないよう下げる
  belowCharacter: { marginTop: 30 },
  // 最初の日の見出し（日付・合計）は左寄せでキャラクターと重ならないので、見出し「履歴」に詰める
  firstDay: { marginTop: 0 },
  day: { gap: Space.sm, marginTop: Space.sm },
  dayHeader: { gap: Space.xxs },
  dayTitleRow: { flexDirection: 'row', alignItems: 'center', gap: Space.sm },
  // 日付の見出しは大きく太く（ひと目で日の区切りがわかるように）
  dayTitle: {
    fontSize: FontSize.title3,
    fontWeight: '800',
    color: Palette.text,
    fontVariant: ['tabular-nums'],
    flexShrink: 1,
  },
  today: { fontSize: FontSize.footnote, fontWeight: '700', color: Palette.primary },
  dayTotal: { fontSize: FontSize.callout, fontWeight: '600', color: Palette.textSub, fontVariant: ['tabular-nums'] },
  dayCard: { padding: 0, gap: 0, overflow: 'hidden' },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: Palette.border, marginLeft: Space.lg },
  empty: { fontSize: FontSize.callout, color: Palette.textSub, textAlign: 'center', paddingVertical: Space.lg },
});
