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
    <section data-testid={testId} className="mt-5 rounded-card border border-dashed border-line-strong bg-surface/75 px-5 py-9 text-center">
      <span className="relative mx-auto flex h-16 w-16 items-center justify-center" aria-hidden="true">
        <span className="absolute inset-0 rounded-full bg-clay-soft/70" />
        <span className="absolute inset-2 rounded-full border border-dashed border-clay/25" />
        <Sparkles className="relative h-6 w-6 text-clay" />
      </span>
      <p className="mt-4 text-[15px] font-semibold text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-[280px] text-[13px] leading-relaxed text-ink-muted">{text}</p>
      {actionLabel !== undefined && actionLabel !== '' && onAction !== undefined ? (
        <button
          type="button"
          data-testid={actionTestId}
          onClick={onAction}
          className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-ink px-6 text-[13px] font-semibold text-paper shadow-pill transition-all active:scale-[0.98]"
        >
          {actionLabel}
        </button>
      ) : null}
    </section>
  );
}
