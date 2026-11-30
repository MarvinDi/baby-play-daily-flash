type FilterOption = { value: string; label: string };

type FilterRowProps = {
  label: string;
  group: string;
  options: FilterOption[];
  value: string;
  onSelect: (value: string) => void;
};

export function FilterRow({ label, group, options, value, onSelect }: FilterRowProps) {
  return (
    <div className="mt-3">
      <p className="px-1 text-[11px] font-medium tracking-wide text-[#a5947f]">{label}</p>
      <div className="chip-row mt-1.5 flex gap-2 overflow-x-auto pb-1">
        {options.map((option) => {
          const active = option.value === value;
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
                active
                  ? 'bg-[#3a2b22] text-white'
                  : 'bg-white/80 text-[#6f5c4f] ring-1 ring-[#f0e4d6]',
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
