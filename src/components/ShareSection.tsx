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
    <section className="mt-5 rounded-3xl border border-[#f0e4d6] bg-white/80 px-4 py-4">
      <h2 className="text-[13px] font-semibold text-[#3a2b22]">分享给家人</h2>
      <p className="mt-1 text-[12px] leading-relaxed text-[#9a887a]">
        把今天的游戏发给家人，一起陪宝宝玩；分享面板不可用时会自动复制文案。
      </p>
      <button
        type="button"
        data-testid="btn-share"
        onClick={() => {
          void handleShare();
        }}
        disabled={disabled}
        className="mt-3 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl bg-[#f6efe6] text-[13px] font-medium text-[#5d4a3b] disabled:opacity-45"
      >
        <Share2 aria-hidden="true" className="h-4 w-4" />
        分享今天的游戏
      </button>
    </section>
  );
}
