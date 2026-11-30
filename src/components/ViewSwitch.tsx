import { motion } from 'framer-motion';

export type ViewName = 'today' | 'library';

type ViewSwitchProps = {
  view: ViewName;
  onChange: (view: ViewName) => void;
};

const ITEMS: Array<{ value: ViewName; label: string; testId: string }> = [
  { value: 'today', label: '今日', testId: 'nav-today' },
  { value: 'library', label: '游戏库', testId: 'nav-library' },
];

export function ViewSwitch({ view, onChange }: ViewSwitchProps) {
  return (
    <div
      role="tablist"
      aria-label="视图切换"
      className="mt-5 grid grid-cols-2 gap-1 rounded-full border border-[#f0e4d6] bg-white/70 p-1 backdrop-blur"
    >
      {ITEMS.map((item) => {
        const active = item.value === view;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            aria-current={active ? 'page' : undefined}
            data-testid={item.testId}
            onClick={() => {
              onChange(item.value);
            }}
            className="relative h-11 rounded-full text-[14px] font-medium transition-colors"
          >
            {active ? (
              <motion.span
                layoutId="view-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-full bg-[#3a2b22] shadow-[0_6px_16px_rgba(58,43,34,0.24)]"
              />
            ) : null}
            <span className={active ? 'relative text-white' : 'relative text-[#6f5c4f]'}>
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
