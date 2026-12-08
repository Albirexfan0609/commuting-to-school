/** 登校 / 下校。合計せず常に分けて扱う */
export type Direction = 'to_school' | 'from_school';

export const DIRECTION_LABEL: Record<Direction, string> = {
  to_school: '登校',
  from_school: '下校',
};

export const DIRECTION_OPTIONS = [
  { value: 'to_school', label: '登校' },
  { value: 'from_school', label: '下校' },
] as const satisfies readonly { value: Direction; label: string }[];

export type CommuteLog = {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  direction: Direction;
  categoryId: string;
  /** HH:mm（手動入力時は任意） */
  startTime?: string;
  /** HH:mm（手動入力時は任意） */
  endTime?: string;
  durationMinutes: number;
  memo: string;
};

export type Category = {
  id: string;
  name: string;
  color: string;
  /** SF Symbol 名 */
  icon: string;
};

export type NextDayMemo = {
  id: string;
  /** YYYY-MM-DD */
  targetDate: string;
  content: string;
  /** HH:mm */
  notifyTime: string;
  isNotificationEnabled: boolean;
  /** 予約した通知の ID（取り消しに使う）。予約していなければ無し */
  notificationId?: string;
};
