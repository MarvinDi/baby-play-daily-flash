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
      <div className="grid grid-cols-2 gap-2.5 rounded-[24px] border border-[#EDE0D0] bg-[rgba(255,253,249,0.9)] p-2 shadow-[0_18px_36px_-20px_rgba(74,46,24,0.45)] backdrop-blur-md">
        <button
          type="button"
          data-testid="btn-swap"
          onClick={onSwap}
          disabled={!canSwap}
          className="inline-flex h-12 items-center justify-center gap-1.5 rounded-[16px] bg-[#F8F1E6] text-[14px] font-semibold text-[#6A5546] ring-1 ring-[#EDE0D0] transition-all active:scale-[0.98] disabled:opacity-45"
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
            'inline-flex h-12 items-center justify-center gap-1.5 rounded-[16px] text-[14px] font-semibold text-white shadow-[0_8px_18px_-10px_rgba(47,33,25,0.45)] transition-all active:scale-[0.98] disabled:opacity-45',
            checked ? 'bg-[#25695D]' : 'bg-[#B94E2A]',
          ].join(' ')}
        >
          <Check aria-hidden="true" className="h-4 w-4" />
          {checked ? '已完成' : '完成打卡'}
        </button>
      </div>
    </div>
  );
}
