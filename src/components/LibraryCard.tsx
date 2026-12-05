import { ChevronDown, Clock3 } from 'lucide-react';
import type { Game } from '@/domain/game';
import { textOr } from '@/domain/game';
import { normalizeCategory } from '@/domain/library';

type LibraryCardProps = {
  game: Game;
};

export function LibraryCard({ game }: LibraryCardProps) {
  const steps = Array.isArray(game.steps) ? game.steps.filter((step) => step.trim().length > 0) : [];
  const duration = game.durationMin > 0 ? `约 ${String(game.durationMin)} 分钟` : '时长未标注';

  return (
    <article
      data-testid={`lib-card-${game.id}`}
      className="rounded-panel border border-line bg-surface px-4 py-4 shadow-[0_14px_28px_-26px_rgba(74,46,24,0.5)] transition-colors"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[16.5px] font-semibold leading-snug text-ink">{textOr(game.title, '未命名游戏')}</h3>
        <span className="shrink-0 rounded-full bg-sage-soft px-2.5 py-1 text-[11px] font-semibold text-sage">{normalizeCategory(game.category)}</span>
      </div>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12px] text-ink-muted">
        <span>{textOr(game.ability, '综合互动')}</span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1">
          <Clock3 aria-hidden="true" className="h-3 w-3" />
          {duration}
        </span>
      </p>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">{textOr(game.materials, '无需特别道具')}</p>

      <details data-testid={`lib-details-${game.id}`} className="group mt-3 rounded-control bg-surface-muted px-3 py-1">
        <summary
          data-testid={`lib-toggle-${game.id}`}
          className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-2 text-[12px] font-medium text-ink-muted"
        >
          玩法 / 安全 / 月龄依据
          <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
        </summary>
        <div className="border-t border-dashed border-line pb-3 pt-2.5">
          <ol className="space-y-2">
            {steps.map((step, index) => (
              <li key={`${game.id}-step-${String(index)}`} className="flex gap-2.5 text-[13px] leading-relaxed text-ink-soft">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-clay-soft font-display text-[10.5px] font-bold text-clay-deep">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <p className="mt-2.5 text-[12px] leading-relaxed text-amber">安全提示：{textOr(game.safety, '请全程由成人看护。')}</p>
          <p className="mt-1.5 text-[12px] leading-relaxed text-ink-muted">月龄依据：{textOr(game.why, '暂未标注月龄依据。')}</p>
        </div>
      </details>

      <p className="mt-2.5 text-[11px] leading-relaxed text-ink-muted">来源：{textOr(game.source, '来源待补充')}</p>
    </article>
  );
}
