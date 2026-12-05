type FilterOption = { value: string; label: string };

type FilterMode = 'single' | 'multi';

type FilterRowProps = {
  label: string;
  group: string;
  options: FilterOption[];
  values: string[];
  mode: FilterMode;
  onSelect: (value: string) => void;
};

function isActive(option: FilterOption, values: string[], mode: FilterMode): boolean {
  // 「全部」在空集合时高亮；单选维度只可能有一个值
  if (option.value === 'all') {
    return values.length === 0;
  }
  if (mode === 'single') {
    return values[0] === option.value;
  }
  return values.indexOf(option.value) !== -1;
}

export function FilterRow({ label, group, options, values, mode, onSelect }: FilterRowProps) {
  return (
    <div className="mt-3">
      <p className="px-1 text-[10.5px] font-semibold tracking-[0.16em] text-[#7A6452]">{label}</p>
      <div className="chip-row mt-2 flex gap-2 overflow-x-auto pb-1 pr-5">
        {options.map((option) => {
          const active = isActive(option, values, mode);
          return (
            <button
              key={option.value}
              type="button"
              data-testid={`filter-${group}-${option.value}`}
              aria-pressed={active}
              onClick={() => {
                onSelect(option.value);
              }}
              className={[
                'inline-flex h-10 shrink-0 items-center rounded-full px-3.5 text-[12px] font-medium transition-all active:scale-[0.97]',
                active
                  ? 'bg-[#F5D8C4] text-[#8F3A1B] ring-1 ring-[#B05A3B] shadow-[0_4px_12px_-10px_rgba(143,58,27,0.5)]'
                  : 'bg-[#FFFDF9] text-[#6A5546] ring-1 ring-[#EDE0D0]',
              ].join(' ')}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
