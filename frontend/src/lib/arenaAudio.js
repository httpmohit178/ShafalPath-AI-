let audioCtx = null;
let masterGain = null;
let reverbNode = null;
let musicTimer = null;
let ambientStopper = null;
let currentMusicTheme = null;

function createImpulseResponse(ctx, seconds = 1.6, decay = 2.6) {
  const rate = ctx.sampleRate;
  const length = Math.floor(rate * seconds);
  const buffer = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  return buffer;
}

function getContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(4, audioCtx.currentTime);

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.82, audioCtx.currentTime);

    reverbNode = audioCtx.createConvolver();
    reverbNode.buffer = createImpulseResponse(audioCtx, 1.5, 2.8);
    const wetGain = audioCtx.createGain();
    wetGain.gain.setValueAtTime(0.28, audioCtx.currentTime);

    masterGain.connect(compressor);
    masterGain.connect(reverbNode);
    reverbNode.connect(wetGain);
    wetGain.connect(compressor);
    compressor.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

export function unlockArenaAudio() {
  getContext();
}

function createNoiseBuffer(ctx, durationSec = 1.5) {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    // Soft pink/brown tilt for natural wind, water & breath textures
    data[i] = (lastOut + 0.04 * white) / 1.04;
    lastOut = data[i];
  }
  return buffer;
}

function playFluteNote(freq, duration, peak = 0.06, delay = 0) {
  const ctx = getContext();
  if (!ctx || !masterGain) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, start);
  overtone.type = 'sine';
  overtone.frequency.setValueAtTime(freq * 2, start);

  // Subtle vibrato
  lfo.frequency.setValueAtTime(5.2, start);
  lfoGain.gain.setValueAtTime(freq * 0.012, start);
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 3.2, start);

  const overGain = ctx.createGain();
  overGain.gain.setValueAtTime(0.18, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + 0.06);
  gain.gain.exponentialRampToValueAtTime(peak * 0.65, start + duration * 0.7);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(filter);
  overtone.connect(overGain);
  overGain.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  osc.start(start);
  overtone.start(start);
  lfo.start(start);
  osc.stop(start + duration + 0.03);
  overtone.stop(start + duration + 0.03);
  lfo.stop(start + duration + 0.03);
}

function playPluckNote(freq, duration, peak = 0.065, delay = 0) {
  const ctx = getContext();
  if (!ctx || !masterGain) return;
  const start = ctx.currentTime + delay;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc1.type = 'sawtooth';
  osc1.frequency.setValueAtTime(freq, start);
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * 1.004, start);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 5.5, start);
  filter.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 1.2), start + duration);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  osc1.start(start);
  osc2.start(start);
  osc1.stop(start + duration + 0.02);
  osc2.stop(start + duration + 0.02);
}

function playDrumHit(baseFreq = 120, peak = 0.08, delay = 0, sharp = false) {
  const ctx = getContext();
  if (!ctx || !masterGain) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(baseFreq, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(38, baseFreq * 0.42), start + 0.14);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.19);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(start);
  osc.stop(start + 0.21);

  if (sharp) {
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 0.09);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1900, start);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(peak * 0.45, start);
    nGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.07);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(masterGain);
    noise.start(start);
    noise.stop(start + 0.08);
  }
}

function playSwordSlash(delay = 0, heavy = false) {
  const ctx = getContext();
  if (!ctx || !masterGain) return;
  const start = ctx.currentTime + delay;
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.28);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.setValueAtTime(2.6, start);
  bp.frequency.setValueAtTime(heavy ? 600 : 950, start);
  bp.frequency.exponentialRampToValueAtTime(heavy ? 3200 : 2400, start + 0.14);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(heavy ? 0.16 : 0.11, start + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);

  noise.connect(bp);
  bp.connect(gain);
  gain.connect(masterGain);
  noise.start(start);
  noise.stop(start + 0.25);
}

function playSubImpact(delay = 0, peak = 0.14) {
  const ctx = getContext();
  if (!ctx || !masterGain) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(92, start);
  osc.frequency.exponentialRampToValueAtTime(28, start + 0.26);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.3);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(start);
  osc.stop(start + 0.32);
}

