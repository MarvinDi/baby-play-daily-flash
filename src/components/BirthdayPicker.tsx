import { useEffect, useMemo, useRef, useState } from 'react';
import { pad2 } from '@/domain/date';
import {
  PICKER_YEARS_BACK,
  clampDateParts,
  dateKeyOfParts,
  dayOptions,
  monthOptions,
  partsFromValue,
  pickerMaxDate,
  type DateParts,
} from '@/domain/birthdayPicker';

type BirthdayPickerProps = {
  value: string;
  max: string;
  onCancel: () => void;
  onConfirm: (value: string) => void;
};

export function BirthdayPicker({ value, max, onCancel, onConfirm }: BirthdayPickerProps) {
  const maxDate = useMemo(() => pickerMaxDate(max), [max]);
  const [draft, setDraft] = useState<DateParts>(() => partsFromValue(value, maxDate));
  const columnsRef = useRef<Array<HTMLDivElement | null>>([]);

  const minYear = Math.min(maxDate.getFullYear() - PICKER_YEARS_BACK, draft.year);
  const years = useMemo(() => {
    const list: number[] = [];
    for (let year = minYear; year <= maxDate.getFullYear(); year += 1) {
      list.push(year);
    }
    return list;
  }, [minYear, maxDate]);

  const months = useMemo(() => monthOptions(draft.year, maxDate), [draft.year, maxDate]);
  const days = useMemo(() => dayOptions(draft.year, draft.month, maxDate), [draft.year, draft.month, maxDate]);

  // 打开或选定值变化时，把三个列表的选中项滚动到中间
  useEffect(() => {
    columnsRef.current.forEach((node) => {
      if (node === null) {
        return;
      }
      const active = node.querySelector('[data-selected="true"]');
      if (active instanceof HTMLElement) {
        node.scrollTop = Math.max(0, active.offsetTop - node.clientHeight / 2 + active.clientHeight / 2);
      }
    });
  }, [draft.year, draft.month, draft.day]);

  const update = (next: Partial<DateParts>) => {
    setDraft((current) => clampDateParts({ ...current, ...next }, maxDate, minYear));
  };

  const optionClass = (selected: boolean) =>
    [
      'flex h-10 w-full shrink-0 items-center justify-center rounded-xl text-[14px] font-medium transition-colors',
      selected ? 'bg-[#3a2b22] text-white' : 'text-[#6f5c4f]',
    ].join(' ');

  return (
    <div data-testid="birthday-picker" className="fixed inset-0 z-50 flex flex-col justify-end">
      <button type="button" aria-label="关闭日期选择" data-testid="birthday-picker-backdrop" onClick={onCancel} className="absolute inset-0 bg-[#3a2b22]/35" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="选择宝宝生日"
        className="birthday-sheet-panel relative rounded-t-[28px] bg-white px-4 pt-3 shadow-[0_-12px_40px_-24px_rgba(58,43,34,0.6)]"
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            data-testid="birthday-picker-cancel"
            onClick={onCancel}
            className="inline-flex h-10 items-center px-1 text-[14px] font-medium text-[#8f7b6b]"
          >
            取消
          </button>
          <p className="text-[14px] font-semibold text-[#3a2b22]">选择宝宝生日</p>
          <button
            type="button"
            data-testid="birthday-picker-confirm"
            onClick={() => {
              onConfirm(dateKeyOfParts(draft));
            }}
            className="inline-flex h-10 items-center px-1 text-[14px] font-semibold text-[#e3764a]"
          >
            确定
          </button>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-2">
          <div
            ref={(node) => {
              columnsRef.current[0] = node;
            }}
            className="birthday-column relative h-[200px] overflow-y-auto"
          >
            <div className="space-y-1 py-1">
              {years.map((year) => {
                const selected = year === draft.year;
                return (
                  <button
                    key={year}
                    type="button"
                    data-testid={`birthday-year-${String(year)}`}
                    data-selected={selected ? 'true' : 'false'}
                    onClick={() => {
                      update({ year });
                    }}
                    className={optionClass(selected)}
                  >
                    {String(year)} 年
                  </button>
                );
              })}
            </div>
          </div>
          <div
            ref={(node) => {
              columnsRef.current[1] = node;
            }}
            className="birthday-column relative h-[200px] overflow-y-auto"
          >
            <div className="space-y-1 py-1">
              {months.map((month) => {
                const selected = month === draft.month;
                return (
                  <button
                    key={month}
                    type="button"
                    data-testid={`birthday-month-${pad2(month)}`}
                    data-selected={selected ? 'true' : 'false'}
                    onClick={() => {
                      update({ month });
                    }}
                    className={optionClass(selected)}
                  >
                    {String(month)} 月
                  </button>
                );
              })}
            </div>
          </div>
          <div
            ref={(node) => {
              columnsRef.current[2] = node;
            }}
            className="birthday-column relative h-[200px] overflow-y-auto"
          >
            <div className="space-y-1 py-1">
              {days.map((day) => {
                const selected = day === draft.day;
                return (
                  <button
                    key={day}
                    type="button"
                    data-testid={`birthday-day-${pad2(day)}`}
                    data-selected={selected ? 'true' : 'false'}
                    onClick={() => {
                      update({ day });
                    }}
                    className={optionClass(selected)}
                  >
                    {String(day)} 日
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className="mt-2 text-center text-[11px] text-[#b09a88]">只能选择今天及之前的日期</p>
      </div>
    </div>
  );
}
