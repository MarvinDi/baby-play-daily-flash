import { LIB_CATEGORIES, type Game } from './game';

export type LibraryFilters = {
  month: string;
  category: string;
  source: string;
  material: string;
};

export const EMPTY_FILTERS: LibraryFilters = {
  month: 'all',
  category: 'all',
  source: 'all',
  material: 'all',
};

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

export function matchesFilters(game: Game, filters: LibraryFilters): boolean {
  if (filters.month !== 'all' && String(game.monthRange[0]) !== filters.month) {
    return false;
  }
  if (filters.category !== 'all') {
    const category = normalizeCategory(game.category);
    // 「未分类」只在一个条目的分类确实非法时才可能被选中
    if (category !== filters.category) {
      return false;
    }
  }
  if (filters.source !== 'all' && !matchesSource(game, filters.source)) {
    return false;
  }
  if (filters.material !== 'all' && game.materials.indexOf('无需道具') === -1) {
    return false;
  }
  return true;
}

export function filterGames(games: Game[], filters: LibraryFilters): Game[] {
  return games.filter((game) => matchesFilters(game, filters));
}

export function hasActiveFilters(filters: LibraryFilters): boolean {
  return (
    filters.month !== 'all' ||
    filters.category !== 'all' ||
    filters.source !== 'all' ||
    filters.material !== 'all'
  );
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
