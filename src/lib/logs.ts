import { useSyncExternalStore } from 'react';

import { confirmAction } from '@/lib/confirm';
import { loadItem, saveItem } from '@/lib/storage';
import type { CommuteLog } from '@/lib/types';

/**
 * 通学記録のストア。
 * 保存は Step 1 の loadItem / saveItem（ネイティブ: expo-sqlite kv-store、Web: localStorage）を使う。
 * どの画面で追加・削除しても、useLogs() を使う画面すべてにすぐ反映される。
 */
const STORAGE_KEY = 'commute-logs';
const EMPTY: CommuteLog[] = [];

let cache: CommuteLog[] | null = null;
const listeners = new Set<() => void>();

function isLog(v: unknown): v is CommuteLog {
  if (!v || typeof v !== 'object') return false;
  const l = v as Record<string, unknown>;
  return (
    typeof l.id === 'string' &&
    typeof l.date === 'string' &&
    (l.direction === 'to_school' || l.direction === 'from_school') &&
    typeof l.categoryId === 'string' &&
    typeof l.durationMinutes === 'number'
  );
}

function getLogs(): CommuteLog[] {
  if (cache === null) {
    try {
      const parsed: unknown = JSON.parse(loadItem(STORAGE_KEY) ?? '[]');
      cache = Array.isArray(parsed)
        ? parsed.filter(isLog).map((l) => ({ ...l, memo: l.memo ?? '' }))
        : [];
    } catch {
      cache = [];
    }
  }
  return cache;
}

function setLogs(next: CommuteLog[]) {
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

/** 保存済みの全記録（追加・削除で自動的に再描画される） */
export function useLogs(): CommuteLog[] {
  return useSyncExternalStore(subscribe, getLogs, () => EMPTY);
}

/** 1 分未満（0 分）の記録は保存しない。保存しなかった場合は null */
export function addLog(input: Omit<CommuteLog, 'id'>): CommuteLog | null {
  if (!Number.isFinite(input.durationMinutes) || input.durationMinutes < 1) return null;
  const log: CommuteLog = {
    ...input,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
  };
  setLogs([...getLogs(), log]);
  return log;
}

export function deleteLog(id: string) {
  setLogs(getLogs().filter((l) => l.id !== id));
}

/** 確認ダイアログを出してから削除する（ホーム・履歴で共通） */
export function confirmDeleteLog(log: CommuteLog) {
  confirmAction('この記録を削除しますか？', '削除した記録は元に戻せません', '削除', () =>
    deleteLog(log.id),
  );
}

/**
 * 同じ日の記録のうち、start〜end（HH:mm）と時間が重なるもの。
 * 時刻のない記録（所要時間だけで入力したもの）は判定できないので対象外。
 * ちょうど接している（08:30 終了と 08:30 開始）だけなら重なりとしない。
 */
export function findOverlappingLogs(
  logs: readonly CommuteLog[],
  date: string,
  start: string,
  end: string,
): CommuteLog[] {
  return logs
    .filter((l) => {
      if (l.date !== date || !l.startTime || !l.endTime) return false;
      // 日付をまたいだ計測（終了が開始より前）は、その日の終わりまでとして扱う
      const lEnd = l.endTime > l.startTime ? l.endTime : '24:00';
      return l.startTime < end && start < lEnd;
    })
    .sort(compareWithinDay);
}

/** 1 日の中での並び順：登校 → 下校、同じ向きなら開始時刻順 */
export function compareWithinDay(a: CommuteLog, b: CommuteLog): number {
  if (a.direction !== b.direction) return a.direction === 'to_school' ? -1 : 1;
  return (a.startTime ?? '').localeCompare(b.startTime ?? '');
}
