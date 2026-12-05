import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Toaster, toast } from 'sonner';
import { AppHeader } from '@/components/AppHeader';
import { LibraryView } from '@/components/LibraryView';
import { TodayView } from '@/components/TodayView';
import { ViewSwitch, type ViewName } from '@/components/ViewSwitch';
import { dateKeyOf, daysBetween, formatChineseDate, formatDateCN, parseDateKey, todayLocal } from '@/domain/date';
import { ageHints, describeAge, emptyCopy } from '@/domain/today';
import { installDevtools } from '@/devtools';
import { playCheckinChime } from '@/lib/feedback';
import { useDateKey } from '@/hooks/useDateKey';
import { useLibrary } from '@/hooks/useLibrary';
import { useRecords } from '@/hooks/useRecords';
import { useToday } from '@/hooks/useToday';
import './App.css';

type SettingsMessage = { text: string; isError: boolean };

function viewFromHash(): ViewName {
  return window.location.hash === '#library' ? 'library' : 'today';
}

export default function App() {
  const dateKey = useDateKey();
  const today = useToday(dateKey);
  const records = useRecords(dateKey);
  const library = useLibrary();

  const [view, setView] = useState<ViewName>(viewFromHash);
  const [birthdayDraft, setBirthdayDraft] = useState<string | null>(null);
  const [settingsOverride, setSettingsOverride] = useState<SettingsMessage | null>(null);

  const state = today.state;
  const game = state?.game ?? null;
  const checked = game !== null && records.checkins.includes(game.id);
  const marked = game !== null && records.tooHard.includes(game.id);

  // 输入框以「草稿优先、否则跟随已保存生日」派生，避免用 effect 反向同步 state
  const birthdayInput = birthdayDraft ?? (today.birthday !== null ? dateKeyOf(today.birthday) : '');
  const settingsMessage: SettingsMessage = settingsOverride ?? {
    text: today.birthdayMessage,
    isError: today.birthdayMessage !== '',
  };

  useEffect(() => {
    installDevtools();
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setView(viewFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
    };
  }, []);

  const switchView = useCallback((next: ViewName) => {
    const target = next === 'library' ? '#library' : '';
    if (window.location.hash === target) {
      setView(next);
      return;
    }
    try {
      window.location.hash = target;
      setView(next);
    } catch {
      // 宿主禁止改 hash 时退化为纯状态切换
      setView(next);
    }
  }, []);

  const handleSwap = useCallback(async () => {
    const result = await today.swap();
    if (!result.ok) {
      toast('浏览器未能保存换卡，刷新后会回到原来的游戏');
      return;
    }
    toast(`换好啦：${result.title !== '' ? result.title : '今天的游戏'}`);
  }, [today]);

  const handleCheckin = useCallback(async () => {
    if (game === null) {
      return;
    }
    const result = await records.toggleCheckin(game.id);
    if (result === 'failed') {
      toast('浏览器未能保存打卡，刷新后会丢失');
      return;
    }
    if (result === 'added') {
      void playCheckinChime();
    }
    toast(result === 'added' ? '打卡成功，再点一次可以取消' : '已取消今天的打卡');
  }, [game, records]);

  const handleTooHard = useCallback(async () => {
    if (game === null) {
      return;
    }
    const result = await records.toggleTooHard(game.id);
    if (result === 'failed') {
      toast('浏览器未能保存标注，刷新后会丢失');
      return;
    }
    toast(result === 'added' ? '已标注：宝宝今天还做不到，可点「换一个」' : '已取消标注');
  }, [game, records]);

  const handleSaveBirthday = useCallback(async () => {
    const parsed = parseDateKey(birthdayInput);
    if (parsed === null) {
      setSettingsOverride({ text: '请选择宝宝生日，格式为 YYYY-MM-DD。', isError: true });
      toast('生日格式不正确，未保存');
      return;
    }
    if (daysBetween(parsed, todayLocal()) < 0) {
      setSettingsOverride({ text: '生日不能晚于今天，请重新选择。', isError: true });
      toast('生日不能晚于今天');
      return;
    }
    const result = await today.save(birthdayInput);
    if (result.status === 'saved' && result.date !== null) {
      setSettingsOverride({
        text: `已保存 ${formatDateCN(result.date)}，月龄与今日游戏已更新。`,
        isError: false,
      });
      toast('生日已更新');
      return;
    }
    setSettingsOverride({
      text: '已按新生日更新显示，但浏览器未能保存，刷新后会回到上次保存的生日。',
      isError: true,
    });
    toast('浏览器未能保存生日');
  }, [birthdayInput, today]);

  const handleResetBirthday = useCallback(async () => {
    const result = await today.reset();
    // 清掉草稿，让输入框回落到「跟随已保存生日」，否则会残留恢复前的旧日期
    setBirthdayDraft(null);
    setSettingsOverride({
      text: result.ok ? `已恢复默认生日 ${formatDateCN(result.date)}。` : '已按默认生日更新显示，但浏览器未能保存，刷新后会恢复原生日。',
      isError: !result.ok,
    });
    toast(result.ok ? '已恢复默认生日' : '浏览器未能保存，刷新后会恢复原生日');
  }, [today]);

  const openSettings = useCallback(() => {
    const panel = document.querySelector('[data-testid="settings-panel"]');
    if (panel instanceof HTMLDetailsElement) {
      panel.open = true;
      panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  const ageText = state !== null ? describeAge(state.age, state.bucket) : '正在计算月龄…';
  const dateText = useMemo(() => formatChineseDate(parseDateKey(dateKey) ?? todayLocal()), [dateKey]);
  const hint = state !== null ? ageHints(state.age, state.birthday) : '';
  const empty = state !== null ? emptyCopy(state.age) : { title: '正在加载', text: '正在读取本地内容…' };

  return (
    <MotionConfig reducedMotion="user">
      <div id="container" className="app-shell min-h-screen">
        <div className="mx-auto flex w-full max-w-[560px] flex-col px-4 pb-10 sm:px-6">
          <AppHeader ageText={ageText} dateText={dateText} hint={hint} />
          <ViewSwitch view={view} onChange={switchView} />

          <main className="mt-1">
            {view === 'library' ? (
              <LibraryView
                games={library.games}
                results={library.results}
                filters={library.filters}
                active={library.active}
                onSelect={library.toggleFilter}
                onSelectSingle={library.selectFilter}
                onClear={library.clear}
              />
            ) : null}

            {view === 'today' ? (
              state !== null ? (
                <TodayView
                  game={game}
                  poolSize={state.pool.length}
                  checked={checked}
                  marked={marked}
                  emptyCopy={empty}
                  weekDays={records.weekDays}
                  weekFilled={records.weekFilled}
                  ageText={ageText}
                  settings={{
                    value: birthdayInput,
                    max: dateKey,
                    message: settingsMessage.text,
                    isError: settingsMessage.isError,
                    onChange: setBirthdayDraft,
                    onSave: () => {
                      void handleSaveBirthday();
                    },
                    onReset: () => {
                      void handleResetBirthday();
                    },
                  }}
                  onSwap={() => {
                    void handleSwap();
                  }}
                  onCheckin={() => {
                    void handleCheckin();
                  }}
                  onTooHard={() => {
                    void handleTooHard();
                  }}
                  onOpenSettings={openSettings}
                  onShareResult={(message) => {
                    toast(message);
                  }}
                />
              ) : (
                <div data-testid="today-loading" className="mt-6 space-y-3">
                  <div className="skeleton h-44 rounded-[28px]" />
                  <div className="skeleton h-14 rounded-[24px]" />
                  <div className="skeleton h-24 rounded-[28px]" />
                </div>
              )
            ) : null}
          </main>
        </div>
        <Toaster position="top-center" duration={2000} />
      </div>
    </MotionConfig>
  );
}
