let audioCtx = null;
let masterGain = null;
let reverbNode = null;
let musicTimer = null;
let ambientStopper = null;
let currentMusicTheme = null;

function createImpulseResponse(ctx, seconds = 2.0, decay = 2.4) {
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
    compressor.threshold.setValueAtTime(-15, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(4.5, audioCtx.currentTime);

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.84, audioCtx.currentTime);

    reverbNode = audioCtx.createConvolver();
    reverbNode.buffer = createImpulseResponse(audioCtx, 2.0, 2.5);
    const wetGain = audioCtx.createGain();
    wetGain.gain.setValueAtTime(0.36, audioCtx.currentTime);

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

function createNoiseBuffer(ctx, durationSec = 2.0, white = false) {
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < length; i += 1) {
    const sample = Math.random() * 2 - 1;
    if (white) {
      data[i] = sample;
    } else {
      data[i] = (lastOut + 0.035 * sample) / 1.035;
      lastOut = data[i];
    }
  }
  return buffer;
}

function playOrchestralPad(freq, duration = 1.4, peak = 0.048, delay = 0) {
  const ctx = getContext();
  if (!ctx || !masterGain) return;
  const start = ctx.currentTime + delay;
  const oscA = ctx.createOscillator();
  const oscB = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  oscA.type = 'sawtooth';
  oscB.type = 'sawtooth';
  oscA.frequency.setValueAtTime(freq * 0.996, start);
  oscB.frequency.setValueAtTime(freq * 1.004, start);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(520, start);
  filter.frequency.linearRampToValueAtTime(840, start + duration * 0.45);
  filter.frequency.exponentialRampToValueAtTime(360, start + duration);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + Math.min(0.24, duration * 0.3));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  oscA.connect(filter);
  oscB.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  oscA.start(start);
  oscB.start(start);
  oscA.stop(start + duration + 0.05);
  oscB.stop(start + duration + 0.05);
}

function playFluteNote(freq, duration, peak = 0.052, delay = 0) {
  const ctx = getContext();
  if (!ctx || !masterGain) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const breath = ctx.createBufferSource();
  const breathFilter = ctx.createBiquadFilter();
  const breathGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq * 0.985, start);
  osc.frequency.linearRampToValueAtTime(freq, start + 0.06);

  lfo.frequency.setValueAtTime(5.1, start);
  lfoGain.gain.setValueAtTime(freq * 0.014, start);
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  // Air breath chiff for acoustic bansuri realism
  breath.buffer = createNoiseBuffer(ctx, 0.25, true);
  breathFilter.type = 'bandpass';
  breathFilter.frequency.setValueAtTime(freq * 2.2, start);
  breathFilter.Q.setValueAtTime(2.5, start);
  breathGain.gain.setValueAtTime(0.0001, start);
  breathGain.gain.linearRampToValueAtTime(peak * 0.25, start + 0.03);
  breathGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 2.9, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + 0.07);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(filter);
  breath.connect(breathFilter);
  breathFilter.connect(breathGain);
  breathGain.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  osc.start(start);
  lfo.start(start);
  breath.start(start);
  osc.stop(start + duration + 0.04);
  lfo.stop(start + duration + 0.04);
  breath.stop(start + 0.18);
}

function playPluckNote(freq, duration, peak = 0.055, delay = 0) {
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
  osc2.frequency.setValueAtTime(freq * 1.003, start);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 4.8, start);
  filter.frequency.exponentialRampToValueAtTime(Math.max(170, freq * 1.1), start + duration);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  osc1.start(start);
  osc2.start(start);
  osc1.stop(start + duration + 0.03);
  osc2.stop(start + duration + 0.03);
}

