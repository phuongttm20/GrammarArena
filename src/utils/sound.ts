class SoundManager {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainVal = 0.08,
    delaySec = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  playTick(urgent = false) {
    this.playTone(urgent ? 880 : 620, 0.07, 'triangle', urgent ? 0.09 : 0.05);
  }

  playCountdownBeep(final = false) {
    this.playTone(final ? 880 : 523.25, final ? 0.22 : 0.12, 'sine', 0.09);
  }

  playSelect() {
    this.playTone(440, 0.08, 'sine', 0.07);
    this.playTone(587.33, 0.09, 'sine', 0.06, 0.05);
  }

  playCorrect() {
    this.playTone(523.25, 0.14, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.09, 0.09);
    this.playTone(783.99, 0.24, 'triangle', 0.1, 0.18);
  }

  playWrong() {
    this.playTone(260, 0.16, 'sawtooth', 0.05, 0);
    this.playTone(196, 0.24, 'sawtooth', 0.05, 0.12);
  }

  playFanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === notes.length - 1 ? 0.45 : 0.16, 'triangle', 0.09, idx * 0.11);
    });
  }
}

export const soundFX = new SoundManager();
