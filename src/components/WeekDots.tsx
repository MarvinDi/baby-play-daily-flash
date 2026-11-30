import { formatMonthDay, type WeekDay } from '@/domain/date';

type WeekDotsProps = {
  days: WeekDay[];
  filled: Record<string, boolean>;
};

export function WeekDots({ days, filled }: WeekDotsProps) {
  return (
    <section aria-labelledby="week-title" className="mt-6">
      <div className="flex items-center justify-between px-1">
        <h2 id="week-title" className="text-[13px] font-semibold text-[#3a2b22]">
          本周打卡
        </h2>
        <span className="text-[11px] text-[#a5947f]">点亮的格子代表当天已打卡</span>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1.5">
        {days.map((day) => {
          const isFilled = Boolean(filled[day.key]);
          return (
            <div
              key={day.key}
              aria-label={`${formatMonthDay(day.date)} 周${day.label}${isFilled ? '，已打卡' : '，未打卡'}`}
              className={[
                'flex flex-col items-center gap-1.5 rounded-2xl border px-1 py-2.5',
                isFilled
                  ? 'border-[#f3c9b2] bg-[#fde9dd]'
                  : 'border-[#f0e4d6] bg-white/70',
                day.isToday ? 'ring-2 ring-[#e3764a]/45' : '',
              ].join(' ')}
            >
              <span
                aria-hidden="true"
                className={[
                  'h-2.5 w-2.5 rounded-full',
                  isFilled ? 'bg-[#e3764a]' : 'bg-[#e2d3c3]',
                ].join(' ')}
              />
              <span
                aria-hidden="true"
                className={[
                  'text-[11px] font-medium',
                  day.isToday ? 'text-[#c95f36]' : 'text-[#9a887a]',
                ].join(' ')}
              >
                {day.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
