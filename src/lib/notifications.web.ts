// Web 版では通知を出せない（expo-notifications は iOS / Android のみ対応）ので、何もしない。

export const notificationsSupported = false;

export async function scheduleReminder(
  _date: Date,
  _title: string,
  _body: string,
): Promise<string | null> {
  return null;
}

export async function cancelReminder(_id: string): Promise<void> {}
