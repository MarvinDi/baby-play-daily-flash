type EmptyStateProps = {
  title: string;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
  testId?: string;
  actionTestId?: string;
};

export function EmptyState({
  title,
  text,
  actionLabel,
  onAction,
  testId = 'empty-state',
  actionTestId = 'empty-action',
}: EmptyStateProps) {
  return (
    <section
      data-testid={testId}
      className="mt-5 rounded-[24px] border border-dashed border-[#e6d6c6] bg-white/70 px-5 py-8 text-center"
    >
      <p className="text-[15px] font-semibold text-[#3a2b22]">{title}</p>
      <p className="mt-2 text-[13px] leading-relaxed text-[#8f7b6b]">{text}</p>
      {actionLabel !== undefined && actionLabel !== '' && onAction !== undefined ? (
        <button
          type="button"
          data-testid={actionTestId}
          onClick={onAction}
          className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-[#3a2b22] px-6 text-[13px] font-medium text-white"
        >
          {actionLabel}
        </button>
      ) : null}
    </section>
  );
}
