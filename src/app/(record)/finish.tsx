import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Button } from '@/components/buttons';
import { DirectionBadge, findCategory } from '@/components/log-card';
import { Card, FieldLabel, Note, Page } from '@/components/page';
import { FontSize, Palette, Radius, Space } from '@/constants/theme';
import { useCategories } from '@/lib/categories';
import { confirmAction } from '@/lib/confirm';
import { formatDuration, formatMonthDay, secondsToRecordMinutes, toDateKey } from '@/lib/date';
import {
  discardRide,
  elapsedSeconds,
  resumeRide,
  rideSegments,
  saveRide,
  useRideTimer,
  type RideSegment,
  type RideTimer,
} from '@/lib/ride-timer';
import { DIRECTION_LABEL } from '@/lib/types';

const pad = (n: number) => String(n).padStart(2, '0');
const hhmm = (ms: number) => {
  const d = new Date(ms);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** 記録終了後の確認画面（時間は計測値のまま、メモだけ入力して保存する） */
export default function FinishScreen() {
  const timer = useRideTimer();
  if (!timer || timer.stoppedAt === null) {
    return (
      <Page title="計測の確認" showBack>
        <Card>
          <Text style={styles.empty}>確認待ちの計測はありません</Text>
        </Card>
      </Page>
    );
  }
  // stoppedAt ごとに作り直す（計測に戻って再度終了した場合も最新の内容になる）
  return <FinishForm key={timer.stoppedAt} timer={timer} stoppedAt={timer.stoppedAt} />;
}

type Row = { segment: RideSegment; measured: number; memo: string };

function FinishForm({ timer, stoppedAt }: { timer: RideTimer; stoppedAt: number }) {
  const categories = useCategories();
  const [rows, setRows] = useState<Row[]>(() =>
    rideSegments(timer, stoppedAt).map((segment) => {
      const measured = secondsToRecordMinutes(elapsedSeconds(segment.startedAt, segment.endedAt));
      return { segment, measured, memo: '' };
    }),
  );

  const update = (i: number, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));

  // 1 分未満の区間は保存しない
  const savable = rows.filter((r) => r.measured >= 1);
  const total = savable.reduce((s, r) => s + r.measured, 0);

  const save = () => {
    if (savable.length === 0) {
      discardRide();
      router.back();
      return;
    }
    saveRide(
      timer,
      savable.map((r) => ({ segment: r.segment, minutes: r.measured, memo: r.memo })),
    );
    router.back();
  };

  const resume = () => {
    resumeRide();
    router.back();
  };

  const discard = () =>
    confirmAction('この計測を記録せずに終了しますか？', '計測した時間は保存されません', '終了する', () => {
      discardRide();
      router.back();
    });

  return (
    <Page
      date={formatMonthDay(toDateKey(new Date(timer.segments[0]?.startedAt ?? timer.current.startedAt)))}
      title="保存前の確認"
      showBack
      footer={
        <View style={{ gap: Space.md }}>
          <Button
            label={savable.length === 0 ? '記録せずに終了' : `この内容で保存（${formatDuration(total)}）`}
            onPress={save}
          />
          <View style={styles.subActions}>
            <Button
              variant="secondary"
              label="計測に戻る"
              icon="play.fill"
              iconFallback="▶"
              onPress={resume}
              style={{ flex: 1 }}
            />
            {savable.length > 0 && (
              <Button variant="secondary" label="破棄" onPress={discard} style={{ flex: 1 }} />
            )}
          </View>
        </View>
      }>
      <View style={styles.dirRow}>
        <DirectionBadge direction={timer.direction} />
        <Text style={styles.dirText}>{DIRECTION_LABEL[timer.direction]}の記録</Text>
      </View>

      {rows.map((r, i) => {
        const category = findCategory(categories, r.segment.categoryId);
        const tooShort = r.measured < 1;
        return (
          <Card key={r.segment.startedAt} style={[styles.card, tooShort && { opacity: 0.55 }]}>
            <View style={styles.head}>
              <View style={[styles.dot, { backgroundColor: category.color }]} />
              <Text style={styles.name}>{category.name}</Text>
              <Text style={styles.range}>
                {hhmm(r.segment.startedAt)} – {hhmm(r.segment.endedAt)}
              </Text>
            </View>

            {tooShort ? (
              <Text style={styles.short}>1分未満のため保存しません</Text>
            ) : (
              <>
                <View style={styles.minutesRow}>
                  <FieldLabel>時間（分）</FieldLabel>
                  <View style={styles.minutesBox}>
                    <Text style={styles.minutesValue}>{r.measured}</Text>
                    <Text style={styles.unit}>分</Text>
                  </View>
                </View>
                <TextInput
                  value={r.memo}
                  onChangeText={(t) => update(i, { memo: t })}
                  placeholder="メモ（任意）"
                  placeholderTextColor={Palette.textFaint}
                  multiline
                  maxLength={100}
                  style={styles.memo}
                />
              </>
            )}
          </Card>
        );
      })}

      <Note>秒は切り捨てて分単位で保存します</Note>
    </Page>
  );
}

const styles = StyleSheet.create({
  empty: { fontSize: FontSize.callout, color: Palette.textSub, textAlign: 'center', paddingVertical: Space.lg },
  subActions: { flexDirection: 'row', gap: Space.md },
  dirRow: { flexDirection: 'row', alignItems: 'center', gap: Space.md },
  dirText: { fontSize: FontSize.body, fontWeight: '700', color: Palette.text },
  card: { gap: Space.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: Space.sm },
  dot: { width: 10, height: 10, borderRadius: 5 },
  name: { flex: 1, fontSize: FontSize.body, fontWeight: '800', color: Palette.text },
  range: { fontSize: FontSize.footnote, color: Palette.textSub, fontVariant: ['tabular-nums'] },
  short: { fontSize: FontSize.footnote, color: Palette.textSub },
  minutesRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  minutesBox: { flexDirection: 'row', alignItems: 'baseline', gap: Space.sm },
  minutesValue: {
    fontSize: FontSize.title2,
    fontWeight: '800',
    color: Palette.text,
    fontVariant: ['tabular-nums'],
  },
  unit: { fontSize: FontSize.callout, fontWeight: '700', color: Palette.textSub },
  memo: {
    minHeight: 64,
    backgroundColor: Palette.surfaceMuted,
    borderRadius: Radius.md,
    padding: Space.md,
    fontSize: FontSize.body,
    color: Palette.text,
    textAlignVertical: 'top',
  },
});
