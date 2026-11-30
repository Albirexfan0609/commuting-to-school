// Web では expo-sqlite に wasm と COOP/COEP ヘッダーの設定が要るため、localStorage を使う。

export function loadItem(key: string): string | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function saveItem(key: string, value: string) {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
  } catch (e) {
    console.warn('保存に失敗しました', e);
  }
}
