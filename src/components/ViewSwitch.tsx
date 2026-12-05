import { motion } from 'framer-motion';
import { CalendarCheck2, LayoutGrid } from 'lucide-react';

export type ViewName = 'today' | 'library';

type ViewSwitchProps = {
  view: ViewName;
  onChange: (view: ViewName) => void;
};

const ITEMS = [
  { value: 'today', label: '今日', testId: 'nav-today', Icon: CalendarCheck2 },
  { value: 'library', label: '游戏库', testId: 'nav-library', Icon: LayoutGrid },
] as const;

export function ViewSwitch({ view, onChange }: ViewSwitchProps) {
  return (
    <div
      role="tablist"
      aria-label="视图切换"
      className="mt-5 grid grid-cols-2 gap-1 rounded-full border border-[#EDE0D0] bg-[rgba(255,253,249,0.7)] p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur"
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
            className="relative h-11 rounded-full text-[13.5px] font-semibold transition-colors"
          >
            {active ? (
              <motion.span
                layoutId="view-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-full bg-[#2F2119] shadow-[0_8px_18px_-10px_rgba(47,33,25,0.45)]"
              />
            ) : null}
            <span className={['relative inline-flex items-center gap-1.5', active ? 'text-[#FBF4E9]' : 'text-[#6A5546]'].join(' ')}>
              <item.Icon aria-hidden="true" className="h-3.5 w-3.5" />
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
