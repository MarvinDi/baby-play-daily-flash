import { Share2 } from 'lucide-react';
import type { Game } from '@/domain/game';
import { buildShareText, shareGame } from '@/domain/share';

type ShareSectionProps = {
  game: Game | null;
  ageText: string;
  onResult: (message: string) => void;
};

export function ShareSection({ game, ageText, onResult }: ShareSectionProps) {
  const disabled = !game;

  const handleShare = async () => {
    if (!game) {
      return;
    }
    const text = buildShareText(game, ageText);
    const result = await shareGame(text);
    if (result === 'shared') {
      onResult('已唤起分享');
    } else if (result === 'copied') {
      onResult('分享面板不可用，今日玩法已复制');
    } else {
      onResult('分享失败，请稍后再试');
    }
  };

  return (
    <section className="mt-5 rounded-card border border-line bg-surface/85 px-4 py-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[13px] font-semibold text-ink">分享给家人</h2>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-muted">把今天的游戏发给家人，一起陪宝宝玩；分享面板不可用时会自动复制文案。</p>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-clay-soft text-clay-deep">
          <Share2 aria-hidden="true" className="h-4 w-4" />
        </span>
      </div>
      <button
        type="button"
        data-testid="btn-share"
        onClick={() => {
          void handleShare();
        }}
        disabled={disabled}
        className="mt-3 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-control bg-surface-muted text-[13px] font-semibold text-ink-soft ring-1 ring-line-strong transition-all active:scale-[0.99] disabled:opacity-45"
      >
        <Share2 aria-hidden="true" className="h-4 w-4" />
        分享今天的游戏
      </button>
    </section>
  );
}
