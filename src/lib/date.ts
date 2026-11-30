const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'] as const;

const pad = (n: number) => String(n).padStart(2, '0');

/** Date → YYYY-MM-DD（端末のローカル時刻） */
export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** YYYY-MM-DD → Date（ローカル時刻の 0:00） */
export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, days: number): string {
  const d = fromDateKey(key);
  d.setDate(d.getDate() + days);
  return toDateKey(d);
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function weekdayOf(key: string): string {
  return WEEKDAYS[fromDateKey(key).getDay()];
}

/** 6月15日（月） */
export function formatMonthDay(key: string): string {
  const d = fromDateKey(key);
  return `${d.getMonth() + 1}月${d.getDate()}日（${weekdayOf(key)}）`;
}

/** 2026年6月15日（月） */
export function formatFullDate(key: string): string {
  return `${fromDateKey(key).getFullYear()}年${formatMonthDay(key)}`;
}

/** 2026年6月 */
export function formatYearMonth(key: string): string {
  const d = fromDateKey(key);
  return `${d.getFullYear()}年${d.getMonth() + 1}月`;
}

/** 指定日を含む週の月曜日 */
export function startOfWeek(key: string): string {
  const day = fromDateKey(key).getDay();
  return addDays(key, -((day + 6) % 7));
}

/** 200 → 3時間20分 / 35 → 35分 */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}分`;
  return m === 0 ? `${h}時間` : `${h}時間${m}分`;
}

/**
 * 計測した秒数 → 記録する分数（このアプリの記録ルール）
 * 秒は切り捨て：N分0秒〜N分59秒 → N分（1分未満は 0 分で記録しない）
 */
export function secondsToRecordMinutes(totalSeconds: number): number {
  return Math.floor(Math.max(0, totalSeconds) / 60);
}

/** 秒 → 00:00:00 */
export function formatClock(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

/** 秒 → 24:38（1時間未満は mm:ss） */
export function formatElapsed(totalSeconds: number): string {
  return totalSeconds < 3600 ? formatClock(totalSeconds).slice(3) : formatClock(totalSeconds);
}
