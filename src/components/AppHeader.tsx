import { CalendarDays, Info, ShieldCheck } from 'lucide-react';

type AppHeaderProps = {
  ageText: string;
  dateText: string;
  hint: string;
};

function SunMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="h-5 w-5 text-clay">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
    </svg>
  );
}

export function AppHeader({ ageText, dateText, hint }: AppHeaderProps) {
  const [ageMain, monthTag] = ageText.split(' · ');
  const [dateMain, weekDay] = dateText.split(' ');

  return (
    <header className="relative pt-1">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="inline-flex items-center gap-2">
          <SunMark />
          <p className="whitespace-nowrap font-display text-[11px] font-semibold uppercase tracking-[0.26em] text-ink-muted">Baby Play Daily</p>
        </div>
        <span className="ml-auto inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-surface/85 px-2.5 py-1 text-[10.5px] font-medium text-ink-muted">
          <ShieldCheck aria-hidden="true" className="h-3 w-3 text-sage" />
          每日一个 · 权威来源
        </span>
      </div>

      <div className="mt-4 flex items-end gap-2.5">
        <h1 className="text-[clamp(26px,7.4vw,33px)] font-semibold leading-[1.12] tracking-[-0.02em] text-ink">{ageMain}</h1>
        {monthTag !== undefined && monthTag !== '' ? (
          <span className="mb-1 shrink-0 rounded-full bg-clay-soft px-2.5 py-1 text-[11px] font-semibold text-clay-deep">{monthTag}</span>
        ) : null}
      </div>

      <p className="mt-2 flex items-center gap-1.5 text-[13px] text-ink-soft">
        <CalendarDays aria-hidden="true" className="h-3.5 w-3.5 text-clay" />
        <span>{dateMain}</span>
        {weekDay !== undefined && weekDay !== '' ? <span className="text-ink-muted">· {weekDay}</span> : null}
      </p>

      {hint !== '' ? (
        <p className="mt-3 flex gap-2 rounded-2xl border border-amber/15 bg-amber-soft px-3.5 py-2.5 text-[12px] leading-relaxed text-amber">
          <Info aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{hint}</span>
        </p>
      ) : null}
    </header>
  );
}
