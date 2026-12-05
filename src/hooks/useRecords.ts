import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { parseDateKey, todayLocal, weekDaysOf, type WeekDay } from '@/domain/date';
import { readCheckin, readTooHard, toggleId, writeCheckin, writeTooHard } from '@/domain/records';

export type ToggleResult = 'added' | 'removed' | 'failed';

export type UseRecordsResult = {
  checkins: string[];
  tooHard: string[];
  weekDays: WeekDay[];
  weekFilled: Record<string, boolean>;
  toggleCheckin: (gameId: string) => Promise<ToggleResult>;
  toggleTooHard: (gameId: string) => Promise<ToggleResult>;
};

export function useRecords(dateKey: string): UseRecordsResult {
  const [checkins, setCheckins] = useState<string[]>([]);
  const [tooHard, setTooHard] = useState<string[]>([]);
  const [weekFilled, setWeekFilled] = useState<Record<string, boolean>>({});
  const [revision, setRevision] = useState(0);
  const dayAliveRef = useRef(true);
  const weekAliveRef = useRef(true);

  const weekDays = useMemo(() => weekDaysOf(parseDateKey(dateKey) ?? todayLocal()), [dateKey]);

  useEffect(() => {
    dayAliveRef.current = true;
    void (async () => {
      const [dayCheckins, dayTooHard] = await Promise.all([readCheckin(dateKey), readTooHard(dateKey)]);
      if (!dayAliveRef.current) {
        return;
      }
      setCheckins(dayCheckins);
      setTooHard(dayTooHard);
    })();
    return () => {
      dayAliveRef.current = false;
    };
  }, [dateKey]);

  useEffect(() => {
    weekAliveRef.current = true;
    void (async () => {
      const lists = await Promise.all(weekDays.map((day) => readCheckin(day.key)));
      if (!weekAliveRef.current) {
        return;
      }
      const filled: Record<string, boolean> = {};
      weekDays.forEach((day, index) => {
        filled[day.key] = (lists[index] ?? []).length > 0;
      });
      setWeekFilled(filled);
    })();
    return () => {
      weekAliveRef.current = false;
    };
  }, [weekDays, revision]);

  const toggleCheckin = useCallback(
    async (gameId: string) => {
      // 写入前重读，保证多标签页下的打卡记录能合并而不是互相覆盖
      const latest = await readCheckin(dateKey);
      const next = toggleId(latest, gameId);
      const ok = await writeCheckin(dateKey, next);
      if (!ok) {
        return 'failed' as const;
      }
      setCheckins(next);
      setRevision((value) => value + 1);
      return next.includes(gameId) ? ('added' as const) : ('removed' as const);
    },
    [dateKey],
  );

  const toggleTooHard = useCallback(
    async (gameId: string) => {
      const latest = await readTooHard(dateKey);
      const next = toggleId(latest, gameId);
      const ok = await writeTooHard(dateKey, next);
      if (!ok) {
        return 'failed' as const;
      }
      setTooHard(next);
      return next.includes(gameId) ? ('added' as const) : ('removed' as const);
    },
    [dateKey],
  );

  return { checkins, tooHard, weekDays, weekFilled, toggleCheckin, toggleTooHard };
}
