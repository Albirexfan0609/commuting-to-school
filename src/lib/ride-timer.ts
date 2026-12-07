import { useEffect, useState, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';

import { toDateKey } from '@/lib/date';
import { addLog } from '@/lib/logs';
import { loadItem, saveItem } from '@/lib/storage';
import type { Direction } from '@/lib/types';

/**
 * 乗車タイマー（計測中の状態）のストア。
 * 経過時間そのものではなく「開始時刻（ミリ秒）」を保存しておき、表示のたびに
 * 現在時刻との差から計算する。こうするとアプリを閉じたり別のアプリに切り替えたり、
 * 完全に終了したりしても、戻ったときに正しい経過時間になる。
 * 保存は記録と同じ loadItem / saveItem（ネイティブ: expo-sqlite kv-store、Web: localStorage）。
 */
const STORAGE_KEY = 'ride-timer';

/** 1 件の記録になる区間（やったことを切り替えるたびに区切る） */
export type RideSegment = {
  categoryId: string;
  /** 区間の開始時刻（ms） */
  startedAt: number;
  /** 区間の終了時刻（ms） */
  endedAt: number;
};

export type RideTimer = {
  direction: Direction;
  /** 区切り済みの区間（保存は記録終了後の確認画面でまとめて行う） */
  segments: RideSegment[];
  /** いま計測中の区間 */
  current: { categoryId: string; startedAt: number };
  /** 「記録を終了する」を押した時刻。null なら計測中、値があれば保存前の確認待ち */
  stoppedAt: number | null;
};

let cache: RideTimer | null | undefined;
const listeners = new Set<() => void>();

function isSegment(v: unknown): v is RideSegment {
  if (!v || typeof v !== 'object') return false;
  const s = v as Record<string, unknown>;
  return (
    typeof s.categoryId === 'string' &&
    typeof s.startedAt === 'number' &&
    typeof s.endedAt === 'number'
  );
}

function isTimer(v: unknown): v is RideTimer {
  if (!v || typeof v !== 'object') return false;
  const t = v as Record<string, unknown>;
  const current = t.current as Record<string, unknown> | undefined;
  return (
    (t.direction === 'to_school' || t.direction === 'from_school') &&
    Array.isArray(t.segments) &&
    t.segments.every(isSegment) &&
    !!current &&
    typeof current.categoryId === 'string' &&
    typeof current.startedAt === 'number' &&
    (t.stoppedAt === null || typeof t.stoppedAt === 'number')
  );
}

function getTimer(): RideTimer | null {
  if (cache === undefined) {
    try {
      const parsed: unknown = JSON.parse(loadItem(STORAGE_KEY) ?? 'null');
      cache = isTimer(parsed) ? parsed : null;
    } catch {
      cache = null;
    }
  }
  return cache;
}

function setTimer(next: RideTimer | null) {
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

/** 計測中（または確認待ち）のタイマー。無ければ null */
export function useRideTimer(): RideTimer | null {
  return useSyncExternalStore(subscribe, getTimer, () => null);
}

/**
 * 現在時刻（1 秒ごとに更新）。アプリが前面に戻ったときもすぐ更新する。
 * active が false の間は更新しない。
 */
export function useNow(active: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const tick = () => setNow(Date.now());
    // 計測を再開した直後も古い時刻を出さないよう、すぐ 1 回更新する
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') tick();
    });
    return () => {
      clearTimeout(first);
      clearInterval(id);
      sub.remove();
    };
  }, [active]);
  return now;
}

export function elapsedSeconds(from: number, to: number): number {
  return Math.max(0, Math.floor((to - from) / 1000));
}

/** 計測を始める（すでに計測中なら何もしない） */
export function startRide(direction: Direction, categoryId: string) {
  if (getTimer()) return;
  setTimer({
    direction,
    segments: [],
    current: { categoryId, startedAt: Date.now() },
    stoppedAt: null,
  });
}

/**
 * やったことを切り替える。その時点までを 1 区間として区切る。
 * ただし今の区間が 1 分未満なら（記録されないので）区切らずに内容だけ差し替える。
 */
export function switchRideCategory(categoryId: string) {
  const t = getTimer();
  if (!t || t.stoppedAt !== null || t.current.categoryId === categoryId) return;
  const now = Date.now();
  if (now - t.current.startedAt < 60_000) {
    setTimer({ ...t, current: { ...t.current, categoryId } });
    return;
  }
  setTimer({
    ...t,
    segments: [...t.segments, { ...t.current, endedAt: now }],
    current: { categoryId, startedAt: now },
  });
}

/** 記録を終了する（保存前の確認待ちにする） */
export function stopRide() {
  const t = getTimer();
  if (!t || t.stoppedAt !== null) return;
  setTimer({ ...t, stoppedAt: Date.now() });
}

/** 確認画面から計測に戻る（開始時刻はそのままなので、その間の時間も含めて続く） */
export function resumeRide() {
  const t = getTimer();
  if (!t || t.stoppedAt === null) return;
  setTimer({ ...t, stoppedAt: null });
}

/** 記録せずに計測を破棄する */
export function discardRide() {
  setTimer(null);
}

/** 記録終了時点までの全区間（区切り済み＋最後の区間） */
export function rideSegments(t: RideTimer, now: number): RideSegment[] {
  return [...t.segments, { ...t.current, endedAt: t.stoppedAt ?? now }];
}

export type RideDraft = {
  segment: RideSegment;
  /** 保存する分数（計測した時間を分に切り捨てたもの） */
  minutes: number;
  memo: string;
};

const pad = (n: number) => String(n).padStart(2, '0');
const hhmm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

/**
 * 確認済みの内容を記録として保存し、タイマーを終了する。
 * 1 分未満の区間は保存しない（addLog 側でも弾く）。保存した件数を返す。
 */
export function saveRide(t: RideTimer, drafts: RideDraft[]): number {
  let saved = 0;
  for (const d of drafts) {
    if (!Number.isFinite(d.minutes) || d.minutes < 1) continue;
    const start = new Date(d.segment.startedAt);
    // 終了時刻は開始時刻＋保存する分数にそろえる（切り捨てた秒の分だけ早くなる）
    const end = new Date(d.segment.startedAt + d.minutes * 60_000);
    const log = addLog({
      date: toDateKey(start),
      direction: t.direction,
      categoryId: d.segment.categoryId,
      startTime: hhmm(start),
      endTime: hhmm(end),
      durationMinutes: d.minutes,
      memo: d.memo.trim(),
    });
    if (log) saved++;
  }
  setTimer(null);
  return saved;
}
