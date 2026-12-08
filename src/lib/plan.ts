import { useSyncExternalStore } from 'react';

import { fromDateKey } from '@/lib/date';
import { cancelReminder, notificationsSupported, scheduleReminder } from '@/lib/notifications';
import { loadItem, saveItem } from '@/lib/storage';
import type { NextDayMemo } from '@/lib/types';

/**
 * 明日のプラン（1 件だけ保持する）のストア。
 * 記録と同じ loadItem / saveItem で端末に保存する。
 * 通知時刻とオン・オフは、次にプランを書くときの初期値にも使う。
 */
const STORAGE_KEY = 'next-day-memo';

export const DEFAULT_NOTIFY_TIME = '07:50';

let cache: NextDayMemo | null | undefined;
const listeners = new Set<() => void>();

/** "07:50" のような HH:mm か */
export function isValidTime(v: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
}

function isMemo(v: unknown): v is NextDayMemo {
  if (!v || typeof v !== 'object') return false;
  const m = v as Record<string, unknown>;
  return (
    typeof m.id === 'string' &&
    typeof m.targetDate === 'string' &&
    typeof m.content === 'string' &&
    typeof m.notifyTime === 'string' &&
    isValidTime(m.notifyTime) &&
    typeof m.isNotificationEnabled === 'boolean' &&
    (m.notificationId === undefined || typeof m.notificationId === 'string')
  );
}

function getMemo(): NextDayMemo | null {
  if (cache === undefined) {
    try {
      const parsed: unknown = JSON.parse(loadItem(STORAGE_KEY) ?? 'null');
      cache = isMemo(parsed) ? parsed : null;
    } catch {
      cache = null;
    }
  }
  return cache;
}

function setMemo(next: NextDayMemo | null) {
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

/** 保存済みのプラン（無ければ null。明日の分とは限らないので targetDate を確認して使う） */
export function useNextDayMemo(): NextDayMemo | null {
  return useSyncExternalStore(subscribe, getMemo, () => null);
}

/** 通知のタイトル・本文（プラン画面のプレビューと同じ文） */
export function reminderTitle(content: string) {
  return `今日の通学：${content}`;
}
export const REMINDER_BODY = 'あなたが決めた小さな一歩から';

export type SaveResult =
  /** 保存して、通知も予約した */
  | 'scheduled'
  /** 保存した（通知はオフ、または Web 版で通知が使えない） */
  | 'saved'
  /** 保存したが、通知が許可されていないので予約できなかった */
  | 'notification-denied';

/**
 * プランを保存し、前の通知を取り消してから、通知がオンなら targetDate の notifyTime に予約し直す。
 */
export async function savePlan(input: {
  targetDate: string;
  content: string;
  notifyTime: string;
  isNotificationEnabled: boolean;
}): Promise<SaveResult> {
  const prev = getMemo();
  if (prev?.notificationId) await cancelReminder(prev.notificationId);

  const content = input.content.trim();
  let notificationId: string | undefined;
  let result: SaveResult = 'saved';
  if (input.isNotificationEnabled && notificationsSupported) {
    const [h, m] = input.notifyTime.split(':').map(Number);
    const at = fromDateKey(input.targetDate);
    at.setHours(h, m, 0, 0);
    const id = await scheduleReminder(at, reminderTitle(content), REMINDER_BODY).catch(() => null);
    if (id) {
      notificationId = id;
      result = 'scheduled';
    } else {
      result = 'notification-denied';
    }
  }

  setMemo({
    id: prev?.id ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    targetDate: input.targetDate,
    content,
    notifyTime: input.notifyTime,
    isNotificationEnabled: input.isNotificationEnabled,
    notificationId,
  });
  return result;
}