function playTaikoDrum(baseFreq = 92, peak = 0.11, delay = 0, sharp = false) {
  const ctx = getContext();
  if (!ctx || !masterGain) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(baseFreq, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(32, baseFreq * 0.4), start + 0.22);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(start);
  osc.stop(start + 0.3);

  const skin = ctx.createBufferSource();
  skin.buffer = createNoiseBuffer(ctx, 0.12, true);
  const lp = ctx.createBiquadFilter();
  lp.type = sharp ? 'bandpass' : 'lowpass';
  lp.frequency.setValueAtTime(sharp ? 1150 : 280, start);
  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(peak * (sharp ? 0.42 : 0.3), start);
  nGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);
  skin.connect(lp);
  lp.connect(nGain);
  nGain.connect(masterGain);
  skin.start(start);
  skin.stop(start + 0.11);
}

function playSwordSlash(delay = 0, heavy = false) {
  const ctx = getContext();
  if (!ctx || !masterGain) return;
  const start = ctx.currentTime + delay;
  const noise = ctx.createBufferSource();
  noise.buffer = createNoiseBuffer(ctx, 0.32, true);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.setValueAtTime(2.8, start);
  bp.frequency.setValueAtTime(heavy ? 520 : 880, start);
  bp.frequency.exponentialRampToValueAtTime(heavy ? 3600 : 2600, start + 0.14);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(heavy ? 0.14 : 0.1, start + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);

  noise.connect(bp);
  bp.connect(gain);
  gain.connect(masterGain);
  noise.start(start);
  noise.stop(start + 0.28);
}

function playSubImpact(delay = 0, peak = 0.15) {
  const ctx = getContext();
  if (!ctx || !masterGain) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(98, start);
  osc.frequency.exponentialRampToValueAtTime(28, start + 0.28);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(start);
  osc.stop(start + 0.36);
}

function playMetalClash(delay = 0, pitch = 1120) {
  const ctx = getContext();
  if (!ctx || !masterGain) return;
  const start = ctx.currentTime + delay;
  [1, 1.56, 2.31, 3.14].forEach((ratio, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(pitch * ratio, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.036 / (idx + 1), start + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.26 - idx * 0.03);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(start);
    osc.stop(start + 0.28);
  });
}

function playThunderCrack(delay = 0) {
  const ctx = getContext();
  if (!ctx || !masterGain) return;
  const start = ctx.currentTime + delay;
  const burst = ctx.createBufferSource();
  burst.buffer = createNoiseBuffer(ctx, 1.3, true);
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(2800, start);
  lp.frequency.exponentialRampToValueAtTime(95, start + 0.9);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.25);
  burst.connect(lp);
  lp.connect(gain);
  gain.connect(masterGain);
  burst.start(start);
  burst.stop(start + 1.28);
}

function playBeastRoar(basePitch = 115, delay = 0) {
  const ctx = getContext();
  if (!ctx || !masterGain) return;
  const start = ctx.currentTime + delay;
  const oscA = ctx.createOscillator();
  const oscB = ctx.createOscillator();
  const grit = ctx.createOscillator();
  const gritGain = ctx.createGain();
  const breath = ctx.createBufferSource();
  const formant = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  oscA.type = 'sawtooth';
  oscB.type = 'sawtooth';
  oscA.frequency.setValueAtTime(basePitch * 1.15, start);
  oscA.frequency.exponentialRampToValueAtTime(basePitch * 0.52, start + 0.85);
  oscB.frequency.setValueAtTime(basePitch * 1.18, start);
  oscB.frequency.exponentialRampToValueAtTime(basePitch * 0.54, start + 0.85);

  grit.frequency.setValueAtTime(34, start);
  gritGain.gain.setValueAtTime(28, start);
  grit.connect(gritGain);
  gritGain.connect(oscA.frequency);

  breath.buffer = createNoiseBuffer(ctx, 0.9, false);
  formant.type = 'bandpass';
  formant.Q.setValueAtTime(1.8, start);
  formant.frequency.setValueAtTime(260, start);
  formant.frequency.linearRampToValueAtTime(640, start + 0.22);
  formant.frequency.exponentialRampToValueAtTime(160, start + 0.85);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(0.12, start + 0.09);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);

  oscA.connect(formant);
  oscB.connect(formant);
  breath.connect(formant);
  formant.connect(gain);
  gain.connect(masterGain);

  oscA.start(start);
  oscB.start(start);
  grit.start(start);
  breath.start(start);
  oscA.stop(start + 0.94);
  oscB.stop(start + 0.94);
  grit.stop(start + 0.94);
  breath.stop(start + 0.94);
}

