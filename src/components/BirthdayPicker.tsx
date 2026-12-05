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
        const top = Math.max(0, active.offsetTop - node.clientHeight / 2 + active.clientHeight / 2);
        // 打开面板时直接居中，避免从列表顶部平滑滚动造成误判
        node.style.scrollBehavior = 'auto';
        node.scrollTop = top;
        node.style.scrollBehavior = '';
      }
    });
  }, [draft.year, draft.month, draft.day]);

  const update = (next: Partial<DateParts>) => {
    setDraft((current) => clampDateParts({ ...current, ...next }, maxDate, minYear));
  };

  const optionClass = (selected: boolean) =>
    [
      'relative z-10 flex h-10 w-full shrink-0 snap-center items-center justify-center rounded-xl text-[14px] font-medium transition-colors',
      selected ? 'bg-[#F5D8C4] text-[#8F3A1B] ring-1 ring-[#B05A3B] shadow-[0_4px_12px_-10px_rgba(143,58,27,0.5)]' : 'text-[#6A5546]',
    ].join(' ');

  return (
    <div data-testid="birthday-picker" className="fixed inset-0 z-50 flex flex-col justify-end">
      <button
        type="button"
        aria-label="关闭日期选择"
        data-testid="birthday-picker-backdrop"
        onClick={onCancel}
        className="absolute inset-0 bg-[rgba(47,33,25,0.35)] backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="选择宝宝生日"
        className="birthday-sheet-panel relative rounded-t-[30px] border-t border-[#EDE0D0] bg-[#FFFDF9] px-4 pt-2 shadow-[0_-18px_44px_-28px_rgba(47,33,25,0.6)]"
      >
        <div aria-hidden="true" className="mx-auto mb-1.5 h-1 w-10 rounded-full bg-[#E0CDB8]" />

        <div className="flex items-center justify-between">
          <button
            type="button"
            data-testid="birthday-picker-cancel"
            onClick={onCancel}
            className="inline-flex h-11 items-center px-1 text-[14px] font-medium text-[#7A6452]"
          >
            取消
          </button>
          <p className="text-[14px] font-semibold text-[#2F2119]">选择宝宝生日</p>
          <button
            type="button"
            data-testid="birthday-picker-confirm"
            onClick={() => {
              onConfirm(dateKeyOfParts(draft));
            }}
            className="inline-flex h-11 items-center px-1 text-[14px] font-semibold text-[#B94E2A]"
          >
            确定
          </button>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-2">
          {[
            { key: 'year', list: years, render: (year: number) => `${String(year)} 年`, testId: (year: number) => `birthday-year-${String(year)}` },
            {
              key: 'month',
              list: months,
              render: (month: number) => `${String(month)} 月`,
              testId: (month: number) => `birthday-month-${pad2(month)}`,
            },
            { key: 'day', list: days, render: (day: number) => `${String(day)} 日`, testId: (day: number) => `birthday-day-${pad2(day)}` },
          ].map((column, columnIndex) => {
            const selectedValue = columnIndex === 0 ? draft.year : columnIndex === 1 ? draft.month : draft.day;
            return (
              <div key={column.key} className="relative">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-2 top-1/2 z-0 h-10 -translate-y-1/2 rounded-xl bg-[#F8F1E6] ring-1 ring-[#EDE0D0]"
                />
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-20 h-7 bg-gradient-to-b from-[#FFFDF9] to-transparent" />
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-7 bg-gradient-to-t from-[#FFFDF9] to-transparent" />
                <div
                  ref={(node) => {
                    columnsRef.current[columnIndex] = node;
                  }}
                  className="birthday-column relative z-[1] snap-y snap-proximity overflow-y-auto"
                >
                  <div className="birthday-column-inner space-y-1">
                    {column.list.map((item) => {
                      const selected = item === selectedValue;
                      return (
                        <button
                          key={item}
                          type="button"
                          data-testid={column.testId(item)}
                          data-selected={selected ? 'true' : 'false'}
                          onClick={() => {
                            if (column.key === 'year') {
                              update({ year: item });
                            } else if (column.key === 'month') {
                              update({ month: item });
                            } else {
                              update({ day: item });
                            }
                          }}
                          className={optionClass(selected)}
                        >
                          {column.render(item)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-2 text-center text-[11px] text-[#7A6452]">只能选择今天及之前的日期</p>
      </div>
    </div>
  );
}
