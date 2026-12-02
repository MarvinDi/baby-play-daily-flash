import { useCallback, useMemo, useState } from 'react';
import { allGames } from '@/domain/game';
import { emptyFilters, filterGames, hasActiveFilters, sortGames, type LibraryFilters } from '@/domain/library';

export type UseLibraryResult = {
  games: ReturnType<typeof allGames>;
  results: ReturnType<typeof allGames>;
  filters: LibraryFilters;
  active: boolean;
  toggleFilter: (group: keyof LibraryFilters, value: string) => void;
  clear: () => void;
};

export function useLibrary(): UseLibraryResult {
  const games = useMemo(() => sortGames(allGames()), []);
  const [filters, setFilters] = useState<LibraryFilters>(emptyFilters);

  const toggleFilter = useCallback((group: keyof LibraryFilters, value: string) => {
    setFilters((current) => {
      const selected = current[group];
      const next = selected.indexOf(value) === -1 ? selected.concat(value) : selected.filter((item) => item !== value);
      return { ...current, [group]: next };
    });
  }, []);

  const clear = useCallback(() => {
    setFilters(emptyFilters());
  }, []);

  const results = useMemo(() => filterGames(games, filters), [games, filters]);
  const active = useMemo(() => hasActiveFilters(filters), [filters]);

  return { games, results, filters, active, toggleFilter, clear };
}
