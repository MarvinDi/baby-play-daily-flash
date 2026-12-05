import { useCallback, useEffect, useRef, useState } from 'react';
import { todayLocal } from '@/domain/date';
import type { SaveBirthdayResult, TodayGameState } from '@/domain/today';
import { loadBirthday, loadTodayGame, resetBirthday, saveBirthday, swapToday } from '@/domain/today';

export type BirthdaySaveStatus = 'saved' | 'unsaved' | 'invalid';

export type UseTodayResult = {
  ready: boolean;
  birthday: Date | null;
  birthdayMessage: string;
  state: TodayGameState | null;
  swap: () => Promise<{ ok: boolean; title: string }>;
  save: (value: string) => Promise<{ status: BirthdaySaveStatus; date: Date | null }>;
  reset: () => Promise<SaveBirthdayResult>;
};

export function useToday(dateKey: string): UseTodayResult {
  const [ready, setReady] = useState(false);
  const [birthday, setBirthday] = useState<Date | null>(null);
  const [birthdayMessage, setBirthdayMessage] = useState('');
  const [state, setState] = useState<TodayGameState | null>(null);
  const birthdayAliveRef = useRef(true);
  const gameAliveRef = useRef(true);

  useEffect(() => {
    birthdayAliveRef.current = true;
    void (async () => {
      const loaded = await loadBirthday(todayLocal());
      if (!birthdayAliveRef.current) {
        return;
      }
      setBirthday(loaded.date);
      setBirthdayMessage(loaded.message);
      setReady(true);
    })();
    return () => {
      birthdayAliveRef.current = false;
    };
  }, []);

  useEffect(() => {
    gameAliveRef.current = true;
    if (birthday === null) {
      return () => {
        gameAliveRef.current = false;
      };
    }
    void (async () => {
      const next = await loadTodayGame(birthday, todayLocal());
      if (gameAliveRef.current) {
        setState(next);
      }
    })();
    return () => {
      gameAliveRef.current = false;
    };
  }, [birthday, dateKey]);

  const swap = useCallback(async () => {
    if (state === null) {
      return { ok: false, title: '' };
    }
    const result = await swapToday(state, dateKey);
    if (result.ok) {
      setState(result.next);
    }
    return { ok: result.ok, title: result.next.game?.title ?? '' };
  }, [state, dateKey]);

  const save = useCallback(async (value: string) => {
    const result = await saveBirthday(value, todayLocal());
    if (result === null) {
      return { status: 'invalid' as const, date: null };
    }
    setBirthday(result.date);
    setBirthdayMessage('');
    return { status: result.ok ? ('saved' as const) : ('unsaved' as const), date: result.date };
  }, []);

  const reset = useCallback(async () => {
    const result = await resetBirthday(todayLocal());
    setBirthday(result.date);
    setBirthdayMessage('');
    return result;
  }, []);

  return { ready, birthday, birthdayMessage, state, swap, save, reset };
}
