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
      className="group mt-5 scroll-mt-4 overflow-hidden rounded-card border border-line bg-surface/85 shadow-[0_16px_32px_-28px_rgba(74,46,24,0.45)]"
    >
      <summary data-testid="settings-toggle" className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
        <span className="inline-flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-sage-soft text-sage">
            <CalendarDays aria-hidden="true" className="h-4 w-4" />
          </span>
          <span>
            <span className="block text-[13px] font-semibold text-ink">设置宝宝生日</span>
            <span className="mt-0.5 block text-[11px] text-ink-muted">用于计算月龄与今日内容</span>
          </span>
        </span>
        <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200 group-open:rotate-180" />
      </summary>

      <div className="border-t border-dashed border-line px-4 pb-4 pt-3">
        <span className="text-[11px] font-medium tracking-wide text-ink-muted">宝宝生日（用于计算月龄）</span>
        <button
          type="button"
          data-testid="birthday-input"
          onClick={() => {
            setPickerOpen(true);
          }}
          className="mt-2 flex h-12 w-full items-center justify-between rounded-control border border-line-strong bg-surface px-3.5 text-[15px] font-medium text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] transition-colors active:bg-surface-muted"
        >
          <span className={value !== '' ? 'tracking-wide' : 'text-ink-muted'}>{value !== '' ? value : '请选择宝宝生日'}</span>
          <ChevronDown aria-hidden="true" className="h-4 w-4 text-ink-muted" />
        </button>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            data-testid="btn-save-birthday"
            onClick={onSave}
            className="inline-flex h-11 items-center justify-center rounded-control bg-clay text-[13px] font-semibold text-white shadow-pill transition-all active:scale-[0.98]"
          >
            保存生日
          </button>
          <button
            type="button"
            data-testid="btn-reset-birthday"
            onClick={onReset}
            className="inline-flex h-11 items-center justify-center gap-1.5 rounded-control bg-surface-muted text-[13px] font-medium text-ink-soft ring-1 ring-line transition-all active:scale-[0.98]"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            恢复默认
          </button>
        </div>
        <p
          data-testid="settings-message"
          aria-live="polite"
          className={['mt-2.5 flex min-h-[18px] items-start gap-1.5 text-[12px] leading-relaxed', isError ? 'text-[#b84a35]' : 'text-sage'].join(' ')}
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
