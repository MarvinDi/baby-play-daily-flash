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
      className="rounded-3xl border border-[#f2e7da] bg-white px-4 py-4 shadow-[0_10px_24px_-20px_rgba(122,84,50,0.5)]"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[16px] font-semibold leading-snug text-[#3a2b22]">
          {textOr(game.title, '未命名游戏')}
        </h3>
        <span className="shrink-0 rounded-full bg-[#e3f3f0] px-2.5 py-1 text-[11px] font-medium text-[#2f7f73]">
          {normalizeCategory(game.category)}
        </span>
      </div>
      <p className="mt-1.5 text-[12px] text-[#9a887a]">
        {textOr(game.ability, '综合互动')} · {duration}
      </p>
      <p className="mt-2 text-[13px] leading-relaxed text-[#6f5c4f]">
        {textOr(game.materials, '无需特别道具')}
      </p>

      <details
        data-testid={`lib-details-${game.id}`}
        className="group mt-3 rounded-2xl bg-[#faf6f0] px-3 py-1"
      >
        <summary
          data-testid={`lib-toggle-${game.id}`}
          className="flex min-h-[44px] cursor-pointer list-none items-center justify-between text-[12px] font-medium text-[#8f7b6b]"
        >
          玩法 / 安全 / 月龄依据
          <span aria-hidden="true" className="transition-transform group-open:rotate-180">
            ▾
          </span>
        </summary>
        <div className="pb-3">
          <ol className="space-y-2">
            {steps.map((step, index) => (
              <li key={`${game.id}-step-${String(index)}`} className="flex gap-2 text-[13px] leading-relaxed text-[#4a382c]">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#fde9dd] text-[11px] font-semibold text-[#c95f36]">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <p className="mt-2.5 text-[12px] leading-relaxed text-[#8a5a1d]">
            安全提示：{textOr(game.safety, '请全程由成人看护。')}
          </p>
          <p className="mt-1.5 text-[12px] leading-relaxed text-[#6b6857]">
            月龄依据：{textOr(game.why, '暂未标注月龄依据。')}
          </p>
        </div>
      </details>

      <p className="mt-2.5 text-[11px] leading-relaxed text-[#a5947f]">
        来源：{textOr(game.source, '来源待补充')}
      </p>
    </article>
  );
}