function playMetalRing(delay = 0, pitch = 1480) {
  const ctx = getContext();
  if (!ctx || !masterGain) return;
  const start = ctx.currentTime + delay;
  [1, 1.49].forEach((ratio, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch * ratio, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(idx === 0 ? 0.045 : 0.03, start + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(start);
    osc.stop(start + 0.3);
  });
}

/**
 * Plays rich, layered Web Audio foley & harmonic sound effects for Arena events.
 */
export function playArenaSound(kind, enabled = true) {
  if (!enabled) return;
  try {
    if (kind === 'hit') {
      playSwordSlash(0, false);
      playMetalRing(0.02, 1460);
      playSubImpact(0.02, 0.11);
      playDrumHit(140, 0.07, 0.04, true);
      playPluckNote(523.25, 0.22, 0.06, 0.05);
    } else if (kind === 'crit') {
      playSwordSlash(0, true);
      playMetalRing(0.01, 1760);
      playSubImpact(0.01, 0.16);
      playDrumHit(105, 0.12, 0.03, true);
      playPluckNote(523.25, 0.3, 0.07, 0.04);
      playPluckNote(659.25, 0.34, 0.07, 0.09);
      playPluckNote(1046.5, 0.42, 0.08, 0.14);
    } else if (kind === 'wrong') {
      playSubImpact(0, 0.13);
      playDrumHit(88, 0.11, 0, true);
      playPluckNote(174.61, 0.26, 0.06, 0.02);
      playPluckNote(138.59, 0.32, 0.06, 0.12);
    } else if (kind === 'blocked') {
      // Resonant metallic shield clang
      playMetalRing(0, 1180);
      playSubImpact(0, 0.1);
      playPluckNote(622.25, 0.28, 0.07, 0);
      playPluckNote(932.33, 0.28, 0.05, 0.01);
      playDrumHit(180, 0.06, 0, true);
    } else if (kind === 'powerup' || kind === 'summon') {
      playDrumHit(98, 0.095, 0, false);
      playPluckNote(440, 0.22, 0.055, 0);
      playPluckNote(554.37, 0.22, 0.055, 0.06);
      playPluckNote(659.25, 0.28, 0.06, 0.12);
      playFluteNote(880, 0.35, 0.055, 0.16);
    } else if (kind === 'summon-wolf') {
      playDrumHit(92, 0.11, 0, true);
      playFluteNote(293.66, 0.25, 0.06, 0.04);
      playFluteNote(392.0, 0.45, 0.07, 0.16);
      playSwordSlash(0.18, true);
    } else if (kind === 'summon-garuda') {
      playSwordSlash(0, true);
      playSwordSlash(0.14, false);
      playFluteNote(659.25, 0.24, 0.065, 0.05);
      playFluteNote(987.77, 0.38, 0.075, 0.18);
    } else if (kind === 'summon-dolphin') {
      playSwordSlash(0.02, false);
      playPluckNote(523.25, 0.26, 0.065, 0.02);
      playPluckNote(659.25, 0.28, 0.065, 0.09);
      playPluckNote(783.99, 0.34, 0.07, 0.16);
      playFluteNote(1046.5, 0.42, 0.06, 0.2);
    } else if (kind === 'summon-phoenix') {
      playDrumHit(78, 0.12, 0, false);
      playSwordSlash(0.04, true);
      playPluckNote(587.33, 0.28, 0.07, 0.04);
      playPluckNote(880.0, 0.36, 0.075, 0.12);
      playFluteNote(1174.66, 0.48, 0.08, 0.18);
    } else if (kind === 'dragon') {
      // Deep dragon roar + rumble
      const ctx = getContext();
      if (ctx && masterGain) {
        const start = ctx.currentTime;
        const osc = ctx.createOscillator();
        const mod = ctx.createOscillator();
        const modGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(128, start);
        osc.frequency.exponentialRampToValueAtTime(62, start + 0.65);

        mod.frequency.setValueAtTime(28, start);
        modGain.gain.setValueAtTime(34, start);
        mod.connect(modGain);
        modGain.connect(osc.frequency);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(620, start);
        filter.frequency.exponentialRampToValueAtTime(220, start + 0.65);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.11, start + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.72);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        osc.start(start);
        mod.start(start);
        osc.stop(start + 0.75);
        mod.stop(start + 0.75);
      }
      playDrumHit(75, 0.12, 0.02, false);
    } else if (kind === 'victory') {
      playDrumHit(115, 0.09, 0, true);
      playFluteNote(523.25, 0.22, 0.07, 0);
      playFluteNote(659.25, 0.22, 0.07, 0.12);
      playFluteNote(783.99, 0.24, 0.07, 0.24);
      playPluckNote(523.25, 0.6, 0.06, 0.36);
      playFluteNote(1046.5, 0.62, 0.085, 0.36);
    } else if (kind === 'defeat') {
      playDrumHit(78, 0.1, 0, false);
      playFluteNote(329.63, 0.32, 0.06, 0);
      playFluteNote(293.66, 0.32, 0.06, 0.2);
      playFluteNote(220, 0.58, 0.07, 0.4);
    }
  } catch {
    // Audio playback is strictly optional if blocked by browser policy.
  }
}

