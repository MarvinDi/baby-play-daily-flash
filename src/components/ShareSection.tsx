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
    <section className="mt-5 rounded-[28px] border border-[#EDE0D0] bg-[rgba(255,253,249,0.85)] px-4 py-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[13px] font-semibold text-[#2F2119]">分享给家人</h2>
          <p className="mt-1 text-[12px] leading-relaxed text-[#7A6452]">把今天的游戏发给家人，一起陪宝宝玩；分享面板不可用时会自动复制文案。</p>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[16px] bg-[#F8E3D6] text-[#8F3A1B]">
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
        className="mt-3 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-[16px] bg-[#F8F1E6] text-[13px] font-semibold text-[#6A5546] ring-1 ring-[#E0CDB8] transition-all active:scale-[0.99] disabled:opacity-45"
      >
        <Share2 aria-hidden="true" className="h-4 w-4" />
        分享今天的游戏
      </button>
    </section>
  );
}
