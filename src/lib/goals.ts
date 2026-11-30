import { useSyncExternalStore } from 'react';

import { findCategory } from '@/lib/categories';
import { addDays, fromDateKey } from '@/lib/date';
import { loadItem, saveItem } from '@/lib/storage';
import type { Range } from '@/lib/stats';
import type { Category, CommuteLog } from '@/lib/types';

/**
 * 週の目標と連続記録の設定のストア。
 * 記録・カテゴリーと同じ loadItem / saveItem で端末に保存する。
 */
export type GoalSettings = {
  /** カテゴリー ID → 1 週間（月〜日）の目標分数。未設定のカテゴリーはキーが無い */
  weeklyGoals: Record<string, number>;
  /** 連続記録を平日（月〜金）だけで数える */
  streakWeekdaysOnly: boolean;
};

const STORAGE_KEY = 'goal-settings';
const DEFAULT_SETTINGS: GoalSettings = { weeklyGoals: {}, streakWeekdaysOnly: true };

let cache: GoalSettings | null = null;
const listeners = new Set<() => void>();

function getSettings(): GoalSettings {
  if (cache === null) {
    // 壊れたデータは初期値に戻す
    try {
      const parsed = JSON.parse(loadItem(STORAGE_KEY) ?? 'null') as Partial<GoalSettings> | null;
      const goals: Record<string, number> = {};
      if (parsed?.weeklyGoals && typeof parsed.weeklyGoals === 'object') {
        for (const [id, m] of Object.entries(parsed.weeklyGoals)) {
          if (typeof m === 'number' && Number.isFinite(m) && m > 0) goals[id] = Math.round(m);
        }
      }
      cache = {
        weeklyGoals: goals,
        streakWeekdaysOnly:
          typeof parsed?.streakWeekdaysOnly === 'boolean'
            ? parsed.streakWeekdaysOnly
            : DEFAULT_SETTINGS.streakWeekdaysOnly,
      };
    } catch {
      cache = DEFAULT_SETTINGS;
    }
  }
  return cache;
}

function setSettings(next: GoalSettings) {
  cache = next;
  saveItem(STORAGE_KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useGoalSettings(): GoalSettings {
  return useSyncExternalStore(subscribe, getSettings, () => DEFAULT_SETTINGS);
}

/** 目標を設定する（minutes が null / 0 以下なら削除） */
export function setWeeklyGoal(categoryId: string, minutes: number | null) {
  const current = getSettings();
  const weeklyGoals = { ...current.weeklyGoals };
  if (minutes === null || minutes <= 0) delete weeklyGoals[categoryId];
  else weeklyGoals[categoryId] = Math.round(minutes);
  setSettings({ ...current, weeklyGoals });
}

export function setStreakWeekdaysOnly(value: boolean) {
  setSettings({ ...getSettings(), streakWeekdaysOnly: value });
}

export type GoalProgress = {
  category: Category;
  goal: number;
  minutes: number;
  /** 0〜（1 以上は達成） */
  ratio: number;
  achieved: boolean;
};

/**
 * 期間内（通常は今週）の目標の達成度。カテゴリータブの並び順。
 * 削除されたカテゴリーの目標は含めない。
 */
export function goalProgress(
  logs: CommuteLog[],
  categories: Category[],
  goals: Record<string, number>,
  range: Range,
): GoalProgress[] {
  return categories
    .filter((c) => (goals[c.id] ?? 0) > 0)
    .map((c) => {
      const goal = goals[c.id];
      const minutes = logs
        .filter((l) => l.categoryId === c.id && l.date >= range.start && l.date <= range.end)
        .reduce((s, l) => s + l.durationMinutes, 0);
      const ratio = minutes / goal;
      return { category: findCategory(categories, c.id), goal, minutes, ratio, achieved: ratio >= 1 };
    });
}

export function isWeekend(key: string) {
  const day = fromDateKey(key).getDay();
  return day === 0 || day === 6;
}

export type Streak = {
  /** 連続日数（今日記録済みなら今日まで、まだなら昨日まで） */
  days: number;
  recordedToday: boolean;
  /** 今日が数える対象の日か（平日のみの設定で土日なら false） */
  todayCounts: boolean;
};

/**
 * 記録を付けた日の連続日数。
 * weekdaysOnly のときは土日を飛ばして数える（土日は記録が無くても途切れず、記録しても数に入らない）。
 */
export function computeStreak(logs: CommuteLog[], today: string, weekdaysOnly: boolean): Streak {
  const dates = new Set(logs.map((l) => l.date));
  const counts = (key: string) => !weekdaysOnly || !isWeekend(key);
  const prev = (key: string) => {
    let k = addDays(key, -1);
    while (!counts(k)) k = addDays(k, -1);
    return k;
  };

  const todayCounts = counts(today);
  const recordedToday = todayCounts && dates.has(today);
  let cursor = recordedToday ? today : prev(today);
  let days = 0;
  while (dates.has(cursor)) {
    days++;
    cursor = prev(cursor);
  }
  return { days, recordedToday, todayCounts };
}
