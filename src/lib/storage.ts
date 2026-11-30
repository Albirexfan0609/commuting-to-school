import Storage from 'expo-sqlite/kv-store';

export function loadItem(key: string): string | null {
  try {
    return Storage.getItemSync(key);
  } catch {
    return null;
  }
}

export function saveItem(key: string, value: string) {
  try {
    Storage.setItemSync(key, value);
  } catch (e) {
    console.warn('保存に失敗しました', e);
  }
}
