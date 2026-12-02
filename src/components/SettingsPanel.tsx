import { useState } from 'react';
import { CalendarDays, ChevronDown, RotateCcw } from 'lucide-react';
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
    <details data-testid="settings-panel" className="group mt-5 rounded-3xl border border-[#f0e4d6] bg-white/80 px-4 py-1">
      <summary
        data-testid="settings-toggle"
        className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-2 py-3 text-[13px] font-medium text-[#3a2b22]"
      >
        <span className="inline-flex items-center gap-2">
          <CalendarDays aria-hidden="true" className="h-4 w-4 text-[#b9a390]" />
          设置宝宝生日
        </span>
        <span aria-hidden="true" className="text-[#b9a390] transition-transform duration-200 group-open:rotate-180">
          ▾
        </span>
      </summary>
      <div className="pb-4">
        <span className="text-[12px] text-[#8f7b6b]">宝宝生日（用于计算月龄）</span>
        <button
          type="button"
          data-testid="birthday-input"
          onClick={() => {
            setPickerOpen(true);
          }}
          className="mt-2 flex h-12 w-full items-center justify-between rounded-2xl border border-[#e6d6c6] bg-white px-3 text-[15px] text-[#3a2b22]"
        >
          <span className={value !== '' ? '' : 'text-[#b9a390]'}>{value !== '' ? value : '请选择宝宝生日'}</span>
          <ChevronDown aria-hidden="true" className="h-4 w-4 text-[#b9a390]" />
        </button>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <button
            type="button"
            data-testid="btn-save-birthday"
            onClick={onSave}
            className="inline-flex h-11 items-center justify-center rounded-2xl bg-[#e3764a] text-[13px] font-semibold text-white"
          >
            保存生日
          </button>
          <button
            type="button"
            data-testid="btn-reset-birthday"
            onClick={onReset}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-[#f6efe6] text-[13px] font-medium text-[#5d4a3b]"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            恢复默认
          </button>
        </div>
        <p
          data-testid="settings-message"
          aria-live="polite"
          className={['mt-2.5 min-h-[18px] text-[12px] leading-relaxed', isError ? 'text-[#b84a35]' : 'text-[#6f9c8f]'].join(' ')}
        >
          {message}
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
