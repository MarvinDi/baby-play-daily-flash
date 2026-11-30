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
    <div className="sticky bottom-3 z-20 mt-5 grid grid-cols-2 gap-3 rounded-[24px] border border-[#f0e4d6] bg-white/85 p-2 shadow-[0_12px_30px_-18px_rgba(122,84,50,0.55)] backdrop-blur">
      <button
        type="button"
        data-testid="btn-swap"
        onClick={onSwap}
        disabled={!canSwap}
        className="inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-[#f6efe6] text-[14px] font-medium text-[#5d4a3b] transition-opacity disabled:opacity-45"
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
          'inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl text-[14px] font-semibold transition-colors disabled:opacity-45',
          checked ? 'bg-[#3f9c8d] text-white' : 'bg-[#e3764a] text-white',
        ].join(' ')}
      >
        <Check aria-hidden="true" className="h-4 w-4" />
        {checked ? '已完成' : '完成打卡'}
      </button>
    </div>
  );
}
