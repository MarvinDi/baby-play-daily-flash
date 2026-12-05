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
        <h2 id="week-title" className="text-[13px] font-semibold text-[#2F2119]">
          本周打卡
        </h2>
        <span className="text-[11px] text-[#7A6452]">点亮的格子代表当天已打卡</span>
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
                isFilled ? 'border-[rgba(185,78,42,0.3)] bg-[#F8E3D6]' : 'border-[#EDE0D0] bg-[rgba(255,253,249,0.7)]',
                day.isToday ? 'ring-2 ring-[rgba(185,78,42,0.4)]' : '',
              ].join(' ')}
            >
              <span aria-hidden="true" className="text-[10px] font-medium text-[#7A6452]">
                {day.label}
              </span>
              <span
                aria-hidden="true"
                className={['font-display text-[15px] font-semibold leading-none', isFilled ? 'text-[#8F3A1B]' : 'text-[#6A5546]'].join(' ')}
              >
                {day.date.getDate()}
              </span>
              <span aria-hidden="true" className={['h-1.5 w-1.5 rounded-full', isFilled ? 'bg-[#B94E2A]' : 'bg-[#E0CDB8]'].join(' ')} />
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
