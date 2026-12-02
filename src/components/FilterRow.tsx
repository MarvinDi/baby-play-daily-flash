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
      <p className="px-1 text-[11px] font-medium tracking-wide text-[#a5947f]">{label}</p>
      <div className="chip-row mt-1.5 flex gap-2 overflow-x-auto pb-1">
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
                'inline-flex h-9 shrink-0 items-center rounded-full px-3.5 text-[12px] font-medium transition-colors',
                active ? 'bg-[#3a2b22] text-white' : 'bg-white/80 text-[#6f5c4f] ring-1 ring-[#f0e4d6]',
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
