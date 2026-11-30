type AppHeaderProps = {
  ageText: string;
  dateText: string;
  hint: string;
};

export function AppHeader({ ageText, dateText, hint }: AppHeaderProps) {
  return (
    <header className="px-1 pt-1">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[12px] font-medium tracking-[0.18em] text-[#b09a88]">BABY PLAY DAILY</p>
        <span className="rounded-full bg-white/70 px-2.5 py-1 text-[11px] text-[#8f7b6b] ring-1 ring-[#f0e4d6]">
          每日一个 · 权威来源
        </span>
      </div>
      <h1 className="mt-3 text-[24px] font-semibold leading-tight tracking-tight text-[#3a2b22]">
        {ageText}
      </h1>
      <p className="mt-1.5 text-[13px] text-[#6f5c4f]">{dateText}</p>
      {hint !== '' ? (
        <p className="mt-3 rounded-2xl bg-[#fff5e6] px-3.5 py-2.5 text-[12px] leading-relaxed text-[#8a5a1d]">
          {hint}
        </p>
      ) : null}
    </header>
  );
}
