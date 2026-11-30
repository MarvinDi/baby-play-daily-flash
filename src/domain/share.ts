import type { Game } from '@/domain/game';
import { textOr } from '@/domain/game';

export type ShareResult = 'shared' | 'copied' | 'failed';

export function buildShareText(game: Game, ageText: string): string {
  const steps = Array.isArray(game.steps) ? game.steps : [];
  const firstStep = steps.find((step) => step.trim().length > 0);
  const minutes = game.durationMin > 0 ? String(game.durationMin) : '5';
  const lines = [
    `今天陪宝宝玩：${textOr(game.title, '今日游戏')}`,
    `${ageText} · 约 ${minutes} 分钟`,
    firstStep !== undefined ? `玩法：${firstStep}` : '',
    `来源：${textOr(game.source, '权威机构')}`,
  ];
  return lines.filter((line) => line !== '').join('\n');
}

async function copyText(text: string): Promise<boolean> {
  if ('clipboard' in navigator) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

/** 宿主分享面板优先，其次浏览器原生分享，最后降级为复制文案。 */
export async function shareGame(text: string): Promise<ShareResult> {
  const host = (window as unknown as { lingguang?: LingguangAPI }).lingguang;
  if (host !== undefined) {
    try {
      const result = await host.app.share({ content: [] });
      if (result.success) {
        return 'shared';
      }
    } catch {
      // 宿主不支持时继续降级
    }
  }
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: '宝宝每日互动游戏清单', text });
      return 'shared';
    } catch {
      // 用户取消也走复制兜底，保证有明确反馈
    }
  }
  return (await copyText(text)) ? 'copied' : 'failed';
}
