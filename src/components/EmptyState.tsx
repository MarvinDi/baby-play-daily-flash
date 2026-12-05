import { Sparkles } from 'lucide-react';

type EmptyStateProps = {
  title: string;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
  testId?: string;
  actionTestId?: string;
};

export function EmptyState({ title, text, actionLabel, onAction, testId = 'empty-state', actionTestId = 'empty-action' }: EmptyStateProps) {
  return (
    <section data-testid={testId} className="mt-5 rounded-[28px] border border-dashed border-[#E0CDB8] bg-[rgba(255,253,249,0.75)] px-5 py-9 text-center">
      <span className="relative mx-auto flex h-16 w-16 items-center justify-center" aria-hidden="true">
        <span className="absolute inset-0 rounded-full bg-[#F8E3D6]/70" />
        <span className="absolute inset-2 rounded-full border border-dashed border-clay/25" />
        <Sparkles className="relative h-6 w-6 text-[#B94E2A]" />
      </span>
      <p className="mt-4 text-[15px] font-semibold text-[#2F2119]">{title}</p>
      <p className="mx-auto mt-2 max-w-[280px] text-[13px] leading-relaxed text-[#7A6452]">{text}</p>
      {actionLabel !== undefined && actionLabel !== '' && onAction !== undefined ? (
        <button
          type="button"
          data-testid={actionTestId}
          onClick={onAction}
          className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-[#2F2119] px-6 text-[13px] font-semibold text-[#FBF4E9] shadow-[0_8px_18px_-10px_rgba(47,33,25,0.45)] transition-all active:scale-[0.98]"
        >
          {actionLabel}
        </button>
      ) : null}
    </section>
  );
}
