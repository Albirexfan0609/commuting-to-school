import { router } from 'expo-router';
import { useSyncExternalStore } from 'react';

/**
 * 実際の画面を使うチュートリアル（コーチマーク）の状態。
 * 各画面の説明したい部品を <TourTarget id="..."> で囲み、
 * その画面の <Page tour="..."> が暗い背景と吹き出しを表示する。
 */
export type TourScreen = 'record' | 'history' | 'review';

export type TourStep = {
  screen: TourScreen;
  /** <TourTarget id> と対応 */
  target: string;
  title: string;
  text: string;
};

/** 説明の順番と文言（ここを書き換えると内容が変わる） */
export const TOUR_STEPS: TourStep[] = [
  {
    screen: 'record',
    target: 'record.start',
    title: '通学スタート',
    text: '行き／帰りとやったことを選ぶとタイマーが動きます\n計測中はやったことを切り替えられます\n「ストップ」で内容を確認してから保存します\n1分未満は記録されません',
  },
  {
    screen: 'record',
    target: 'record.manual',
    title: 'あとから手動で記録',
    text: '計測し忘れたときはここから時間を入力できます',
  },
  {
    screen: 'record',
    target: 'record.today',
    title: '今日の記録',
    text: '今日つけた記録がここに出ます\n記録を長押しすると削除できます',
  },
  {
    screen: 'history',
    target: 'history.add',
    title: '記録を追加する',
    text: '過去の日の記録もここから追加できます',
  },
  {
    screen: 'history',
    target: 'history.list',
    title: '日付ごとに見返す',
    text: '新しい日付から順に記録と1日の合計時間が並びます\n記録を長押しすると削除できます',
  },
  {
    screen: 'review',
    target: 'review.period',
    title: '期間を切り替える',
    text: '今週と今月を切り替えられます\n週は月曜から日曜までです',
  },
  {
    screen: 'review',
    target: 'review.summary',
    title: '時間の使い方を見る',
    text: 'いちばん多かったことと合計時間が出ます\nその下にやったこと別の割合と登校・下校の合計が並びます',
  },
];

const SCREEN_PATH = { record: '/', history: '/history', review: '/review' } as const;

let current: number | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** 進行中のステップ番号（チュートリアル中でなければ null） */
export function useTourStep(): number | null {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}

function goTo(index: number) {
  const prev = current === null ? null : TOUR_STEPS[current];
  current = index;
  emit();
  const step = TOUR_STEPS[index];
  if (!prev || prev.screen !== step.screen) router.navigate(SCREEN_PATH[step.screen]);
}

export function startTour() {
  goTo(0);
}

export function nextTourStep() {
  if (current === null) return;
  if (current >= TOUR_STEPS.length - 1) endTour();
  else goTo(current + 1);
}

export function prevTourStep() {
  if (current === null || current === 0) return;
  goTo(current - 1);
}

export function endTour() {
  const wasOn = current !== null ? TOUR_STEPS[current].screen : null;
  current = null;
  emit();
  // 終わったら記録の画面に戻る
  if (wasOn && wasOn !== 'record') router.navigate(SCREEN_PATH.record);
}

/** 画面上の位置を測れる部品（View の ref） */
export type Measurable = {
  measureInWindow: (cb: (x: number, y: number, width: number, height: number) => void) => void;
};

const targets = new Map<string, Measurable>();

export function registerTourTarget(id: string, node: Measurable | null) {
  if (node) targets.set(id, node);
  else targets.delete(id);
}

export function getTourTarget(id: string): Measurable | undefined {
  return targets.get(id);
}
