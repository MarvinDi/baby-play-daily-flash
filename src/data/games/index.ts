import type { Game } from '@/domain/game';
import { GAMES_0_12 } from './core';
import { GAMES_12_18 } from './toddler-12-18';
import { GAMES_18_24 } from './toddler-18-24';
import { GAMES_24_30 } from './toddler-24-30';
import { GAMES_30_36 } from './toddler-30-36';

/** 0–36 月龄全量内容：0-12 月每桶 8 条，12-36 月每桶 6 条。 */
export const GAMES: Game[] = [...GAMES_0_12, ...GAMES_12_18, ...GAMES_18_24, ...GAMES_24_30, ...GAMES_30_36];
