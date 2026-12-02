import { dateKeyOf, parseDateKey, todayLocal } from './date';

export type DateParts = { year: number; month: number; day: number };

export const PICKER_YEARS_BACK = 6;

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function pickerMaxDate(max: string): Date {
  return parseDateKey(max) ?? todayLocal();
}

/** 把任意输入收敛到「不晚于 maxDate」的合法年月日。 */
export function clampDateParts(parts: DateParts, maxDate: Date, minYear: number): DateParts {
  const year = Math.min(Math.max(parts.year, minYear), maxDate.getFullYear());
  let month = Math.min(Math.max(parts.month, 1), 12);
  if (year === maxDate.getFullYear()) {
    month = Math.min(month, maxDate.getMonth() + 1);
  }
  let day = Math.min(Math.max(parts.day, 1), daysInMonth(year, month));
  if (year === maxDate.getFullYear() && month === maxDate.getMonth() + 1) {
    day = Math.min(day, maxDate.getDate());
  }
  return { year, month, day };
}

export function partsFromValue(value: string, maxDate: Date): DateParts {
  const parsed = parseDateKey(value) ?? maxDate;
  const minYear = Math.min(maxDate.getFullYear() - PICKER_YEARS_BACK, parsed.getFullYear());
  return clampDateParts({ year: parsed.getFullYear(), month: parsed.getMonth() + 1, day: parsed.getDate() }, maxDate, minYear);
}

export function dateKeyOfParts(parts: DateParts): string {
  return dateKeyOf(new Date(parts.year, parts.month - 1, parts.day));
}

export function monthOptions(year: number, maxDate: Date): number[] {
  const lastMonth = year === maxDate.getFullYear() ? maxDate.getMonth() + 1 : 12;
  return Array.from({ length: lastMonth }, (_, index) => index + 1);
}

export function dayOptions(year: number, month: number, maxDate: Date): number[] {
  const lastDay = daysInMonth(year, month);
  const cap = year === maxDate.getFullYear() && month === maxDate.getMonth() + 1 ? Math.min(lastDay, maxDate.getDate()) : lastDay;
  return Array.from({ length: cap }, (_, index) => index + 1);
}
