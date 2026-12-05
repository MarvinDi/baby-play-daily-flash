import { Check, RefreshCw } from 'lucide-react';

type ActionBarProps = {
  canSwap: boolean;
  canCheckin: boolean;
  checked: boolean;
  onSwap: () => void;
  onCheckin: () => void;
};

export function ActionBar({ canSwap, canCheckin, checked, onSwap, onCheckin }: ActionBarProps) {
  return (
    <div className="action-dock z-20 mt-5">
      <div className="grid grid-cols-2 gap-2.5 rounded-[24px] border border-line bg-surface/90 p-2 shadow-dock backdrop-blur-md">
        <button
          type="button"
          data-testid="btn-swap"
          onClick={onSwap}
          disabled={!canSwap}
          className="inline-flex h-12 items-center justify-center gap-1.5 rounded-control bg-surface-muted text-[14px] font-semibold text-ink-soft ring-1 ring-line transition-all active:scale-[0.98] disabled:opacity-45"
        >
          <RefreshCw aria-hidden="true" className="h-4 w-4" />
          换一个
        </button>
        <button
          type="button"
          data-testid="btn-checkin"
          onClick={onCheckin}
          disabled={!canCheckin}
          aria-pressed={checked}
          className={[
            'inline-flex h-12 items-center justify-center gap-1.5 rounded-control text-[14px] font-semibold text-white shadow-pill transition-all active:scale-[0.98] disabled:opacity-45',
            checked ? 'bg-sage' : 'bg-clay',
          ].join(' ')}
        >
          <Check aria-hidden="true" className="h-4 w-4" />
          {checked ? '已完成' : '完成打卡'}
        </button>
      </div>
    </div>
  );
}
