import type { Game } from '@/domain/game';
import { poolFor, pickGame } from '@/domain/game';
import {
  DEFAULT_BIRTHDAY,
  MONTH_BUCKET_COUNT,
  bucketOf,
  calcAge,
  dateKeyOf,
  daysBetween,
  formatDateCN,
  parseDateKey,
  todayLocal,
  type BabyAge,
} from '@/domain/date';
import { readBirthdayKey, readOffset, writeBirthdayKey, writeOffset } from '@/domain/records';

export type BirthdayState = {
  ready: boolean;
  date: Date;
  notBefore: string;
  message: string;
};

export type TodayGameState = {
  birthday: Date;
  age: BabyAge;
  bucket: number;
  pool: Game[];
  game: Game | null;
  offset: number;
};

export function resolveBirthday(stored: string | null, today: Date): { date: Date; message: string } {
  const parsed = parseDateKey(stored);
  if (parsed && daysBetween(parsed, today) >= 0) {
    return { date: parsed, message: '' };
  }
  const fallback = parseDateKey(DEFAULT_BIRTHDAY) ?? today;
  let message = '';
  if (stored !== null && stored !== '') {
    message = parsed ? '保存的生日晚于今天，已暂时按默认生日计算。' : '保存的生日无法识别，已暂时按默认生日计算。';
  }
  return { date: fallback, message };
}

export async function loadBirthday(today: Date): Promise<BirthdayState> {
  const stored = await readBirthdayKey();
  const resolved = resolveBirthday(stored, today);
  return {
    ready: true,
    date: resolved.date,
    notBefore: '',
    message: resolved.message,
  };
}

export async function loadTodayGame(birthday: Date, today: Date): Promise<TodayGameState> {
  const age = calcAge(birthday, today);
  const bucket = bucketOf(age.months);
  const pool = poolFor(bucket);
  const storedOffset = pool.length > 1 ? await readOffset(dateKeyOf(today)) : 0;
  const offset = pool.length > 0 ? storedOffset % pool.length : 0;
  return {
    birthday,
    age,
    bucket,
    pool,
    offset,
    game: pickGame(pool, dateKeyOf(today), offset),
  };
}

export async function swapToday(state: TodayGameState, dateKey: string): Promise<{ ok: boolean; next: TodayGameState }> {
  if (state.pool.length <= 1) {
    return { ok: false, next: state };
  }
  // 写入前重读偏移，避免两个标签页并发换卡时互相覆盖
  const latest = await readOffset(dateKey);
  const nextOffset = ((latest % state.pool.length) + 1) % state.pool.length;
  const ok = await writeOffset(dateKey, nextOffset);
  if (!ok) {
    return { ok: false, next: state };
  }
  return {
    ok: true,
    next: { ...state, offset: nextOffset, game: pickGame(state.pool, dateKey, nextOffset) },
  };
}

export type SaveBirthdayResult = { ok: boolean; date: Date };

export async function saveBirthday(value: string, today: Date): Promise<SaveBirthdayResult | null> {
  const parsed = parseDateKey(value);
  if (!parsed) {
    return null;
  }
  if (daysBetween(parsed, today) < 0) {
    return null;
  }
  const ok = await writeBirthdayKey(dateKeyOf(parsed));
  return { ok, date: parsed };
}

export async function resetBirthday(today: Date): Promise<SaveBirthdayResult> {
  const fallback = parseDateKey(DEFAULT_BIRTHDAY) ?? today;
  const ok = await writeBirthdayKey(dateKeyOf(fallback));
  return { ok, date: fallback };
}

export function describeAge(age: BabyAge, bucketOfMonths: number): string {
  if (age.months < 0) {
    return '宝宝还没出生';
  }
  return `${String(age.months)} 个月 ${String(age.days)} 天 · 第 ${String(bucketOfMonths + 1)} 个月`;
}

export function ageHints(age: BabyAge, birthday: Date): string {
  if (age.months < 0) {
    return `预产期约 ${formatDateCN(birthday)}，等宝宝出生后再来挑今天的游戏吧。`;
  }
  if (age.months >= MONTH_BUCKET_COUNT) {
    return '宝宝已满 36 个月，暂时沿用 35-36 个月的内容。';
  }
  return '';
}

export function emptyCopy(age: BabyAge): { title: string; text: string } {
  if (age.months < 0) {
    return {
      title: '宝宝还没出生',
      text: '等宝宝出生后再来挑今天的游戏吧；也可以在设置里改成实际生日。',
    };
  }
  if (age.months >= MONTH_BUCKET_COUNT) {
    return {
      title: '36 个月以上的内容还在整理',
      text: '目前暂时沿用 35-36 个月的内容池，这个月龄还没有收录条目。',
    };
  }
  return {
    title: '这个月龄的内容还在整理',
    text: '可以先在设置里核对宝宝生日，或过几天再来看看。',
  };
}

export function todayKey(): string {
  return dateKeyOf(todayLocal());
}