function startAmbientSoundscape(theme) {
  if (ambientStopper) {
    ambientStopper();
    ambientStopper = null;
  }
  const ctx = getContext();
  if (!ctx || !masterGain) return;

  try {
    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 2.5);
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    if (theme === 'falls') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(760, ctx.currentTime);
      filter.Q.setValueAtTime(0.7, ctx.currentTime);
      gain.gain.setValueAtTime(0.055, ctx.currentTime);
      lfo.frequency.setValueAtTime(0.35, ctx.currentTime);
      lfoGain.gain.setValueAtTime(140, ctx.currentTime);
    } else if (theme === 'ocean' || theme === 'cave-water') {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, ctx.currentTime);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      lfo.frequency.setValueAtTime(0.22, ctx.currentTime);
      lfoGain.gain.setValueAtTime(220, ctx.currentTime);
    } else if (theme === 'cave' || theme === 'citadel' || theme === 'intro') {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(260, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      lfo.frequency.setValueAtTime(0.18, ctx.currentTime);
      lfoGain.gain.setValueAtTime(80, ctx.currentTime);
    } else {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(520, ctx.currentTime);
      filter.Q.setValueAtTime(1.1, ctx.currentTime);
      gain.gain.setValueAtTime(0.035, ctx.currentTime);
      lfo.frequency.setValueAtTime(0.28, ctx.currentTime);
      lfoGain.gain.setValueAtTime(160, ctx.currentTime);
    }

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    noise.start();
    lfo.start();

    ambientStopper = () => {
      try {
        noise.stop();
        lfo.stop();
        noise.disconnect();
        gain.disconnect();
      } catch {
        /* already stopped */
      }
    };
  } catch {
    // Ignore soundscape failure
  }
}

const MUSIC_THEMES = {
  intro: { tempo: 320, lead: 'pluck', bass: [110, 110, 130.81, 98], notes: [220, 261.63, 329.63, 311.13, 293.66, 261.63, 246.94, 220], drums: true },
  forest: { tempo: 360, lead: 'flute', bass: [146.83, 146.83, 164.81, 130.81], notes: [293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63], drums: true },
  cave: { tempo: 420, lead: 'pluck', bass: [98.0, 98.0, 116.54, 92.5], notes: [196.0, 233.08, 293.66, 261.63, 233.08, 196.0, 174.61, 196.0], drums: false },
  falls: { tempo: 290, lead: 'flute', bass: [130.81, 164.81, 196.0, 164.81], notes: [392.0, 440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0], drums: true },
  ocean: { tempo: 340, lead: 'flute', bass: [130.81, 146.83, 164.81, 146.83], notes: [261.63, 329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 293.66], drums: true },
  'cave-water': { tempo: 400, lead: 'pluck', bass: [110, 130.81, 146.83, 130.81], notes: [329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63, 293.66], drums: false },
  island: { tempo: 330, lead: 'flute', bass: [146.83, 164.81, 196.0, 164.81], notes: [293.66, 369.99, 440.0, 587.33, 523.25, 440.0, 369.99, 329.63], drums: true },
  citadel: { tempo: 250, lead: 'pluck', bass: [110, 110, 103.83, 98], notes: [220, 261.63, 311.13, 329.63, 311.13, 261.63, 246.94, 220], drums: true },
  rescue: { tempo: 290, lead: 'flute', bass: [130.81, 164.81, 196.0, 261.63], notes: [523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33], drums: true },
};

export function stopArenaMusic() {
  if (musicTimer) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  }
  if (ambientStopper) {
    ambientStopper();
    ambientStopper = null;
  }
  currentMusicTheme = null;
}

/**
 * Plays a multi-layered procedural soundtrack + ambient biome soundscape using Web Audio.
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

  startAmbientSoundscape(resolved);
  const spec = MUSIC_THEMES[resolved];
  let step = 0;

  const tick = () => {
    try {
      const ctx = getContext();
      if (!ctx || ctx.state === 'suspended') return;
      const note = spec.notes[step % spec.notes.length];
      const dur = (spec.tempo / 1000) * 1.15;
      if (spec.lead === 'flute') {
        playFluteNote(note, dur, 0.038, 0);
      } else {
        playPluckNote(note, dur, 0.036, 0);
      }
      if (step % 2 === 0) {
        const bass = spec.bass[Math.floor(step / 2) % spec.bass.length];
        playPluckNote(bass, dur * 1.5, 0.03, 0);
      }
      if (spec.drums && (step % 4 === 0 || step % 4 === 2)) {
        playDrumHit(step % 4 === 0 ? 96 : 138, step % 4 === 0 ? 0.055 : 0.032, 0, step % 4 === 2);
      }
      step += 1;
    } catch {
      // Ignore audio errors when backgrounded
    }
  };

  tick();
  musicTimer = window.setInterval(tick, spec.tempo);
}
