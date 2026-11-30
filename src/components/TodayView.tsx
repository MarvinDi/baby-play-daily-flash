import type { WeekDay } from '@/domain/date';
import type { Game } from '@/domain/game';
import { ActionBar } from '@/components/ActionBar';
import { EmptyState } from '@/components/EmptyState';
import { GameCard } from '@/components/GameCard';
import { SettingsPanel } from '@/components/SettingsPanel';
import { ShareSection } from '@/components/ShareSection';
import { WeekDots } from '@/components/WeekDots';

type TodayViewProps = {
  game: Game | null;
  poolSize: number;
  checked: boolean;
  marked: boolean;
  emptyCopy: { title: string; text: string };
  weekDays: WeekDay[];
  weekFilled: Record<string, boolean>;
  ageText: string;
  settings: {
    value: string;
    max: string;
    message: string;
    isError: boolean;
    onChange: (value: string) => void;
    onSave: () => void;
    onReset: () => void;
  };
  onSwap: () => void;
  onCheckin: () => void;
  onTooHard: () => void;
  onOpenSettings: () => void;
  onShareResult: (message: string) => void;
};

export function TodayView({
  game,
  poolSize,
  checked,
  marked,
  emptyCopy,
  weekDays,
  weekFilled,
  ageText,
  settings,
  onSwap,
  onCheckin,
  onTooHard,
  onOpenSettings,
  onShareResult,
}: TodayViewProps) {
  return (
    <div data-testid="today-view" className="pb-2">
      {game ? (
        <GameCard game={game} marked={marked} onToggleTooHard={onTooHard} />
      ) : (
        <EmptyState
          title={emptyCopy.title}
          text={emptyCopy.text}
          actionLabel="去设置生日"
          onAction={onOpenSettings}
          actionTestId="btn-empty-settings"
        />
      )}

      <ActionBar
        canSwap={Boolean(game) && poolSize > 1}
        canCheckin={Boolean(game)}
        checked={checked}
        onSwap={onSwap}
        onCheckin={onCheckin}
      />

      <WeekDots days={weekDays} filled={weekFilled} />

      <SettingsPanel
        value={settings.value}
        max={settings.max}
        message={settings.message}
        isError={settings.isError}
        onChange={settings.onChange}
        onSave={settings.onSave}
        onReset={settings.onReset}
      />

      <ShareSection game={game} ageText={ageText} onResult={onShareResult} />

      <p className="mt-5 px-2 text-center text-[11px] leading-relaxed text-[#b09a88]">
        内容仅供参考，如对宝宝发育有疑问，请咨询儿科医生。
      </p>
    </div>
  );
}
