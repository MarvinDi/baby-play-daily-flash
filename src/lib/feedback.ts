import * as Tone from '@/lib/tone';

let synth: Tone.PolySynth | null = null;
let loading: Promise<void> | null = null;
let lastPlayedAt = 0;

const ensureSynth = async (): Promise<Tone.PolySynth | null> => {
  if (synth !== null) {
    return synth;
  }
  loading ??= (async () => {
    try {
      await Tone.start();
      synth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'sine' },
        envelope: { attack: 0.01, decay: 0.18, sustain: 0.05, release: 0.25 },
      }).toDestination();
      synth.volume.value = -10;
    } catch {
      synth = null;
    }
  })();
  await loading;
  return synth;
};

/** 打卡成功提示音：合成两声上行短音；音频不可用时静默跳过。 */
export const playCheckinChime = async (): Promise<void> => {
  try {
    // 同一时刻只响一次，避免连点或重复渲染叠成多声
    if (Date.now() - lastPlayedAt < 400) {
      return;
    }
    lastPlayedAt = Date.now();
    const player = await ensureSynth();
    if (player === null) {
      return;
    }
    const now = Tone.now();
    player.triggerAttackRelease('C5', '16n', now);
    player.triggerAttackRelease('G5', '16n', now + 0.12);
  } catch {
    // 播放失败不影响业务提示
  }
};
