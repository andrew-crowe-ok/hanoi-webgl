import type { MoveOpKind } from '../algorithm/hanoiHaskell';

export class TactileAudio {
  private ctx: AudioContext | null = null;
  private enabled = false;
  private lastNoteMs = 0;

  isEnabled(): boolean {
    return this.enabled;
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    if (on && !this.ctx) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) {
        this.ctx = new Ctor();
      }
    }
    if (on && this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  toggle(): boolean {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  playDiskLand(disk: number, n: number, opKind: MoveOpKind): void {
    if (!this.enabled || !this.ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastNoteMs < 52) return;
    this.lastNoteMs = nowMs;

    const ctx = this.ctx;
    const t = ctx.currentTime;

    // Pentatonic frequencies spanning C4..E6; smallest disk (1) has highest bright chime
    const pentatonicSemis = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
    const ratio = n <= 1 ? 1 : 1 - (disk - 1) / Math.max(1, n - 1);
    const idx = Math.round(ratio * (pentatonicSemis.length - 1));
    const freq = 220 * 2 ** (pentatonicSemis[idx] / 12);

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = opKind === 'oddOp' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, t);

    harmonic.type = 'sine';
    harmonic.frequency.setValueAtTime(freq * 2.0, t);

    const harmGain = ctx.createGain();
    harmGain.gain.setValueAtTime(0.06, t);
    harmGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.11, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.22);

    osc.connect(gain);
    harmonic.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    harmonic.start(t);
    osc.stop(t + 0.24);
    harmonic.stop(t + 0.12);
  }

  playError404(): void {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    for (const [offset, freq] of [
      [0, 174.61],
      [0.09, 146.83],
    ] as const) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t + offset);
      gain.gain.setValueAtTime(0.001, t + offset);
      gain.gain.linearRampToValueAtTime(0.09, t + offset + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + offset + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + offset);
      osc.stop(t + offset + 0.24);
    }
  }

  playSolvedChord(): void {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
    notes.forEach((freq, i) => {
      const start = t + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.075, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.65);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.68);
    });
  }
}
