let audioCtx = null;
let musicTimer = null;
let currentMusicTheme = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

export function unlockArenaAudio() {
  getContext();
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
    } else if (kind === 'dragon') {
      playTone(150, 0.35, 'sawtooth', 0.07, 0, 75);
      playTone(220, 0.28, 'triangle', 0.06, 0.12, 110);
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

const MUSIC_THEMES = {
  intro: { tempo: 320, wave: 'triangle', bass: [110, 110, 130.81, 98], notes: [220, 261.63, 329.63, 311.13, 293.66, 261.63, 246.94, 220] },
  forest: { tempo: 380, wave: 'sine', bass: [146.83, 146.83, 164.81, 130.81], notes: [293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63] },
  cave: { tempo: 430, wave: 'triangle', bass: [98.0, 98.0, 116.54, 92.5], notes: [196.0, 233.08, 293.66, 261.63, 233.08, 196.0, 174.61, 196.0] },
  falls: { tempo: 290, wave: 'sine', bass: [130.81, 164.81, 196.0, 164.81], notes: [392.0, 440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0] },
  ocean: { tempo: 340, wave: 'triangle', bass: [130.81, 146.83, 164.81, 146.83], notes: [261.63, 329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 293.66] },
  'cave-water': { tempo: 410, wave: 'sine', bass: [110, 130.81, 146.83, 130.81], notes: [329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63, 293.66] },
  island: { tempo: 330, wave: 'triangle', bass: [146.83, 164.81, 196.0, 164.81], notes: [293.66, 369.99, 440.0, 587.33, 523.25, 440.0, 369.99, 329.63] },
  citadel: { tempo: 250, wave: 'sawtooth', bass: [110, 110, 103.83, 98], notes: [220, 261.63, 311.13, 329.63, 311.13, 261.63, 246.94, 220] },
  rescue: { tempo: 300, wave: 'triangle', bass: [130.81, 164.81, 196.0, 261.63], notes: [523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33] },
};

export function stopArenaMusic() {
  if (musicTimer) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
  currentMusicTheme = null;
}

/**
 * Plays a gentle looping procedural soundtrack per biome/cutscene using Web Audio oscillators.
 */
export function startArenaMusic(theme = 'forest', enabled = true) {
  if (!enabled) {
    stopArenaMusic();
    return;
  }
  const resolved = MUSIC_THEMES[theme] ? theme : 'forest';
  if (currentMusicTheme === resolved && musicTimer) return;
  stopArenaMusic();
  currentMusicTheme = resolved;

  const spec = MUSIC_THEMES[resolved];
  let step = 0;

  const tick = () => {
    try {
      const ctx = getContext();
      if (!ctx || ctx.state === 'suspended') return;
      const note = spec.notes[step % spec.notes.length];
      playTone(note, (spec.tempo / 1000) * 0.85, spec.wave, resolved === 'citadel' ? 0.022 : 0.032, 0);
      if (step % 2 === 0) {
        const bass = spec.bass[Math.floor(step / 2) % spec.bass.length];
        playTone(bass, (spec.tempo / 1000) * 1.4, 'sine', 0.03, 0);
      }
      step += 1;
    } catch {
      // Ignore audio errors if tab is backgrounded
    }
  };

  tick();
  musicTimer = window.setInterval(tick, spec.tempo);
}
