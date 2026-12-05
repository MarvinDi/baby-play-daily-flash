import { motion } from 'framer-motion';
import { formatMonthDay, type WeekDay } from '@/domain/date';

type WeekDotsProps = {
  days: WeekDay[];
  filled: Record<string, boolean>;
};

export function WeekDots({ days, filled }: WeekDotsProps) {
  return (
    <section aria-labelledby="week-title" className="mt-6">
      <div className="flex items-end justify-between gap-3 px-1">
        <h2 id="week-title" className="text-[13px] font-semibold text-ink">
          本周打卡
        </h2>
        <span className="text-[11px] text-ink-muted">点亮的格子代表当天已打卡</span>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1 sm:gap-1.5">
        {days.map((day, index) => {
          const isFilled = Boolean(filled[day.key]);
          return (
            <motion.div
              key={day.key}
              initial={{ y: 6 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.26, delay: index * 0.03, ease: 'easeOut' }}
              aria-label={`${formatMonthDay(day.date)} 周${day.label}${isFilled ? '，已打卡' : '，未打卡'}`}
              className={[
                'flex flex-col items-center gap-1 rounded-2xl border px-0.5 py-2 transition-colors',
                isFilled ? 'border-clay/30 bg-clay-soft' : 'border-line bg-surface/70',
                day.isToday ? 'ring-2 ring-clay/40' : '',
              ].join(' ')}
            >
              <span aria-hidden="true" className="text-[10px] font-medium text-ink-muted">
                {day.label}
              </span>
              <span
                aria-hidden="true"
                className={['font-display text-[15px] font-semibold leading-none', isFilled ? 'text-clay-deep' : 'text-ink-soft'].join(' ')}
              >
                {day.date.getDate()}
              </span>
              <span aria-hidden="true" className={['h-1.5 w-1.5 rounded-full', isFilled ? 'bg-clay' : 'bg-line-strong'].join(' ')} />
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
