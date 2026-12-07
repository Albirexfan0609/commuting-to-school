import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ChartLegend, StackedBarChart } from '@/components/charts';
import { GoalProgressList } from '@/components/goal-progress';
import { Icon } from '@/components/icon';
import { DirectionBadge, findCategory } from '@/components/log-card';
import { Card, Page } from '@/components/page';
import { Segmented } from '@/components/segmented';
import { TourTarget } from '@/components/tour';
import { FontSize, MinTouch, Palette, Radius, Space } from '@/constants/theme';
import { DELETED_CATEGORY, DELETED_CATEGORY_ID, useCategories } from '@/lib/categories';
import { formatDuration, fromDateKey, todayKey } from '@/lib/date';
import { goalProgress, useGoalSettings } from '@/lib/goals';
import { useLogs } from '@/lib/logs';
import { rangeOf, shiftAnchor, stackedBars, summarize } from '@/lib/stats';
import { DIRECTION_LABEL, type Direction } from '@/lib/types';

type ReviewPeriod = 'week' | 'month';

const PERIODS = [
  { value: 'week', label: '今週' },
  { value: 'month', label: '今月' },
] as const;

const DIRECTIONS: Direction[] = ['to_school', 'from_school'];

function shortDate(key: string) {
  const d = fromDateKey(key);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

export default function ReviewScreen() {
  const categories = useCategories();
  const [period, setPeriod] = useState<ReviewPeriod>('week');
  // 表示する期間の基準日（＜ ＞ で 1 週 / 1 か月ずつ動かす）
  const today = todayKey();
  const [anchor, setAnchor] = useState(today);
  const logs = useLogs();
  const { weeklyGoals } = useGoalSettings();

  const range = rangeOf(period, anchor);
  // 今日を含む期間より先（未来）には進めない
  const isCurrent = range.end >= today;
  const startDate = fromDateKey(range.start);
  const rangeLabel =
    period === 'week'
      ? `${shortDate(range.start)} 〜 ${shortDate(range.end)}`
      : `${startDate.getFullYear()}年${startDate.getMonth() + 1}月`;
  const periodLabel = isCurrent
    ? period === 'week'
      ? '今週'
      : '今月'
    : period === 'week'
      ? 'この週'
      : `${startDate.getMonth() + 1}月`;

  const changePeriod = (p: ReviewPeriod) => {
    setPeriod(p);
    setAnchor(today);
  };
  const move = (step: number) => {
    if (step > 0 && isCurrent) return;
    setAnchor((a) => shiftAnchor(period, a, step));
  };

  // 削除されたカテゴリーの記録は「その他（削除済み）」1 つにまとめる
  const resolveKey = (id: string) =>
    categories.some((c) => c.id === id) ? id : DELETED_CATEGORY_ID;

  const raw = summarize(logs, range);
  const merged = new Map<string, number>();
  for (const c of raw.byCategory) {
    const k = resolveKey(c.categoryId);
    merged.set(k, (merged.get(k) ?? 0) + c.minutes);
  }
  const summary = {
    ...raw,
    byCategory: [...merged.entries()]
      .map(([categoryId, minutes]) => ({
        categoryId,
        minutes,
        ratio: raw.total ? minutes / raw.total : 0,
      }))
      .sort((a, b) => b.minutes - a.minutes),
  };

  // グラフ：週=曜日別 / 月=週別。名前と色はカテゴリータブのデータから取る
  const chart = stackedBars(period, logs, range, resolveKey);
  const used = new Set(chart.flatMap((b) => Object.keys(b.parts)));
  const series = [...categories.map((c) => findCategory(categories, c.id)), DELETED_CATEGORY]
    .filter((c) => used.has(c.id))
    .map((c) => ({ key: c.id, name: c.name, color: c.color }));
  const todayBar = chart.find((b) => today >= b.start && today <= b.end)?.key;

  // 週の目標の達成度（週表示のときだけ。削除済みカテゴリーの目標は出さない）
  const goals = period === 'week' ? goalProgress(logs, categories, weeklyGoals, range) : [];
  const achievedCount = goals.filter((g) => g.achieved).length;

  // 同じ時間で並んだ場合はまとめて表示する
  const topMinutes = summary.byCategory[0]?.minutes ?? 0;
  const topNames = summary.byCategory
    .filter((c) => c.minutes === topMinutes)
    .map((c) => findCategory(categories, c.categoryId).name)
    .join('・');

  return (
    <Page
      eyebrow="時間の使い方が見えてくる"
      title="振り返り"
      tour="review"
      right={
        <Image
          source={require('@/assets/images/character-review.png')}
          style={styles.character}
          contentFit="contain"
          accessible={false}
          pointerEvents="none"
        />
      }>
      <TourTarget id="review.period" style={styles.periodTabs}>
        <Segmented options={PERIODS} value={period} onChange={changePeriod} />
      </TourTarget>

      <View style={styles.nav}>
        <NavButton
          dir="prev"
          label={period === 'week' ? '前の週' : '前の月'}
          onPress={() => move(-1)}
        />
        <Text style={styles.range} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
          {rangeLabel}
        </Text>
        <NavButton
          dir="next"
          label={period === 'week' ? '次の週' : '次の月'}
          onPress={() => move(1)}
          disabled={isCurrent}
        />
      </View>

      <Card style={styles.card}>
        <View style={styles.chartHead}>
          <Text style={styles.cardTitle}>
            {period === 'week' ? '曜日ごとの通学時間' : '週ごとの通学時間'}
          </Text>
          <Text style={styles.unit}>（分）</Text>
        </View>
        <StackedBarChart data={chart} series={series} highlightKey={todayBar} />
        {series.length > 0 ? (
          <ChartLegend series={series} />
        ) : (
          <Text style={styles.chartEmpty}>この期間の記録はまだありません</Text>
        )}
      </Card>

      {goals.length > 0 && (
        <Card style={styles.card}>
          <View style={styles.chartHead}>
            <Text style={styles.cardTitle}>{periodLabel}の目標</Text>
            <Text style={styles.unit}>
              {achievedCount} / {goals.length} 達成
            </Text>
          </View>
          <GoalProgressList items={goals} />
        </Card>
      )}

      {summary.count === 0 ? (
        <TourTarget id="review.summary">
          <Card>
            <Text style={styles.empty}>この期間の記録はまだありません</Text>
          </Card>
        </TourTarget>
      ) : (
        <>
          <TourTarget id="review.summary" style={styles.summaryTop}>
            <Card muted style={styles.highlight}>
              <Text style={styles.highlightLead}>{periodLabel}いちばん多かったのは</Text>
              <Text style={styles.highlightName}>{topNames}</Text>
              <Text style={styles.highlightSub}>{formatDuration(topMinutes)}</Text>
            </Card>

            <Card style={styles.totalCard}>
              <View style={{ flex: 1, gap: Space.xxs }}>
                <Text style={styles.meta}>通学時間の合計</Text>
                <Text style={styles.total}>{formatDuration(summary.total)}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: Space.xxs }}>
                <Text style={styles.meta}>記録</Text>
                <Text style={styles.count}>
                  {summary.count}
                  <Text style={styles.countUnit}> 件</Text>
                </Text>
              </View>
            </Card>
          </TourTarget>

          <Card style={styles.card}>
            <Text style={styles.cardTitle}>やったこと別</Text>
            {summary.byCategory.map((c) => {
              const category = findCategory(categories, c.categoryId);
              const percent = Math.round(c.ratio * 100);
              return (
                <View
                  key={c.categoryId}
                  style={styles.catRow}
                  accessible
                  accessibilityLabel={`${category.name} ${formatDuration(c.minutes)} ${percent}パーセント`}>
                  <View style={styles.catHeader}>
                    <Text style={styles.catName} numberOfLines={1}>
                      {category.name}
                    </Text>
                    <Text style={styles.catValue}>
                      {formatDuration(c.minutes)}
                      <Text style={styles.catPercent}>（{percent}%）</Text>
                    </Text>
                  </View>
                  <View style={styles.track}>
                    <View
                      style={[
                        styles.fill,
                        { width: `${c.ratio * 100}%`, backgroundColor: category.color },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </Card>

          <Card style={styles.card}>
            <Text style={styles.cardTitle}>登校・下校別</Text>
            {DIRECTIONS.map((d) => (
              <View key={d} style={styles.dirRow}>
                <DirectionBadge direction={d} />
                <Text style={styles.dirLabel}>{DIRECTION_LABEL[d]}の合計</Text>
                <Text style={styles.catValue}>{formatDuration(summary.byDirection[d])}</Text>
              </View>
            ))}
          </Card>
        </>
      )}
    </Page>
  );
}

function NavButton({
  dir,
  label,
  onPress,
  disabled,
}: {
  dir: 'prev' | 'next';
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      onPress={onPress}
      disabled={disabled}
      hitSlop={8}
      style={({ pressed }) => [
        styles.navButton,
        pressed && { backgroundColor: Palette.surfaceMuted },
        disabled && { opacity: 0.3 },
      ]}>
      <Icon
        name={dir === 'prev' ? 'chevron.left' : 'chevron.right'}
        size={16}
        color={Palette.primary}
        fallback={dir === 'prev' ? '＜' : '＞'}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // 382x512 の透過PNG。記録画面と同じ高さ112。上下を負のマージンで食い込ませ、見出しの高さを変えない（文字の間に隙間を作らない）
  character: { width: 84, height: 112, marginTop: -16, marginBottom: -46 },
  // キャラクターの下端（見出しから 46 はみ出す）と重ならないよう、期間タブ以下を下げる
  periodTabs: { marginTop: 30 },
  nav: { flexDirection: 'row', alignItems: 'center', gap: Space.sm, marginTop: -4 },
  navButton: {
    width: MinTouch,
    height: MinTouch,
    borderRadius: Radius.lg,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  unit: { fontSize: FontSize.micro, color: Palette.textFaint },
  chartEmpty: { fontSize: FontSize.footnote, color: Palette.textSub, textAlign: 'center' },
  summaryTop: { gap: Space.lg },
  range: {
    flex: 1,
    fontSize: FontSize.title3,
    fontWeight: '700',
    color: Palette.text,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  empty: { fontSize: FontSize.callout, color: Palette.textSub, textAlign: 'center', paddingVertical: Space.lg },
  highlight: { alignItems: 'center', gap: Space.xs, paddingVertical: Space.xl },
  highlightLead: { fontSize: FontSize.footnote, fontWeight: '600', color: Palette.textSub },
  highlightName: { fontSize: FontSize.title2, fontWeight: '800', color: Palette.primary, textAlign: 'center' },
  highlightSub: { fontSize: FontSize.footnote, color: Palette.textSub },
  totalCard: { flexDirection: 'row', alignItems: 'flex-end' },
  meta: { fontSize: FontSize.caption, color: Palette.textSub },
  total: { fontSize: FontSize.title1, fontWeight: '800', color: Palette.text },
  count: { fontSize: FontSize.title2, fontWeight: '800', color: Palette.text },
  countUnit: { fontSize: FontSize.callout, fontWeight: '700' },
  card: { gap: Space.lg },
  cardTitle: { fontSize: FontSize.body, fontWeight: '800', color: Palette.text },
  catRow: { gap: Space.sm },
  catHeader: { flexDirection: 'row', alignItems: 'baseline', gap: Space.sm },
  catName: { flex: 1, fontSize: FontSize.callout, fontWeight: '700', color: Palette.text },
  catValue: { fontSize: FontSize.callout, fontWeight: '800', color: Palette.text },
  catPercent: { fontSize: FontSize.caption, fontWeight: '600', color: Palette.textSub },
  track: { height: 10, borderRadius: 5, backgroundColor: Palette.surfaceMuted, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
  dirRow: { flexDirection: 'row', alignItems: 'center', gap: Space.md, minHeight: 32 },
  dirLabel: { flex: 1, fontSize: FontSize.callout, color: Palette.text },
});