/**
 * Plays layered Web Audio cinema sound effects & beast foley for Arena events.
 */
export function playArenaSound(kind, enabled = true) {
  if (!enabled) return;
  try {
    if (kind === 'hit') {
      playSwordSlash(0, false);
      playMetalClash(0.02, 1260);
      playSubImpact(0.02, 0.12);
      playTaikoDrum(118, 0.08, 0.04, true);
    } else if (kind === 'crit') {
      playSwordSlash(0, true);
      playMetalClash(0.01, 1520);
      playSubImpact(0.01, 0.17);
      playTaikoDrum(84, 0.13, 0.03, true);
      playOrchestralPad(261.63, 0.55, 0.055, 0.05);
      playOrchestralPad(392.0, 0.65, 0.05, 0.08);
    } else if (kind === 'wrong') {
      playBeastRoar(96, 0);
      playSubImpact(0.04, 0.15);
      playTaikoDrum(74, 0.12, 0.02, true);
    } else if (kind === 'blocked') {
      playMetalClash(0, 920);
      playSubImpact(0, 0.11);
      playOrchestralPad(311.13, 0.45, 0.04, 0.02);
    } else if (kind === 'vs') {
      playTaikoDrum(72, 0.16, 0, true);
      playMetalClash(0.05, 760);
      playSwordSlash(0.1, true);
      playOrchestralPad(146.83, 0.85, 0.06, 0.02);
      playPluckNote(293.66, 0.32, 0.058, 0.12);
    } else if (kind === 'powerup' || kind === 'summon') {
      playTaikoDrum(92, 0.09, 0, false);
      playOrchestralPad(220, 0.65, 0.048, 0);
      playPluckNote(440, 0.24, 0.05, 0.02);
      playPluckNote(659.25, 0.3, 0.055, 0.1);
    } else if (kind === 'hero-ability') {
      playTaikoDrum(98, 0.14, 0, true);
      playSwordSlash(0.02, true);
      playOrchestralPad(293.66, 0.9, 0.06, 0);
      playPluckNote(587.33, 0.32, 0.065, 0.04);
      playPluckNote(880.0, 0.38, 0.068, 0.12);
    } else if (kind === 'relic') {
      playPluckNote(523.25, 0.25, 0.058, 0);
      playPluckNote(659.25, 0.28, 0.06, 0.07);
      playFluteNote(1046.5, 0.45, 0.065, 0.15);
    } else if (kind === 'choice') {
      playOrchestralPad(261.63, 0.8, 0.05, 0);
      playPluckNote(392.0, 0.35, 0.055, 0.05);
      playPluckNote(523.25, 0.42, 0.06, 0.14);
    } else if (kind === 'summon-wolf') {
      playTaikoDrum(84, 0.12, 0, true);
      playBeastRoar(180, 0.02);
      playFluteNote(311.13, 0.25, 0.05, 0.05);
      playFluteNote(466.16, 0.45, 0.065, 0.16);
      playSwordSlash(0.22, true);
    } else if (kind === 'summon-garuda') {
      playSwordSlash(0, false);
      playSwordSlash(0.14, true);
      playThunderCrack(0.16);
      playFluteNote(783.99, 0.35, 0.065, 0.08);
    } else if (kind === 'summon-dolphin') {
      playThunderCrack(0);
      playPluckNote(523.25, 0.28, 0.06, 0.03);
      playPluckNote(659.25, 0.3, 0.06, 0.1);
      playOrchestralPad(392.0, 0.75, 0.055, 0.06);
    } else if (kind === 'summon-phoenix') {
      playThunderCrack(0);
      playBeastRoar(138, 0.04);
      playOrchestralPad(293.66, 0.85, 0.06, 0.05);
      playOrchestralPad(440.0, 0.9, 0.055, 0.12);
    } else if (kind === 'dragon') {
      playBeastRoar(88, 0);
      playThunderCrack(0.08);
      playSubImpact(0.06, 0.17);
    } else if (kind === 'victory') {
      playTaikoDrum(104, 0.11, 0, true);
      playTaikoDrum(130, 0.1, 0.14, true);
      playOrchestralPad(261.63, 1.3, 0.055, 0);
      playOrchestralPad(329.63, 1.3, 0.05, 0.12);
      playOrchestralPad(392.0, 1.4, 0.055, 0.24);
      playFluteNote(1046.5, 0.7, 0.07, 0.34);
    } else if (kind === 'defeat') {
      playTaikoDrum(68, 0.13, 0, false);
      playOrchestralPad(196.0, 0.9, 0.05, 0);
      playOrchestralPad(155.56, 1.1, 0.05, 0.22);
      playFluteNote(220, 0.65, 0.06, 0.35);
    }
  } catch {
    // Audio playback is optional if blocked by browser autoplay policy.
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
    noise.buffer = createNoiseBuffer(ctx, 2.8, false);
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();

    if (theme === 'falls') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(720, ctx.currentTime);
      filter.Q.setValueAtTime(0.65, ctx.currentTime);
      gain.gain.setValueAtTime(0.055, ctx.currentTime);
      lfo.frequency.setValueAtTime(0.32, ctx.currentTime);
      lfoGain.gain.setValueAtTime(160, ctx.currentTime);
    } else if (theme === 'ocean' || theme === 'cave-water') {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(410, ctx.currentTime);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      lfo.frequency.setValueAtTime(0.2, ctx.currentTime);
      lfoGain.gain.setValueAtTime(220, ctx.currentTime);
    } else if (theme === 'cave' || theme === 'citadel' || theme === 'intro' || theme === 'eclipse') {
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(theme === 'eclipse' ? 195 : 240, ctx.currentTime);
      gain.gain.setValueAtTime(0.055, ctx.currentTime);
      lfo.frequency.setValueAtTime(0.16, ctx.currentTime);
      lfoGain.gain.setValueAtTime(85, ctx.currentTime);
    } else if (theme === 'desert' || theme === 'frost' || theme === 'dwarf' || theme === 'city') {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(theme === 'frost' ? 680 : theme === 'desert' ? 540 : 390, ctx.currentTime);
      filter.Q.setValueAtTime(0.9, ctx.currentTime);
      gain.gain.setValueAtTime(0.045, ctx.currentTime);
      lfo.frequency.setValueAtTime(0.28, ctx.currentTime);
      lfoGain.gain.setValueAtTime(175, ctx.currentTime);
    } else {
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(480, ctx.currentTime);
      filter.Q.setValueAtTime(1.0, ctx.currentTime);
      gain.gain.setValueAtTime(0.036, ctx.currentTime);
      lfo.frequency.setValueAtTime(0.25, ctx.currentTime);
      lfoGain.gain.setValueAtTime(150, ctx.currentTime);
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
  intro: { tempo: 340, lead: 'pluck', bass: [110, 110, 130.81, 98], notes: [220, 261.63, 329.63, 311.13, 293.66, 261.63, 246.94, 220], drums: true },
  forest: { tempo: 380, lead: 'flute', bass: [146.83, 146.83, 164.81, 130.81], notes: [293.66, 329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63], drums: true },
  cave: { tempo: 430, lead: 'pluck', bass: [98.0, 98.0, 116.54, 92.5], notes: [196.0, 233.08, 293.66, 261.63, 233.08, 196.0, 174.61, 196.0], drums: false },
  falls: { tempo: 310, lead: 'flute', bass: [130.81, 164.81, 196.0, 164.81], notes: [392.0, 440.0, 523.25, 587.33, 659.25, 587.33, 523.25, 440.0], drums: true },
  ocean: { tempo: 350, lead: 'flute', bass: [130.81, 146.83, 164.81, 146.83], notes: [261.63, 329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 293.66], drums: true },
  'cave-water': { tempo: 410, lead: 'pluck', bass: [110, 130.81, 146.83, 130.81], notes: [329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63, 293.66], drums: false },
  island: { tempo: 340, lead: 'flute', bass: [146.83, 164.81, 196.0, 164.81], notes: [293.66, 369.99, 440.0, 587.33, 523.25, 440.0, 369.99, 329.63], drums: true },
  citadel: { tempo: 270, lead: 'pluck', bass: [110, 110, 103.83, 98], notes: [220, 261.63, 311.13, 329.63, 311.13, 261.63, 246.94, 220], drums: true },
  desert: { tempo: 325, lead: 'pluck', bass: [146.83, 155.56, 146.83, 130.81], notes: [293.66, 311.13, 369.99, 392.0, 440.0, 392.0, 369.99, 311.13], drums: true },
  frost: { tempo: 375, lead: 'flute', bass: [130.81, 123.47, 110.0, 123.47], notes: [392.0, 466.16, 523.25, 587.33, 622.25, 587.33, 466.16, 392.0], drums: false },
  dwarf: { tempo: 295, lead: 'pluck', bass: [98.0, 110.0, 130.81, 98.0], notes: [196.0, 220.0, 293.66, 329.63, 293.66, 261.63, 220.0, 196.0], drums: true },
  city: { tempo: 300, lead: 'flute', bass: [130.81, 146.83, 155.56, 130.81], notes: [261.63, 311.13, 392.0, 466.16, 440.0, 392.0, 311.13, 261.63], drums: true },
  eclipse: { tempo: 260, lead: 'pluck', bass: [87.31, 92.5, 82.41, 77.78], notes: [174.61, 207.65, 246.94, 293.66, 277.18, 246.94, 207.65, 174.61], drums: true },
  rescue: { tempo: 310, lead: 'flute', bass: [130.81, 164.81, 196.0, 261.63], notes: [523.25, 659.25, 783.99, 1046.5, 880.0, 783.99, 659.25, 587.33], drums: true },
};

export function speakArenaAnnounce(rawText = '', enabled = true) {
  if (!enabled || !rawText || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const clean = String(rawText).replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
    if (!clean) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.rate = 0.94;
    utter.pitch = 0.88;
    utter.volume = 0.82;
    window.speechSynthesis.speak(utter);
  } catch {
    /* ignore speech synthesis errors */
  }
}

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
 * Plays orchestral pads, acoustic bansuri/sitar motifs, Taiko drums & ambient biome soundscapes.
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
      if (step % 4 === 0) {
        const bass = spec.bass[Math.floor(step / 4) % spec.bass.length];
        playOrchestralPad(bass, (spec.tempo * 3.8) / 1000, 0.044, 0);
      }
      if (spec.drums && (step % 2 === 0)) {
        playTaikoDrum(step % 4 === 0 ? 84 : 118, step % 4 === 0 ? 0.082 : 0.048, 0, step % 4 === 2);
      }
      if (step % 2 === 0 || spec.tempo < 300) {
        if (spec.lead === 'flute') {
          playFluteNote(note, (spec.tempo * 1.45) / 1000, 0.045, 0);
        } else {
          playPluckNote(note, (spec.tempo * 1.35) / 1000, 0.045, 0);
        }
      }
      step += 1;
    } catch {
      /* ignore scheduler failure */
    }
  };

  tick();
  musicTimer = window.setInterval(tick, spec.tempo);
}
