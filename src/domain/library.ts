import { LIB_CATEGORIES, type Game } from './game';
import { matchesMonthBand } from './monthBands';

/** 每个维度都是「已选值集合」：空数组 = 全部，多个值之间取并集（同维 OR）。 */
export type LibraryFilters = {
  month: string[];
  category: string[];
  source: string[];
  material: string[];
  duration: string[];
};

export function emptyFilters(): LibraryFilters {
  return { month: [], category: [], source: [], material: [], duration: [] };
}

export const EMPTY_FILTERS: LibraryFilters = emptyFilters();

export const NO_MATERIAL = 'no-material';
export const OTHER_SOURCE_KEY = 'other';

export const LIB_SOURCES: Array<{ key: string; label: string; pattern: RegExp }> = [
  { key: 'who', label: '世界卫生组织', pattern: /世界卫生组织|WHO/i },
  { key: 'unicef', label: '联合国儿童基金会', pattern: /联合国儿童基金会|UNICEF/i },
  { key: 'aap', label: '美国儿科学会', pattern: /美国儿科学会|AAP/i },
  { key: 'phmc', label: '人民卫生出版社', pattern: /人民卫生出版社/ },
];

const CATEGORY_FALLBACK = '未分类';

export function normalizeCategory(value: unknown): string {
  const matched = LIB_CATEGORIES.find((category) => category === value);
  return matched ?? CATEGORY_FALLBACK;
}

function matchesSource(game: Game, key: string): boolean {
  if (key === OTHER_SOURCE_KEY) {
    return LIB_SOURCES.every((source) => !source.pattern.test(game.source));
  }
  const source = LIB_SOURCES.find((item) => item.key === key);
  return source ? source.pattern.test(game.source) : true;
}

/** 时长分桶：3 分钟以内 / 4 分钟 / 5 分钟及以上（含 5 与 10 分钟条目）。 */
export const DURATION_BUCKETS: Array<{ key: string; label: string; test: (minutes: unknown) => boolean }> = [
  { key: 'le3', label: '3 分钟以内', test: (minutes) => typeof minutes === 'number' && minutes > 0 && minutes <= 3 },
  { key: 'eq4', label: '4 分钟', test: (minutes) => minutes === 4 },
  { key: 'ge5', label: '5 分钟及以上', test: (minutes) => typeof minutes === 'number' && minutes >= 5 },
];

export function matchesDuration(game: Game, keys: string[]): boolean {
  if (keys.length === 0) {
    return true;
  }
  return DURATION_BUCKETS.some((bucket) => keys.indexOf(bucket.key) !== -1 && bucket.test(game.durationMin));
}

export function matchesFilters(game: Game, filters: LibraryFilters): boolean {
  // 同维 OR：某维选了多个值时命中任意一个即通过；空数组表示「全部」
  if (filters.month.length > 0 && !filters.month.some((key) => matchesMonthBand(game.monthRange, key))) {
    return false;
  }
  if (filters.category.length > 0 && filters.category.indexOf(normalizeCategory(game.category)) === -1) {
    return false;
  }
  if (filters.source.length > 0 && !filters.source.some((key) => matchesSource(game, key))) {
    return false;
  }
  if (filters.material.length > 0) {
    const noMaterial = game.materials.indexOf('无需道具') !== -1;
    if (!filters.material.some((key) => (key === NO_MATERIAL ? noMaterial : !noMaterial))) {
      return false;
    }
  }
  if (!matchesDuration(game, filters.duration)) {
    return false;
  }
  return true;
}

export function filterGames(games: Game[], filters: LibraryFilters): Game[] {
  return games.filter((game) => matchesFilters(game, filters));
}

export function hasActiveFilters(filters: LibraryFilters): boolean {
  return filters.month.length > 0 || filters.category.length > 0 || filters.source.length > 0 || filters.material.length > 0 || filters.duration.length > 0;
}

export function sortGames(games: Game[]): Game[] {
  return [...games].sort((left, right) => {
    const monthDiff = (left.monthRange[0] ?? 0) - (right.monthRange[0] ?? 0);
    if (monthDiff !== 0) {
      return monthDiff;
    }
    return left.id.localeCompare(right.id);
  });
}

export function hasOtherSources(games: Game[]): boolean {
  return games.some((game) => LIB_SOURCES.every((source) => !source.pattern.test(game.source)));
}

export function hasFallbackCategory(games: Game[]): boolean {
  return games.some((game) => normalizeCategory(game.category) === CATEGORY_FALLBACK);
}

export { CATEGORY_FALLBACK };
