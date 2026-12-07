import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * ブラウザ（またはアプリ）で描画できる状態になったら true。
 * Web 版はサーバーで最初の HTML を作るが、サーバーの時計は UTC なので
 * 「今日」の日付などが端末とずれる。サーバーでは false を返して何も描かず、
 * ブラウザで描き直すことでずれを防ぐ。iPhone / Android アプリでは最初から true。
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
