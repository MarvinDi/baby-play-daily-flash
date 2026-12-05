import { motion } from 'framer-motion';
import { BookOpen, Clock3, Hand, Package, ShieldAlert, Sprout } from 'lucide-react';
import type { Game } from '@/domain/game';
import { textOr } from '@/domain/game';

type GameCardProps = {
  game: Game;
  marked: boolean;
  onToggleTooHard: () => void;
};

export function GameCard({ game, marked, onToggleTooHard }: GameCardProps) {
  const duration = typeof game.durationMin === 'number' && game.durationMin > 0 ? `约 ${String(game.durationMin)} 分钟` : '时长未标注';
  const steps = Array.isArray(game.steps) ? game.steps.filter((step) => step.trim().length > 0) : [];

  return (
    <motion.section
      key={game.id}
      initial={{ y: 14, scale: 0.99 }}
      animate={{ y: 0, scale: 1 }}
      transition={{ duration: 0.32, ease: 'easeOut' }}
      aria-labelledby="game-title"
      data-testid="game-card"
      className="relative mt-5 overflow-hidden rounded-card bg-surface px-5 pb-5 pt-6 shadow-card ring-1 ring-line"
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-clay via-[#e6a077] to-sage" />
      <svg
        aria-hidden="true"
        viewBox="0 0 200 200"
        fill="none"
        stroke="currentColor"
        className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 text-clay/15"
      >
        <circle cx="100" cy="100" r="78" strokeWidth="1" strokeDasharray="4 8" />
        <circle cx="100" cy="100" r="52" strokeWidth="1" />
        <circle cx="100" cy="100" r="26" strokeWidth="1" />
      </svg>

      <p className="relative inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-clay">
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-clay" />
        今日主推
      </p>
      <h2 id="game-title" data-testid="game-title" className="relative mt-2 text-[23px] font-semibold leading-snug tracking-[-0.01em] text-ink">
        {textOr(game.title, '今日游戏')}
      </h2>

      <div className="relative mt-3 flex flex-wrap gap-2">
        <span className="inline-flex items-center rounded-full bg-sage-soft px-3 py-1.5 text-[12px] font-semibold text-sage">
          {textOr(game.ability, '综合互动')}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-3 py-1.5 text-[12px] text-ink-soft ring-1 ring-line">
          <Clock3 aria-hidden="true" className="h-3.5 w-3.5 text-ink-muted" />
          {duration}
        </span>
        {marked ? (
          <span data-testid="too-hard-chip" className="inline-flex items-center rounded-full bg-amber-soft px-3 py-1.5 text-[12px] font-semibold text-amber">
            今天还做不到
          </span>
        ) : null}
      </div>

      <div className="relative mt-5 flex items-start gap-3 rounded-panel bg-surface-muted px-4 py-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-clay-soft text-clay-deep">
          <Package aria-hidden="true" className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-[10.5px] font-semibold tracking-[0.14em] text-ink-muted">所需道具</p>
          <p className="mt-1 text-[14px] leading-relaxed text-ink-soft">{textOr(game.materials, '无需特别道具')}</p>
        </div>
      </div>

      <div className="relative mt-5">
        <h3 className="text-[13px] font-semibold tracking-wide text-ink">怎么玩</h3>
        <ol data-testid="game-steps" className="mt-3 space-y-2.5">
          {steps.length === 0 ? (
            <li className="text-[14px] text-ink-muted">暂无步骤说明。</li>
          ) : (
            steps.map((step, index) => (
              <li key={`step-${String(index)}`} className="relative flex gap-3">
                <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-clay-soft font-display text-[12px] font-bold text-clay-deep ring-1 ring-clay/15">
                  {index + 1}
                </span>
                {index < steps.length - 1 ? (
                  <span aria-hidden="true" className="absolute left-[11px] top-6 h-[calc(100%+2px)] border-l border-dashed border-line-strong" />
                ) : null}
                <span className="pb-0.5 text-[14px] leading-relaxed text-ink-soft">{step}</span>
              </li>
            ))
          )}
        </ol>
      </div>

      <div className="relative mt-5 rounded-panel border border-amber/15 bg-amber-soft px-4 py-3">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-amber">
          <ShieldAlert aria-hidden="true" className="h-3.5 w-3.5" />
          安全提示
        </p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-amber">{textOr(game.safety, '暂无特别提示，请全程由成人看护。')}</p>
      </div>

      <div className="relative mt-3 rounded-panel bg-sage-soft/70 px-4 py-3">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-sage">
          <Sprout aria-hidden="true" className="h-3.5 w-3.5" />
          月龄依据
        </p>
        <p className="mt-1.5 text-[13px] leading-relaxed text-ink-soft">{textOr(game.why, '暂未标注月龄依据。')}</p>
      </div>

      <p data-testid="game-source" className="relative mt-4 flex items-start gap-1.5 text-[11px] leading-relaxed text-ink-muted">
        <BookOpen aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>来源：{textOr(game.source, '来源待补充')}</span>
      </p>

      <div className="relative mt-4 border-t border-dashed border-line pt-4">
        <p className="text-[12px] leading-relaxed text-ink-muted">做不到也没关系，可以先标注，点「换一个」看下一个。</p>
        <button
          type="button"
          data-testid="btn-too-hard"
          aria-pressed={marked}
          onClick={onToggleTooHard}
          className={[
            'mt-2.5 inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-4 text-[13px] font-medium transition-all active:scale-[0.98]',
            marked ? 'bg-amber-soft text-amber ring-1 ring-amber/20' : 'bg-transparent text-ink-soft ring-1 ring-line-strong',
          ].join(' ')}
        >
          <Hand aria-hidden="true" className="h-4 w-4" />
          {marked ? '已标注 · 点此取消' : '标注：宝宝还做不到'}
        </button>
      </div>
    </motion.section>
  );
}
