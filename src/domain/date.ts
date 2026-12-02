export const DEFAULT_BIRTHDAY = '2026-07-04';

const WEEK_NAMES = ['日', '一', '二', '三', '四', '五', '六'];
const WEEK_LABELS = ['一', '二', '三', '四', '五', '六', '日'];

export function pad2(value: number): string {
  return value < 10 ? `0${String(value)}` : String(value);
}

export function dateKeyOf(date: Date): string {
  return `${String(date.getFullYear())}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function todayLocal(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** 严格校验，防止 2026-02-31 这类日期被 Date 自动进位成 3 月。 */
export function parseDateKey(value: unknown): Date | null {
  if (typeof value !== 'string') {
    return null;
  }
  const matched = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!matched) {
    return null;
  }
  const year = Number(matched[1]);
  const month = Number(matched[2]);
  const day = Number(matched[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
}

function startOfDayUTC(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
}

export function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDayUTC(to) - startOfDayUTC(from)) / 86400000);
}

/** 按月推进时把日期夹到目标月最后一天，避免 31 号生日在 2 月溢出。 */
export function addMonthsClamped(date: Date, months: number): Date {
  const target = new Date(date.getFullYear(), date.getMonth() + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(date.getDate(), lastDay));
  return target;
}

export type BabyAge = { months: number; days: number };

export function calcAge(birthday: Date, today: Date): BabyAge {
  let months = (today.getFullYear() - birthday.getFullYear()) * 12 + (today.getMonth() - birthday.getMonth());
  // 用月末夹取后的周年日判断是否满月：31 号生日在 2 月 28 日就算满 1 个月
  if (months >= 0 && daysBetween(addMonthsClamped(birthday, months), today) < 0) {
    months -= 1;
  }
  if (months < 0) {
    return { months, days: 0 };
  }
  const anchor = addMonthsClamped(birthday, months);
  return { months, days: Math.max(0, daysBetween(anchor, today)) };
}

export const MAX_MONTH_BUCKET = 35;
export const MONTH_BUCKET_COUNT = MAX_MONTH_BUCKET + 1;

export function bucketOf(months: number): number {
  if (months < 0) {
    return 0;
  }
  if (months >= MONTH_BUCKET_COUNT) {
    return MAX_MONTH_BUCKET;
  }
  return months;
}

export function monthLabel(bucket: number): string {
  return `${String(bucket)}-${String(bucket + 1)} 月`;
}

export function formatDateCN(date: Date): string {
  return `${String(date.getFullYear())}年${String(date.getMonth() + 1)}月${String(date.getDate())}日`;
}

export function formatChineseDate(date: Date): string {
  return `${formatDateCN(date)} 星期${WEEK_NAMES[date.getDay()] ?? ''}`;
}

export function formatMonthDay(date: Date): string {
  return `${String(date.getMonth() + 1)}月${String(date.getDate())}日`;
}

export function mondayOf(date: Date): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - offset);
  return copy;
}

export type WeekDay = {
  key: string;
  date: Date;
  label: string;
  isToday: boolean;
};

export function weekDaysOf(today: Date): WeekDay[] {
  const start = mondayOf(today);
  const todayKey = dateKeyOf(today);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    const key = dateKeyOf(date);
    return { key, date, label: WEEK_LABELS[index] ?? '', isToday: key === todayKey };
  });
}
