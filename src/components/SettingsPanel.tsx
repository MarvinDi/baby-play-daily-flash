import { useState } from 'react';
import { AlertCircle, CalendarDays, CheckCircle2, ChevronDown, RotateCcw } from 'lucide-react';
import { BirthdayPicker } from '@/components/BirthdayPicker';

type SettingsPanelProps = {
  value: string;
  max: string;
  message: string;
  isError: boolean;
  onChange: (value: string) => void;
  onSave: () => void;
  onReset: () => void;
};

export function SettingsPanel({ value, max, message, isError, onChange, onSave, onReset }: SettingsPanelProps) {
  const [pickerOpen, setPickerOpen] = useState(false);

  return (
    <details
      data-testid="settings-panel"
      className="group mt-5 scroll-mt-4 overflow-hidden rounded-[28px] border border-[#EDE0D0] bg-[rgba(255,253,249,0.85)] shadow-[0_16px_32px_-28px_rgba(74,46,24,0.45)]"
    >
      <summary data-testid="settings-toggle" className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
        <span className="inline-flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[16px] bg-[#DDEFE8] text-[#25695D]">
            <CalendarDays aria-hidden="true" className="h-4 w-4" />
          </span>
          <span>
            <span className="block text-[13px] font-semibold text-[#2F2119]">设置宝宝生日</span>
            <span className="mt-0.5 block text-[11px] text-[#7A6452]">用于计算月龄与今日内容</span>
          </span>
        </span>
        <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-[#7A6452] transition-transform duration-200 group-open:rotate-180" />
      </summary>

      <div className="border-t border-dashed border-[#EDE0D0] px-4 pb-4 pt-3">
        <span className="text-[11px] font-medium tracking-wide text-[#7A6452]">宝宝生日（用于计算月龄）</span>
        <button
          type="button"
          data-testid="birthday-input"
          onClick={() => {
            setPickerOpen(true);
          }}
          className="mt-2 flex h-12 w-full items-center justify-between rounded-[16px] border border-[#E0CDB8] bg-[#FFFDF9] px-3.5 text-[15px] font-medium text-[#2F2119] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] transition-colors active:bg-[#F8F1E6]"
        >
          <span className={value !== '' ? 'tracking-wide' : 'text-[#7A6452]'}>{value !== '' ? value : '请选择宝宝生日'}</span>
          <ChevronDown aria-hidden="true" className="h-4 w-4 text-[#7A6452]" />
        </button>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            data-testid="btn-save-birthday"
            onClick={onSave}
            className="inline-flex h-11 items-center justify-center rounded-[16px] bg-[#B94E2A] text-[13px] font-semibold text-white shadow-[0_8px_18px_-10px_rgba(47,33,25,0.45)] transition-all active:scale-[0.98]"
          >
            保存生日
          </button>
          <button
            type="button"
            data-testid="btn-reset-birthday"
            onClick={onReset}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-[16px] bg-[#F8F1E6] text-[13px] font-medium text-[#6A5546] ring-1 ring-[#EDE0D0] transition-all active:scale-[0.98]"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            恢复默认
          </button>
        </div>
        <p
          data-testid="settings-message"
          aria-live="polite"
          className={['mt-2.5 flex min-h-[18px] items-start gap-1.5 text-[12px] leading-relaxed', isError ? 'text-[#b84a35]' : 'text-[#25695D]'].join(' ')}
        >
          {message !== '' ? (
            <>
              {isError ? (
                <AlertCircle aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              ) : (
                <CheckCircle2 aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              )}
              <span>{message}</span>
            </>
          ) : null}
        </p>
      </div>

      {pickerOpen ? (
        <BirthdayPicker
          value={value}
          max={max}
          onCancel={() => {
            setPickerOpen(false);
          }}
          onConfirm={(next) => {
            onChange(next);
            setPickerOpen(false);
          }}
        />
      ) : null}
    </details>
  );
}
