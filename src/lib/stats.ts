import { addDays, fromDateKey, startOfWeek, toDateKey } from '@/lib/date';
import type { CommuteLog, Direction } from '@/lib/types';

export type Period = 'day' | 'week' | 'month';

export type Range = { start: string; end: string };

/** 基準日を含む 日 / 週（月〜日） / 月 の範囲 */
export function rangeOf(period: Period, anchor: string): Range {
  if (period === 'day') return { start: anchor, end: anchor };
  if (period === 'week') {
    const start = startOfWeek(anchor);
    return { start, end: addDays(start, 6) };
  }
  const d = fromDateKey(anchor);
  return {
    start: toDateKey(new Date(d.getFullYear(), d.getMonth(), 1)),
    end: toDateKey(new Date(d.getFullYear(), d.getMonth() + 1, 0)),
  };
}

/** 基準日を 1 期間ずらす */
export function shiftAnchor(period: Period, anchor: string, step: number): string {
  if (period === 'day') return addDays(anchor, step);
  if (period === 'week') return addDays(anchor, step * 7);
  const d = fromDateKey(anchor);
  return toDateKey(new Date(d.getFullYear(), d.getMonth() + step, 1));
}

export type CategoryTotal = { categoryId: string; minutes: number; ratio: number };

export type Summary = {
  total: number;
  count: number;
  /** 合計時間の多い順 */
  byCategory: CategoryTotal[];
  byDirection: Record<Direction, number>;
};

/** 期間内の記録をまとめる（登校・下校の両方を含む） */
export function summarize(logs: CommuteLog[], range: Range): Summary {
  const inRange = logs.filter((l) => l.date >= range.start && l.date <= range.end);
  const total = inRange.reduce((s, l) => s + l.durationMinutes, 0);
  const perCategory = new Map<string, number>();
  const byDirection: Record<Direction, number> = { to_school: 0, from_school: 0 };
  for (const l of inRange) {
    perCategory.set(l.categoryId, (perCategory.get(l.categoryId) ?? 0) + l.durationMinutes);
    byDirection[l.direction] += l.durationMinutes;
  }
  const byCategory = [...perCategory.entries()]
    .map(([categoryId, minutes]) => ({ categoryId, minutes, ratio: total ? minutes / total : 0 }))
    .sort((a, b) => b.minutes - a.minutes);
  return { total, count: inRange.length, byCategory, byDirection };
}

export type StackedBar = {
  key: string;
  label: string;
  /** 日付の範囲（この棒に含まれる日） */
  start: string;
  end: string;
  total: number;
  /** カテゴリーごとの分数（key は表示用カテゴリーの id。削除済みはまとめて 1 つ） */
  parts: Record<string, number>;
};

/**
 * 積み上げ棒グラフ用：週=月〜日の曜日別 / 月=第1週〜の週別。
 * 記録が無い日・週も高さ 0 の棒として必ず含める。
 * resolveKey で記録の categoryId を表示用の key にまとめる（削除済みカテゴリーを 1 つにするため）。
 */
export function stackedBars(
  period: 'week' | 'month',
  logs: CommuteLog[],
  range: Range,
  resolveKey: (categoryId: string) => string,
): StackedBar[] {
  const buckets: StackedBar[] = [];
  if (period === 'week') {
    const labels = ['月', '火', '水', '木', '金', '土', '日'];
    labels.forEach((label, i) => {
      const date = addDays(range.start, i);
      buckets.push({ key: date, label, start: date, end: date, total: 0, parts: {} });
    });
  } else {
    // 月の 1 日を含む週を第1週とし、週は月曜はじまり（月をまたぐ部分はその月の日だけ）
    let from = range.start;
    for (let i = 1; from <= range.end; i++) {
      const weekEnd = addDays(startOfWeek(from), 6);
      const to = weekEnd < range.end ? weekEnd : range.end;
      buckets.push({ key: from, label: `第${i}週`, start: from, end: to, total: 0, parts: {} });
      from = addDays(to, 1);
    }
  }
  for (const l of logs) {
    const b = buckets.find((x) => l.date >= x.start && l.date <= x.end);
    if (!b) continue;
    const k = resolveKey(l.categoryId);
    b.parts[k] = (b.parts[k] ?? 0) + l.durationMinutes;
    b.total += l.durationMinutes;
  }
  return buckets;
}
