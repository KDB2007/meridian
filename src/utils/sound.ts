// Ultra-soft Web Audio API studio tones — zero external files, instant playback
let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  volume: number,
  type: OscillatorType = 'sine',
  delay = 0,
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Warm wooden tap for pillar switches & gentle selections */
export function playSoftTap(enabled: boolean) {
  if (!enabled) return;
  playTone(340, 0.08, 0.035, 'triangle');
}

/** Resonant warm marimba-bell for ritual completion & hex bloom */
export function playHexChime(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.38, 0.045, 'sine', 0); // C5
  playTone(659.25, 0.44, 0.035, 'sine', 0.065); // E5
  playTone(783.99, 0.55, 0.028, 'sine', 0.13); // G5
}

/** Lush warm chord for sealing Page One, closing the day, or Archetype evolution */
export function playResonantChord(enabled: boolean) {
  if (!enabled) return;
  playTone(261.63, 0.85, 0.03, 'sine', 0); // C4
  playTone(392.0, 0.85, 0.032, 'sine', 0.05); // G4
  playTone(493.88, 0.9, 0.028, 'sine', 0.11); // B4
  playTone(587.33, 1.0, 0.026, 'sine', 0.17); // D5
  playTone(659.25, 1.1, 0.025, 'sine', 0.24); // E5
}
