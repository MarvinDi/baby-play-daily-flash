import { calcAge, parseDateKey } from '@/domain/date';
import { allGames, poolFor } from '@/domain/game';
import { filterGames, EMPTY_FILTERS } from '@/domain/library';
import { getAudioState } from '@/lib/audioRuntime';
import { storageBackend } from '@/domain/storage';

type DevtoolsWindow = {
  __bpd?: {
    calcAge: (birthday: string, today: string) => { months: number; days: number };
    allGames: () => number;
    poolFor: (bucket: number) => number;
    filter: (filters: Partial<typeof EMPTY_FILTERS>) => number;
    audioState: () => { muted: boolean };
    storageBackend: () => 'host' | 'local';
  };
};

/** 仅开发环境暴露纯函数，便于自测月龄边界与筛选数量；不参与任何业务渲染。 */
export function installDevtools(): void {
  const env = (import.meta as unknown as { env?: { DEV?: boolean } }).env;
  if (env?.DEV !== true) {
    return;
  }
  (window as unknown as DevtoolsWindow).__bpd = {
    calcAge: (birthday, today) => {
      const birth = parseDateKey(birthday);
      const current = parseDateKey(today);
      if (!birth || !current) {
        return { months: 0, days: 0 };
      }
      return calcAge(birth, current);
    },
    allGames: () => allGames().length,
    poolFor: (bucket) => poolFor(bucket).length,
    filter: (filters) => filterGames(allGames(), { ...EMPTY_FILTERS, ...filters }).length,
    audioState: () => getAudioState(),
    storageBackend: () => storageBackend(),
  };
}
