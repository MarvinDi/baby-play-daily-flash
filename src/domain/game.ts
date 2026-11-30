import { GAMES } from '@/data/games';

export const LIB_CATEGORIES = ['大动作', '精细动作', '语言沟通', '认知与感官', '社交情感'] as const;

export type GameCategory = (typeof LIB_CATEGORIES)[number];

export type Game = {
  id: string;
  monthRange: number[];
  title: string;
  ability: string;
  category: GameCategory;
  materials: string;
  steps: string[];
  durationMin: number;
  safety: string;
  source: string;
  why: string;
};

const REQUIRED_TEXT_FIELDS = ['title', 'ability', 'materials', 'safety', 'source', 'why'] as const;

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** 字段不完整的内容不得进入游戏池，否则会以「来源待补充」之类的占位卡片展示。 */
export function isValidGame(value: unknown): value is Game {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const game = value as Partial<Game>;
  if (!isNonEmptyString(game.id)) {
    return false;
  }
  if (!Array.isArray(game.monthRange) || game.monthRange.length < 2) {
    return false;
  }
  const [start, end] = game.monthRange;
  if (
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    (start as number) < 0 ||
    (end as number) <= (start as number)
  ) {
    return false;
  }
  if (typeof game.durationMin !== 'number' || !Number.isFinite(game.durationMin) || game.durationMin <= 0) {
    return false;
  }
  if (!Array.isArray(game.steps) || game.steps.length === 0) {
    return false;
  }
  if (!game.steps.every((step) => isNonEmptyString(step))) {
    return false;
  }
  return REQUIRED_TEXT_FIELDS.every((field) => isNonEmptyString(game[field]));
}

const warnedInvalidGames = new Set<string>();

let cachedGames: Game[] | null = null;

export function allGames(): Game[] {
  if (cachedGames) {
    return cachedGames;
  }
  const raw: unknown = GAMES;
  const list = Array.isArray(raw) ? raw : [];
  cachedGames = list.filter((game) => {
    if (isValidGame(game)) {
      return true;
    }
    const id = (game as { id?: unknown } | null)?.id;
    const key = typeof id === 'string' && id !== '' ? id : '(无 id)';
    if (!warnedInvalidGames.has(key)) {
      warnedInvalidGames.add(key);
      console.warn('游戏条目字段不完整，已从游戏池剔除：', key);
    }
    return false;
  });
  return cachedGames;
}

/** 支持跨月区间：[4,6) 的条目在 4、5 两个桶里都可用。 */
export function poolFor(bucket: number): Game[] {
  return allGames().filter((game) => {
    const start = game.monthRange[0] ?? 0;
    const end = game.monthRange[1] ?? start + 1;
    return start <= bucket && bucket < end;
  });
}

export function hashString(text: string): number {
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
  }
  return hash;
}

export function pickGame(pool: Game[], dateKey: string, offset: number): Game | null {
  if (pool.length === 0) {
    return null;
  }
  const base = hashString(dateKey) % pool.length;
  const index = (base + offset) % pool.length;
  return pool[index] ?? null;
}

export function baseIndexOf(pool: Game[], dateKey: string): number {
  return pool.length > 0 ? hashString(dateKey) % pool.length : 0;
}

export function textOr(value: unknown, fallback: string): string {
  return isNonEmptyString(value) ? value.trim() : fallback;
}
