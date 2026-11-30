import { useSyncExternalStore } from 'react';

import { loadItem, saveItem } from '@/lib/storage';
import type { Category } from '@/lib/types';

/** アプリに最初から用意しているカテゴリー（記録データではなく選択肢） */
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'study', name: '勉強', color: '#1E6B55', icon: 'pencil' },
  { id: 'reading', name: '読書', color: '#E6B450', icon: 'book.fill' },
  { id: 'game', name: 'ゲーム', color: '#B79BC8', icon: 'gamecontroller.fill' },
  { id: 'video', name: '動画視聴', color: '#93A6CF', icon: 'play.rectangle.fill' },
  { id: 'nap', name: '仮眠', color: '#B5BDAE', icon: 'moon.zzz.fill' },
];

/** 削除されたカテゴリーの記録をまとめて表示するときの ID・名前・色 */
export const DELETED_CATEGORY_ID = '__deleted';
export const DELETED_CATEGORY: Category = {
  id: DELETED_CATEGORY_ID,
  name: 'その他（削除済み）',
  color: '#A3A9A5',
  icon: 'questionmark',
};

/** 色が設定されていないカテゴリーに割り当てる、見分けやすい色（灰色は削除済み用に使わない） */
const AUTO_COLORS = [
  '#1E6B55',
  '#E6B450',
  '#4F7CC2',
  '#D98C6E',
  '#B79BC8',
  '#5FA8A0',
  '#C96B8A',
  '#7C9A3D',
  '#93A6CF',
  '#B08850',
] as const;

function isColor(v: unknown): v is string {
  return typeof v === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(v.trim());
}

/** ID から毎回同じ色を選ぶ（並び替えや他のカテゴリーの追加・削除で変わらない） */
export function autoColor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return AUTO_COLORS[h % AUTO_COLORS.length];
}

/**
 * 記録の categoryId から表示用のカテゴリーを引く（全画面共通）。
 * 色が無ければ自動の色、カテゴリーが削除済みなら「その他（削除済み）」の灰色を返す。
 */
export function findCategory(categories: Category[], id: string): Category {
  const c = categories.find((x) => x.id === id);
  if (!c) return DELETED_CATEGORY;
  return isColor(c.color) ? c : { ...c, color: autoColor(c.id) };
}

/**
 * カテゴリーのストア。記録と同じ loadItem / saveItem で端末に保存する。
 * 一度も編集していなければ DEFAULT_CATEGORIES を使う。
 * どの画面で追加・編集しても、useCategories() を使う画面すべてにすぐ反映される。
 */
const STORAGE_KEY = 'categories';

let cache: Category[] | null = null;
const listeners = new Set<() => void>();

function isCategory(v: unknown): v is Category {
  if (!v || typeof v !== 'object') return false;
  const c = v as Record<string, unknown>;
  return typeof c.id === 'string' && typeof c.name === 'string';
}

function getCategories(): Category[] {
  if (cache === null) {
    try {
      const parsed: unknown = JSON.parse(loadItem(STORAGE_KEY) ?? 'null');
      const list = Array.isArray(parsed)
        ? parsed
            .filter(isCategory)
            .map((c) => ({
              ...c,
              // 色が無いものは '' のまま保存し、表示時に findCategory が自動の色を付ける
              color: typeof c.color === 'string' ? c.color : '',
              icon: c.icon ?? 'tag.fill',
            }))
        : [];
      cache = list.length > 0 ? list : DEFAULT_CATEGORIES;
    } catch {
      cache = DEFAULT_CATEGORIES;
    }
  }
  return cache;
}

function setCategories(next: Category[]) {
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

/** 保存済みのカテゴリー一覧 */
export function useCategories(): Category[] {
  return useSyncExternalStore(subscribe, getCategories, () => DEFAULT_CATEGORIES);
}

/** カテゴリーを追加して、追加したカテゴリーを返す（名前が空なら null） */
export function addCategory(name: string, color: string): Category | null {
  const trimmed = name.trim();
  if (!trimmed) return null;
  const category: Category = {
    id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: trimmed,
    color,
    icon: 'tag.fill',
  };
  setCategories([...getCategories(), category]);
  return category;
}

export function updateCategory(id: string, patch: Pick<Category, 'name' | 'color'>) {
  const name = patch.name.trim();
  if (!name) return;
  setCategories(getCategories().map((c) => (c.id === id ? { ...c, name, color: patch.color } : c)));
}

/** 最後の 1 つは削除しない（選択肢が無くなるため） */
export function removeCategory(id: string) {
  const list = getCategories();
  if (list.length <= 1) return;
  setCategories(list.filter((c) => c.id !== id));
}
