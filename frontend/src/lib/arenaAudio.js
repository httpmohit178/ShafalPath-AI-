let audioCtx = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function playTone(freq, duration, type = 'triangle', gainPeak = 0.08, delay = 0, endFreq = null) {
  const ctx = getContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

/**
 * Plays synthesized Web Audio feedback for Arena battle events without external audio assets.
 */
export function playArenaSound(kind, enabled = true) {
  if (!enabled) return;
  try {
    if (kind === 'hit') {
      playTone(340, 0.11, 'triangle', 0.08, 0, 520);
      playTone(580, 0.14, 'sine', 0.07, 0.06, 760);
    } else if (kind === 'crit') {
      playTone(280, 0.09, 'sawtooth', 0.07, 0, 640);
      playTone(660, 0.14, 'triangle', 0.09, 0.05, 980);
      playTone(990, 0.18, 'sine', 0.07, 0.11, 1240);
    } else if (kind === 'wrong') {
      playTone(210, 0.18, 'sawtooth', 0.06, 0, 110);
      playTone(145, 0.22, 'triangle', 0.06, 0.09, 85);
    } else if (kind === 'blocked') {
      playTone(480, 0.12, 'sine', 0.07, 0, 720);
      playTone(720, 0.16, 'triangle', 0.05, 0.06, 540);
    } else if (kind === 'powerup') {
      playTone(440, 0.09, 'sine', 0.06, 0, 660);
      playTone(660, 0.12, 'sine', 0.06, 0.06, 880);
    } else if (kind === 'victory') {
      playTone(523.25, 0.14, 'triangle', 0.08, 0);
      playTone(659.25, 0.14, 'triangle', 0.08, 0.11);
      playTone(783.99, 0.16, 'triangle', 0.08, 0.22);
      playTone(1046.5, 0.34, 'sine', 0.09, 0.33);
    } else if (kind === 'defeat') {
      playTone(329.63, 0.2, 'triangle', 0.07, 0);
      playTone(277.18, 0.22, 'triangle', 0.07, 0.16);
      playTone(220, 0.38, 'sine', 0.08, 0.32, 146.83);
    }
  } catch {
    // Audio playback is strictly optional if blocked by browser policy.
  }
}
