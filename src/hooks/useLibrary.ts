import { useCallback, useMemo, useState } from 'react';
import { allGames } from '@/domain/game';
import {
  EMPTY_FILTERS,
  filterGames,
  hasActiveFilters,
  sortGames,
  type LibraryFilters,
} from '@/domain/library';

export type UseLibraryResult = {
  games: ReturnType<typeof allGames>;
  results: ReturnType<typeof allGames>;
  filters: LibraryFilters;
  active: boolean;
  setFilter: (group: keyof LibraryFilters, value: string) => void;
  clear: () => void;
};

export function useLibrary(): UseLibraryResult {
  const games = useMemo(() => sortGames(allGames()), []);
  const [filters, setFilters] = useState<LibraryFilters>(EMPTY_FILTERS);

  const setFilter = useCallback((group: keyof LibraryFilters, value: string) => {
    setFilters((current) => ({
      ...current,
      [group]: current[group] === value ? 'all' : value,
    }));
  }, []);

  const clear = useCallback(() => {
    setFilters(EMPTY_FILTERS);
  }, []);

  const results = useMemo(() => filterGames(games, filters), [games, filters]);
  const active = useMemo(() => hasActiveFilters(filters), [filters]);

  return { games, results, filters, active, setFilter, clear };
}
