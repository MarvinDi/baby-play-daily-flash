import { motion } from 'framer-motion';
import { Clock3, Package } from 'lucide-react';
import type { Game } from '@/domain/game';
import { textOr } from '@/domain/game';

type GameCardProps = {
  game: Game;
  marked: boolean;
  onToggleTooHard: () => void;
};

export function GameCard({ game, marked, onToggleTooHard }: GameCardProps) {
  const duration =
    typeof game.durationMin === 'number' && game.durationMin > 0
      ? `约 ${String(game.durationMin)} 分钟`
      : '时长未标注';
  const steps = Array.isArray(game.steps) ? game.steps.filter((step) => step.trim().length > 0) : [];

  return (
    <motion.section
      key={game.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      aria-labelledby="game-title"
      data-testid="game-card"
      className="relative mt-5 overflow-hidden rounded-[26px] bg-white px-5 pb-6 pt-5 shadow-[0_18px_44px_-24px_rgba(122,84,50,0.45)] ring-1 ring-[#f2e7da]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-[#fde9dd] opacity-70 blur-2xl"
      />
      <p className="relative text-[11px] font-semibold tracking-[0.2em] text-[#c98a63]">今日主推</p>
      <h2
        id="game-title"
        data-testid="game-title"
        className="relative mt-2 text-[22px] font-semibold leading-snug text-[#3a2b22]"
      >
        {textOr(game.title, '今日游戏')}
      </h2>

      <div className="relative mt-3 flex flex-wrap gap-2">
        <span className="inline-flex items-center rounded-full bg-[#e3f3f0] px-3 py-1.5 text-[12px] font-medium text-[#2f7f73]">
          {textOr(game.ability, '综合互动')}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#f6efe6] px-3 py-1.5 text-[12px] text-[#7a6553]">
          <Clock3 aria-hidden="true" className="h-3.5 w-3.5" />
          {duration}
        </span>
        {marked ? (
          <span
            data-testid="too-hard-chip"
            className="inline-flex items-center rounded-full bg-[#fff5e6] px-3 py-1.5 text-[12px] font-medium text-[#8a5a1d]"
          >
            今天还做不到
          </span>
        ) : null}
      </div>

      <div className="relative mt-5 rounded-2xl bg-[#faf5ee] px-4 py-3">
        <p className="text-[11px] font-medium text-[#a5947f]">所需道具</p>
        <p className="mt-1 flex items-start gap-1.5 text-[14px] leading-relaxed text-[#4a382c]">
          <Package aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-[#b9a390]" />
          <span>{textOr(game.materials, '无需特别道具')}</span>
        </p>
      </div>

      <div className="relative mt-5">
        <h3 className="text-[13px] font-semibold text-[#3a2b22]">怎么玩</h3>
        <ol data-testid="game-steps" className="mt-2.5 space-y-2.5">
          {steps.length === 0 ? (
            <li className="text-[14px] text-[#8f7b6b]">暂无步骤说明。</li>
          ) : (
            steps.map((step, index) => (
              <li key={`step-${String(index)}`} className="flex gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#fde9dd] text-[11px] font-semibold text-[#c95f36]">
                  {index + 1}                </span>
                <span className="text-[14px] leading-relaxed text-[#4a382c]">{step}</span>
              </li>
            ))
          )}
        </ol>
      </div>

      <div className="relative mt-5 rounded-2xl border border-[#f6dfc8] bg-[#fff8ef] px-4 py-3">
        <p className="text-[11px] font-semibold text-[#a9702f]">安全提示</p>
        <p className="mt-1 text-[13px] leading-relaxed text-[#7d5a34]">
          {textOr(game.safety, '暂无特别提示，请全程由成人看护。')}
        </p>
      </div>

      <div className="relative mt-3 rounded-2xl bg-[#f7f6f2] px-4 py-3">
        <p className="text-[11px] font-semibold text-[#8b8875]">月龄依据</p>
        <p className="mt-1 text-[13px] leading-relaxed text-[#6b6857]">
          {textOr(game.why, '暂未标注月龄依据。')}
        </p>
      </div>

      <p data-testid="game-source" className="relative mt-4 text-[11px] leading-relaxed text-[#a5947f]">
        来源：{textOr(game.source, '来源待补充')}
      </p>

      <div className="relative mt-4 border-t border-dashed border-[#eee0d0] pt-4">
        <p className="text-[12px] leading-relaxed text-[#9a887a]">
          做不到也没关系，可以先标注，点「换一个」看下一个。
        </p>
        <button
          type="button"
          data-testid="btn-too-hard"
          aria-pressed={marked}
          onClick={onToggleTooHard}
          className={[
            'mt-2.5 inline-flex h-11 items-center justify-center rounded-full px-4 text-[13px] font-medium transition-colors',
            marked
              ? 'bg-[#fff1dd] text-[#8a5a1d] ring-1 ring-[#f0d8b4]'
              : 'bg-transparent text-[#8f7b6b] ring-1 ring-[#e6d6c6]',
          ].join(' ')}
        >
          {marked ? '已标注 · 点此取消' : '标注：宝宝还做不到'}
        </button>
      </div>
    </motion.section>
  );
}
