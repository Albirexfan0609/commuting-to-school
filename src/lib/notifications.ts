import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * 端末の中で予約するローカル通知（プッシュ通知は使わない）。
 * Web 版は notifications.web.ts（通知は出せないので何もしない）。
 */
export const notificationsSupported = true;

/** Android の通知チャンネル（Android 13 以降は、これが無いと許可のダイアログが出ない） */
const CHANNEL_ID = 'next-day-plan';

// アプリを開いているときに時刻になっても、バナーで表示する
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** 通知の許可を確認し、まだなら許可を求める。許可されていれば true */
async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: '明日のプラン',
      importance: AndroidImportance.HIGH,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (isAllowed(current)) return true;
  if (!current.canAskAgain) return false;
  return isAllowed(await Notifications.requestPermissionsAsync());
}

function isAllowed(s: Notifications.NotificationPermissionsStatus): boolean {
  // iOS は「仮の許可（provisional）」でも通知センターに届く
  return s.granted || s.ios?.status === IosAuthorizationStatus.PROVISIONAL;
}

/**
 * 指定した日時に 1 回だけ通知を予約する。
 * 予約できたら通知の ID、許可されていない・過去の日時なら null。
 */
export async function scheduleReminder(
  date: Date,
  title: string,
  body: string,
): Promise<string | null> {
  if (date.getTime() <= Date.now()) return null;
  if (!(await ensurePermission())) return null;
  return Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL_ID },
  });
}

/** 予約した通知を取り消す（すでに通知済み・存在しない ID でもエラーにしない） */
export async function cancelReminder(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
}
