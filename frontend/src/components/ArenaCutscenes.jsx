import { memo, useEffect, useRef, useState } from 'react';
import { Compass, FastForward, Pause, Play, RotateCcw, Sparkles, Swords, Trophy, Volume2, VolumeX } from 'lucide-react';
import { ArenaIconSvg, BossMonsterSvg, CompanionSvg, DaughterRescueSvg, PlayableHeroSvg, QueenSvg, RealmRelicSvg, RoyalMarriageSvg } from './ArenaArt';
import { playArenaSound, speakArenaAnnounce, startArenaMusic, stopArenaMusic, unlockArenaAudio } from '../lib/arenaAudio';

const isCompactDevice = () => typeof window !== 'undefined' && (window.innerWidth <= 980 || window.matchMedia?.('(pointer: coarse)')?.matches);

const easeOutCubic = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
const easeInOutSine = (x) => -(Math.cos(Math.PI * Math.max(0, Math.min(1, x))) - 1) / 2;

const DURATION_MS = {
  overview: 13500,
  intro: 8500,
  travel: 4200,
  rescue: 8500,
  summon: 4200,
  unlock: 5000,
};

const COMPANION_THEMES = {
  wolf: { primary: '#4ade80', secondary: '#fde047', glow: 'rgba(74, 222, 128, 0.35)' },
  garuda: { primary: '#fbbf24', secondary: '#fef08a', glow: 'rgba(251, 191, 36, 0.36)' },
  dolphin: { primary: '#38bdf8', secondary: '#a5f3fc', glow: 'rgba(56, 189, 248, 0.36)' },
  phoenix: { primary: '#fb7185', secondary: '#fdba74', glow: 'rgba(249, 115, 22, 0.4)' },
  vajra: { primary: '#facc15', secondary: '#c084fc', glow: 'rgba(192, 132, 252, 0.42)' },
  leviathan: { primary: '#22d3ee', secondary: '#93c5fd', glow: 'rgba(34, 211, 238, 0.42)' },
  surya: { primary: '#facc15', secondary: '#e879f9', glow: 'rgba(232, 121, 249, 0.45)' },
};

function drawUnlockShowcase(ctx, w, h, t, progress, companionId) {
  const theme = COMPANION_THEMES[companionId] || COMPANION_THEMES.garuda;
  const cx = w * 0.5;
  const cy = h * 0.52;

  const radBg = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(w, h) * 0.65);
  radBg.addColorStop(0, theme.glow);
  radBg.addColorStop(0.55, 'rgba(10, 18, 38, 0.68)');
  radBg.addColorStop(1, 'rgba(4, 8, 20, 0.96)');
  ctx.fillStyle = radBg;
  ctx.fillRect(0, 0, w, h);

  // Rotating triple portal summon mandala
  ctx.save();
  ctx.translate(cx, cy);
  const rBase = Math.min(w, h) * (0.2 + Math.min(progress, 0.45) * 0.35);
  ctx.rotate(t * 1.9);
  ctx.strokeStyle = theme.secondary;
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 6]);
  ctx.beginPath();
  ctx.arc(0, 0, rBase, 0, Math.PI * 2);
  ctx.stroke();

  ctx.rotate(-t * 3.5);
  ctx.strokeStyle = theme.primary;
  ctx.lineWidth = 2.2;
  ctx.setLineDash([5, 9]);
  ctx.beginPath();
  ctx.arc(0, 0, rBase * 0.72, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Burst flash when creature emerges (0.40 -> 0.58)
  if (progress >= 0.4 && progress <= 0.62) {
    const f = 1 - Math.abs(progress - 0.45) / 0.17;
    if (f > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.82, f).toFixed(2)})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // Radiating star-aura sparks after unlock
  if (progress >= 0.42) {
    const imp = (progress - 0.42) / 0.58;
    ctx.save();
    for (let k = 0; k < 20; k += 1) {
      const ang = (k / 20) * Math.PI * 2 + t * 0.6;
      const dist = rBase * 0.5 + imp * Math.min(w, h) * 0.38;
      ctx.fillStyle = k % 2 === 0 ? theme.secondary : theme.primary;
      ctx.globalAlpha = Math.max(0.15, 1 - imp * 0.7);
      ctx.beginPath();
      ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawSummonClash(ctx, w, h, t, progress, companionId) {
  const theme = COMPANION_THEMES[companionId] || COMPANION_THEMES.wolf;
  const cxLeft = w * 0.23;
  const cyLeft = h * 0.62;
  const cxRight = w * 0.77;
  const cyRight = h * 0.56;

  // Dramatic full-screen dark vignette backdrop behind heroes
  const clashGrad = ctx.createLinearGradient(0, 0, w, 0);
  clashGrad.addColorStop(0, theme.glow);
  clashGrad.addColorStop(0.5, 'rgba(6, 10, 22, 0.45)');
  clashGrad.addColorStop(1, 'rgba(220, 38, 38, 0.24)');
  ctx.fillStyle = clashGrad;
  ctx.fillRect(0, 0, w, h);

  // Phase 1 & 2: Rotating Golden + Elemental Summoning Mandala
  if (progress < 0.72) {
    const fade = progress < 0.55 ? 1 : Math.max(0, 1 - (progress - 0.55) / 0.17);
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.translate(cxLeft, cyLeft);
    ctx.rotate(t * 2.2);
    const radius = Math.min(w, h) * (0.18 + Math.min(progress, 0.3) * 0.3);
    ctx.strokeStyle = theme.secondary;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(-t * 4.1);
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Phase 2: Anime Speedlines & Elemental Charge Streak (0.28 -> 0.85)
  if (progress >= 0.25 && progress <= 0.88) {
    const speedFade = progress < 0.65 ? 0.65 : Math.max(0, 0.65 * (1 - (progress - 0.65) / 0.23));
    ctx.save();
    ctx.strokeStyle = theme.secondary;
    ctx.globalAlpha = speedFade * 0.55;
    for (let i = 0; i < 16; i += 1) {
      const ly = ((i * h) / 16) + Math.sin(t * 12 + i) * 6;
      const lx = ((t * 950 + i * 97) % (w + 180)) - 180;
      ctx.lineWidth = (i % 3) + 1;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 140, ly);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Creature Signature Visuals (0.28 -> 0.92)
  const strikeT = Math.max(0, Math.min(1, (progress - 0.28) / 0.36));
  if (progress >= 0.26) {
    if (companionId === 'dolphin') {
      const shieldR = Math.min(w, h) * (0.18 + Math.sin(t * 7) * 0.02);
      const aura = ctx.createRadialGradient(w * 0.19, cyLeft, 6, w * 0.19, cyLeft, shieldR * 1.65);
      aura.addColorStop(0, 'rgba(224, 242, 254, 0.72)');
      aura.addColorStop(0.55, 'rgba(56, 189, 248, 0.38)');
      aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(w * 0.19, cyLeft, shieldR * 1.65, 0, Math.PI * 2);
      ctx.fill();

      // Rotating aqua barrier rings
      ctx.save();
      ctx.translate(w * 0.19, cyLeft);
      ctx.rotate(t * 3.2);
      ctx.strokeStyle = 'rgba(165, 243, 252, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([16, 10]);
      ctx.beginPath();
      ctx.arc(0, 0, shieldR * 1.12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      // Volumetric plasma ribbon trailing behind leaping spirit ally
      ctx.save();
      ctx.lineCap = 'round';
      for (let seg = 0; seg < 10; seg += 1) {
        const s0 = Math.max(0, strikeT - seg * 0.045);
        const s1 = Math.max(0, strikeT - (seg + 1) * 0.045);
        const x0 = cxLeft + (cxRight - cxLeft) * s0;
        const y0 = cyLeft + (cyRight - cyLeft) * s0 - Math.sin(s0 * Math.PI) * (h * 0.18);
        const x1 = cxLeft + (cxRight - cxLeft) * s1;
        const y1 = cyLeft + (cyRight - cyLeft) * s1 - Math.sin(s1 * Math.PI) * (h * 0.18);
        ctx.strokeStyle = seg < 3 ? '#ffffff' : theme.secondary;
        ctx.globalAlpha = Math.max(0, 0.85 - seg * 0.08);
        ctx.lineWidth = Math.max(2, 16 - seg * 1.3);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.restore();

      const boltX = cxLeft + (cxRight - cxLeft) * strikeT;
      const boltY = cyLeft + (cyRight - cyLeft) * strikeT - Math.sin(strikeT * Math.PI) * (h * 0.18);
      const orbR = Math.min(w, h) * 0.11;
      const orb = ctx.createRadialGradient(boltX, boltY, 2, boltX, boltY, orbR * 2.5);
      orb.addColorStop(0, '#ffffff');
      orb.addColorStop(0.32, theme.secondary);
      orb.addColorStop(0.72, theme.primary);
      orb.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(boltX, boltY, orbR * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Phase 3: Ultimate Impact Shockwave & Slashes against Monster (0.62 -> 1.0)
  if (progress >= 0.62) {
    const imp = Math.min(1, (progress - 0.62) / 0.38);
    const hitX = companionId === 'dolphin' ? w * 0.2 : cxRight;
    const hitY = companionId === 'dolphin' ? cyLeft : cyRight;

    if (imp < 0.24) {
      ctx.fillStyle = `rgba(255, 255, 255, ${((0.24 - imp) * 2.6).toFixed(2)})`;
      ctx.fillRect(0, 0, w, h);
    }

    const waveR = imp * Math.max(w, h) * 0.48;
    ctx.save();
    ctx.strokeStyle = theme.secondary;
    ctx.lineWidth = Math.max(2, 8 * (1 - imp));
    ctx.globalAlpha = 1 - imp;
    ctx.beginPath();
    ctx.arc(hitX, hitY, waveR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.2, 4 * (1 - imp));
    ctx.beginPath();
    ctx.arc(hitX, hitY, waveR * 0.66, 0, Math.PI * 2);
    ctx.stroke();

    // Triple anime crescent slashes on monster
    if (companionId !== 'dolphin') {
      for (let s = -1; s <= 1; s += 1) {
        const span = Math.min(w, h) * 0.22 * Math.min(1, imp * 2.8);
        ctx.strokeStyle = theme.primary;
        ctx.lineWidth = 7 * (1 - imp * 0.4);
        ctx.beginPath();
        ctx.moveTo(hitX - span + s * 22, hitY - span);
        ctx.lineTo(hitX + span + s * 22, hitY + span);
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3 * (1 - imp * 0.4);
        ctx.beginPath();
        ctx.moveTo(hitX - span + s * 22, hitY - span);
        ctx.lineTo(hitX + span + s * 22, hitY + span);
        ctx.stroke();
      }
    }

    // Radial plasma sparks
    for (let k = 0; k < 28; k += 1) {
      const ang = (k / 28) * Math.PI * 2 + 0.15;
      const dist = waveR * (0.65 + (k % 3) * 0.14);
      ctx.fillStyle = k % 2 === 0 ? theme.secondary : theme.primary;
      ctx.beginPath();
      ctx.arc(hitX + Math.cos(ang) * dist, hitY + Math.sin(ang) * dist, 4.2 * (1 - imp * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }

    // Companion-specific signature elemental storm across the widescreen stage
    if (companionId === 'vajra') {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3;
      for (let bolt = 0; bolt < 3; bolt += 1) {
        ctx.beginPath();
        let bx = hitX + (bolt - 1) * 45;
        let by = 0;
        ctx.moveTo(bx, by);
        for (let step = 1; step <= 6; step += 1) {
          bx += Math.sin(t * 25 + step + bolt) * 18;
          by = (hitY / 6) * step;
          ctx.lineTo(bx, by);
        }
        ctx.stroke();
      }
    } else if (companionId === 'leviathan') {
      for (let ic = 0; ic < 10; ic += 1) {
        const ix = hitX + Math.cos(ic * 0.62 + t) * (waveR * 0.52);
        const iy = hitY + Math.sin(ic * 0.62 + t) * (waveR * 0.38);
        ctx.fillStyle = 'rgba(165, 243, 252, 0.85)';
        ctx.beginPath();
        ctx.moveTo(ix, iy - 12);
        ctx.lineTo(ix + 7, iy);
        ctx.lineTo(ix, iy + 12);
        ctx.lineTo(ix - 7, iy);
        ctx.closePath();
        ctx.fill();
      }
    } else if (companionId === 'phoenix' || companionId === 'surya') {
      const sunNova = ctx.createRadialGradient(hitX, hitY, 4, hitX, hitY, waveR * 0.85);
      sunNova.addColorStop(0, 'rgba(255, 247, 178, 0.58)');
      sunNova.addColorStop(0.5, companionId === 'surya' ? 'rgba(192, 132, 252, 0.34)' : 'rgba(249, 115, 22, 0.25)');
      sunNova.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = sunNova;
      ctx.beginPath();
      ctx.arc(hitX, hitY, waveR * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawVersusClashVfx(ctx, w, h, t, progress) {
  // Dramatic Arcade VS lightning divider & sparks when heroes rush together
  const midX = w * 0.5;
  ctx.save();
  const splitGlow = ctx.createLinearGradient(midX - 90, 0, midX + 90, 0);
  splitGlow.addColorStop(0, 'rgba(34, 197, 94, 0)');
  splitGlow.addColorStop(0.5, progress > 0.58 ? 'rgba(250, 204, 21, 0.45)' : 'rgba(249, 115, 22, 0.24)');
  splitGlow.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.fillStyle = splitGlow;
  ctx.fillRect(midX - 90, 0, 180, h);

  // Diagonal VS bolt
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = progress > 0.58 ? 4.5 : 2.5;
  ctx.globalAlpha = 0.72 + Math.sin(t * 14) * 0.25;
  ctx.beginPath();
  ctx.moveTo(midX + 26, 0);
  ctx.lineTo(midX - 10, h * 0.48);
  ctx.lineTo(midX + 12, h * 0.52);
  ctx.lineTo(midX - 24, h);
  ctx.stroke();

  if (progress > 0.62) {
    const imp = (progress - 0.62) / 0.38;
    const rad = imp * Math.min(w, h) * 0.48;
    ctx.strokeStyle = 'rgba(255, 240, 140, 0.75)';
    ctx.lineWidth = Math.max(1.5, 6 * (1 - imp));
    ctx.globalAlpha = 1 - imp;
    ctx.beginPath();
    ctx.arc(midX, h * 0.52, rad, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

const BIOME_PALETTES = {
  forest: { skyTop: '#0f261c', skyMid: '#1f4a36', skyBot: '#396b48', hill1: '#183827', hill2: '#0c1f16', particle: '#d8f576', ray: 'rgba(255, 232, 160, 0.08)' },
  monsoon: { skyTop: '#062022', skyMid: '#0f4c49', skyBot: '#1b6f6a', hill1: '#0a3634', hill2: '#051f1e', particle: '#5eead4', ray: 'rgba(94, 234, 212, 0.11)' },
  cave: { skyTop: '#100e1d', skyMid: '#231c3d', skyBot: '#352954', hill1: '#1d1730', hill2: '#0d0a17', particle: '#c48aff', ray: 'rgba(182, 130, 255, 0.08)' },
  falls: { skyTop: '#123342', skyMid: '#256075', skyBot: '#4697a8', hill1: '#1a4c5c', hill2: '#0f2d38', particle: '#d2fbff', ray: 'rgba(215, 250, 255, 0.11)' },
  ocean: { skyTop: '#0e283d', skyMid: '#1d5678', skyBot: '#3388a8', hill1: '#144966', hill2: '#0a2b40', particle: '#9cf2ff', ray: 'rgba(255, 240, 195, 0.09)' },
  'cave-water': { skyTop: '#081d29', skyMid: '#124054', skyBot: '#1d6578', hill1: '#0e3647', hill2: '#061a24', particle: '#7cf7e4', ray: 'rgba(130, 248, 240, 0.1)' },
  island: { skyTop: '#471e23', skyMid: '#9c432d', skyBot: '#e38f42', hill1: '#59291e', hill2: '#2e1412', particle: '#ffe47a', ray: 'rgba(255, 215, 130, 0.12)' },
  citadel: { skyTop: '#170a15', skyMid: '#3d1522', skyBot: '#73242b', hill1: '#2b101b', hill2: '#12060c', particle: '#ff8247', ray: 'rgba(255, 135, 75, 0.09)' },
  desert: { skyTop: '#3a1d0d', skyMid: '#8a4618', skyBot: '#d98a36', hill1: '#6e3714', hill2: '#3b1b0a', particle: '#fde68a', ray: 'rgba(255, 224, 150, 0.14)' },
  dwarf: { skyTop: '#14171f', skyMid: '#2d3340', skyBot: '#5c3322', hill1: '#232833', hill2: '#101218', particle: '#fb923c', ray: 'rgba(251, 146, 60, 0.12)' },
  frost: { skyTop: '#0c2336', skyMid: '#1b4f70', skyBot: '#4688a8', hill1: '#153b54', hill2: '#0a2030', particle: '#cffafe', ray: 'rgba(207, 250, 254, 0.14)' },
  city: { skyTop: '#1b111c', skyMid: '#452030', skyBot: '#7c3438', hill1: '#2b141f', hill2: '#13080e', particle: '#fca5a5', ray: 'rgba(252, 165, 165, 0.1)' },
  eclipse: { skyTop: '#09061a', skyMid: '#251042', skyBot: '#4b1640', hill1: '#190b30', hill2: '#090414', particle: '#facc15', ray: 'rgba(192, 132, 252, 0.12)' },
};

function drawGodRays(ctx, w, h, t, color) {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < 4; i += 1) {
    const x = w * (0.14 + i * 0.23) + Math.sin(t * 0.5 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + w * 0.08, 0);
    ctx.lineTo(x + w * 0.24, h);
    ctx.lineTo(x + w * 0.06, h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawPalaceSilhouette(ctx, xBase, h, flip = false) {
  ctx.save();
  ctx.fillStyle = 'rgba(14, 18, 24, 0.72)';
  const dir = flip ? -1 : 1;
  ctx.beginPath();
  ctx.moveTo(xBase, h * 0.85);
  ctx.lineTo(xBase, h * 0.48);
  ctx.lineTo(xBase + 16 * dir, h * 0.42);
  ctx.lineTo(xBase + 32 * dir, h * 0.48);
  ctx.lineTo(xBase + 32 * dir, h * 0.36);
  ctx.quadraticCurveTo(xBase + 52 * dir, h * 0.2, xBase + 72 * dir, h * 0.36);
  ctx.lineTo(xBase + 72 * dir, h * 0.52);
  ctx.lineTo(xBase + 96 * dir, h * 0.52);
  ctx.lineTo(xBase + 96 * dir, h * 0.85);
  ctx.closePath();
  ctx.fill();
  // Glowing arched palace windows
  ctx.fillStyle = 'rgba(255, 212, 118, 0.55)';
  ctx.fillRect(xBase + (flip ? -24 : 16), h * 0.54, 7, 13);
  ctx.fillRect(xBase + (flip ? -56 : 48), h * 0.46, 9, 16);
  ctx.restore();
}

function drawSolarEclipse(ctx, w, h, t, healed = false) {
  const cx = w * 0.52;
  const cy = h * 0.28;
  const r = Math.min(34, Math.min(w, h) * 0.11);
  const coronaR = r * (healed ? 3.8 : 2.6 + Math.sin(t * 4) * 0.18);
  const glow = ctx.createRadialGradient(cx, cy, r * 0.85, cx, cy, coronaR);
  if (healed) {
    glow.addColorStop(0, '#ffffff');
    glow.addColorStop(0.28, 'rgba(253, 224, 71, 0.92)');
    glow.addColorStop(0.62, 'rgba(249, 115, 22, 0.42)');
    glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
  } else {
    glow.addColorStop(0, 'rgba(253, 224, 71, 0.9)');
    glow.addColorStop(0.32, 'rgba(234, 88, 12, 0.55)');
    glow.addColorStop(0.68, 'rgba(147, 51, 234, 0.28)');
    glow.addColorStop(1, 'rgba(15, 10, 35, 0)');
  }
  ctx.save();
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, coronaR, 0, Math.PI * 2);
  ctx.fill();
  if (!healed) {
    ctx.fillStyle = '#070514';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWeatherEffect(ctx, w, h, t, weather = 'spring') {
  ctx.save();
  if (weather === 'winter') {
    // Soft boreal frost sheen + falling multi-depth snowflakes + wind drift
    const frostMist = ctx.createLinearGradient(0, 0, 0, h * 0.45);
    frostMist.addColorStop(0, 'rgba(186, 230, 253, 0.22)');
    frostMist.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = frostMist;
    ctx.fillRect(0, 0, w, h * 0.45);

    for (let s = 0; s < 48; s += 1) {
      const layer = (s % 3) + 1;
      const sx = ((s * 61 + t * (16 + layer * 10) + Math.sin(t * 1.4 + s) * 18) % w + w) % w;
      const sy = ((s * 37 + t * (28 + layer * 16)) % h + h) % h;
      ctx.fillStyle = s % 4 === 0 ? 'rgba(224, 242, 254, 0.92)' : 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(sx, sy, 1.3 + layer * 0.85, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (weather === 'summer') {
    // Blazing summer sun orb + heat shimmer waves + drifting golden sand/sun motes
    const sx = w * 0.86;
    const sy = h * 0.19;
    const sunG = ctx.createRadialGradient(sx, sy, 4, sx, sy, Math.min(w, h) * 0.34);
    sunG.addColorStop(0, 'rgba(255, 251, 200, 0.92)');
    sunG.addColorStop(0.28, 'rgba(251, 191, 36, 0.42)');
    sunG.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(sx, sy, Math.min(w, h) * 0.34, 0, Math.PI * 2);
    ctx.fill();

    // Heat-haze mirage lines
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.22)';
    ctx.lineWidth = 1.6;
    for (let wv = 0; wv < 4; wv += 1) {
      const wy = h * (0.52 + wv * 0.11);
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const y = wy + Math.sin(x * 0.03 + t * 3.4 + wv) * 4;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    for (let g = 0; g < 32; g += 1) {
      const gx = ((g * 73 + t * 55) % w + w) % w;
      const gy = ((g * 41 - t * 14 + Math.sin(t * 2 + g) * 8) % h + h) % h;
      ctx.fillStyle = g % 2 === 0 ? 'rgba(253, 224, 71, 0.7)' : 'rgba(251, 146, 60, 0.55)';
      ctx.beginPath();
      ctx.arc(gx, gy, (g % 2) + 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (weather === 'spring') {
    // Falling cherry-pink & emerald spring blossoms swaying in warm sunlight
    for (let p = 0; p < 34; p += 1) {
      const px = ((p * 67 + t * 24 + Math.sin(t * 1.9 + p) * 26) % w + w) % w;
      const py = ((p * 43 + t * (22 + (p % 3) * 9)) % h + h) % h;
      ctx.fillStyle = p % 3 === 0 ? 'rgba(251, 207, 232, 0.9)' : p % 3 === 1 ? 'rgba(244, 114, 182, 0.78)' : 'rgba(253, 224, 71, 0.75)';
      ctx.beginPath();
      ctx.ellipse(px, py, 4.2, 2.2, t * 2.2 + p, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (weather === 'mountains') {
    // High-altitude alpine fog wisps + wind streaks + distant soaring mountain eagles
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.25)';
    ctx.lineWidth = 1.6;
    for (let g = 0; g < 9; g += 1) {
      const gx = ((t * 95 + g * 110) % (w + 160)) - 120;
      const gy = h * (0.14 + (g % 5) * 0.16);
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + 42, gy - 6, gx + 88, gy);
      ctx.stroke();
    }
    for (let e = 0; e < 18; e += 1) {
      const ex = ((e * 79 + t * 42) % w + w) % w;
      const ey = h - ((t * 28 + e * 35) % (h * 0.55));
      ctx.fillStyle = e % 2 === 0 ? 'rgba(251, 146, 60, 0.65)' : 'rgba(254, 240, 138, 0.52)';
      ctx.beginPath();
      ctx.arc(ex, ey, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (weather === 'storm') {
    // Diagonal monsoon rain + occasional sky lightning flicker
    if (Math.sin(t * 2.9) > 0.94) {
      ctx.fillStyle = 'rgba(224, 242, 254, 0.16)';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.45)';
    ctx.lineWidth = 1.2;
    for (let r = 0; r < 42; r += 1) {
      const rx = ((r * 47 - t * 140) % w + w) % w;
      const ry = ((r * 29 + t * 280) % h + h) % h;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 7, ry + 14);
      ctx.stroke();
    }
  } else if (weather === 'eclipse') {
    // Purple shadow lightning sparks & golden corona motes
    for (let a = 0; a < 28; a += 1) {
      const ax = ((a * 71 + Math.sin(t * 2 + a) * 20) % w + w) % w;
      const ay = h - ((t * 30 + a * 33) % h);
      ctx.fillStyle = a % 2 === 0 ? 'rgba(192, 132, 252, 0.72)' : 'rgba(250, 204, 21, 0.72)';
      ctx.beginPath();
      ctx.arc(ax, ay, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawBiomeScene(ctx, w, h, t, biome, type, progress, companionId = 'wolf', questId = 'queen-rescue', weather = 'spring') {
  const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.forest;
  const isEclipse = questId === 'eclipse-war';
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, isEclipse && type === 'intro' ? '#09061a' : pal.skyTop);
  grad.addColorStop(0.55, isEclipse && type === 'intro' ? '#251042' : pal.skyMid);
  grad.addColorStop(1, isEclipse && type === 'intro' ? '#4b1640' : pal.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle volumetric light rays
  drawGodRays(ctx, w, h, t, pal.ray);

  // Eclipse sun corona during Quest II intro / eclipse biome / finale
  if (isEclipse && (type === 'intro' || biome === 'eclipse' || type === 'rescue')) {
    drawSolarEclipse(ctx, w, h, t, type === 'rescue' && progress > 0.34);
  }

  // Stars & glowing moon with halo
  if (type === 'intro' || biome === 'cave' || biome === 'citadel' || biome === 'ocean' || biome === 'eclipse' || biome === 'frost') {
    for (let i = 0; i < 34; i += 1) {
      const sx = ((i * 97 + 19) % w);
      const sy = ((i * 53 + 11) % (h * 0.58));
      const twinkle = 0.3 + 0.7 * Math.abs(Math.sin(t * 2.4 + i));
      ctx.fillStyle = `rgba(255, 246, 208, ${twinkle.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 4 === 0 ? 1.9 : 1.0), 0, Math.PI * 2);
      ctx.fill();
    }
    if (type === 'intro' || biome === 'ocean') {
      const mx = w * 0.16;
      const my = h * 0.22;
      const r = Math.min(20, w * 0.045);
      const halo = ctx.createRadialGradient(mx, my, r * 0.4, mx, my, r * 3.2);
      halo.addColorStop(0, 'rgba(255, 244, 198, 0.85)');
      halo.addColorStop(0.4, 'rgba(255, 232, 162, 0.26)');
      halo.addColorStop(1, 'rgba(255, 232, 162, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(mx, my, r * 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 244, 204, 0.96)';
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Sunrise / Victory sun glow
  if (biome === 'island' || type === 'rescue') {
    const sr = Math.min(115, w * 0.28);
    const sunGrad = ctx.createRadialGradient(w * 0.5, h * 0.38, 6, w * 0.5, h * 0.38, sr);
    sunGrad.addColorStop(0, 'rgba(255, 245, 178, 0.96)');
    sunGrad.addColorStop(0.35, 'rgba(255, 198, 92, 0.45)');
    sunGrad.addColorStop(1, 'rgba(255, 180, 70, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.38, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Intro, Overview & Rescue architectural silhouettes + Black Crystal Eclipse visuals
  if (type === 'overview') {
    const cx = w * 0.5;
    const cy = h * 0.48;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.45);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.42)';
    ctx.lineWidth = 2;
    ctx.setLineDash([14, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(w, h) * 0.36, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(-t * 0.9);
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.48)';
    ctx.setLineDash([6, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(w, h) * 0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (progress < 0.34) {
      // Act 1: Awakening Black Crystal & 7 Orbiting Realm Nodes
      const pulse = 1 + Math.sin(t * 4) * 0.08;
      const crystalGlow = ctx.createRadialGradient(0, 0, 4, 0, 0, 62);
      crystalGlow.addColorStop(0, 'rgba(192, 132, 252, 0.85)');
      crystalGlow.addColorStop(0.5, 'rgba(126, 34, 206, 0.28)');
      crystalGlow.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = crystalGlow;
      ctx.beginPath();
      ctx.arc(0, 0, 62, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1e1b4b';
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -34 * pulse);
      ctx.lineTo(18 * pulse, 0);
      ctx.lineTo(0, 34 * pulse);
      ctx.lineTo(-18 * pulse, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      for (let r = 0; r < 7; r += 1) {
        const ang = (r / 7) * Math.PI * 2 + t * 0.7;
        const rx = Math.cos(ang) * Math.min(w, h) * 0.36;
        const ry = Math.sin(ang) * Math.min(w, h) * 0.36;
        ctx.fillStyle = r === 6 ? '#f43f5e' : '#fbbf24';
        ctx.beginPath();
        ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (progress < 0.68) {
      // Act 2: Converging Hero Skill + Summon Clash Beams
      const waveX = Math.sin(t * 6) * (w * 0.14);
      const beamGrad = ctx.createLinearGradient(-w * 0.3, 0, w * 0.3, 0);
      beamGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
      beamGrad.addColorStop(0.45, 'rgba(250, 204, 21, 0.82)');
      beamGrad.addColorStop(0.55, 'rgba(244, 63, 94, 0.85)');
      beamGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.strokeStyle = beamGrad;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-w * 0.3, 18);
      ctx.quadraticCurveTo(waveX, -28, w * 0.3, 8);
      ctx.stroke();
    } else {
      // Act 3: Three Portal Pillars of Destiny
      for (let d = -1; d <= 1; d += 1) {
        const px = d * 68;
        const rayG = ctx.createLinearGradient(px, -85, px, 65);
        rayG.addColorStop(0, d === 0 ? 'rgba(250, 204, 21, 0.45)' : d < 0 ? 'rgba(192, 132, 252, 0.42)' : 'rgba(52, 211, 153, 0.42)');
        rayG.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = rayG;
        ctx.fillRect(px - 16, -85, 32, 150);
      }
    }
    ctx.restore();
  } else if (type === 'intro') {
    drawPalaceSilhouette(ctx, w * 0.05, h, false);
    drawPalaceSilhouette(ctx, w * 0.95, h, true);
    // Summoner aura pillar on left + Dark Asur Dimensional Rift on right
    const leftGlow = ctx.createRadialGradient(w * 0.18, h * 0.72, 4, w * 0.18, h * 0.72, 85);
    leftGlow.addColorStop(0, 'rgba(251, 191, 36, 0.42)');
    leftGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = leftGlow;
    ctx.beginPath();
    ctx.arc(w * 0.18, h * 0.72, 85, 0, Math.PI * 2);
    ctx.fill();

    const riftGlow = ctx.createRadialGradient(w * 0.82, h * 0.34, 6, w * 0.82, h * 0.34, 92);
    riftGlow.addColorStop(0, 'rgba(244, 63, 94, 0.45)');
    riftGlow.addColorStop(0.55, 'rgba(147, 51, 234, 0.25)');
    riftGlow.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = riftGlow;
    ctx.beginPath();
    ctx.arc(w * 0.82, h * 0.34, 92, 0, Math.PI * 2);
    ctx.fill();
  } else if (type === 'rescue') {
    drawPalaceSilhouette(ctx, w * 0.43, h, false);
  }

  // Cave stalactites & glowing crystal clusters
  if (biome === 'cave' || biome === 'cave-water') {
    const count = Math.max(7, Math.floor(w / 56));
    for (let i = 0; i < count; i += 1) {
      const x = ((i * 64) - ((progress * 95) % 64));
      const len = 22 + (i % 3) * 16;
      ctx.fillStyle = pal.hill2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 26, 0);
      ctx.lineTo(x + 13, len);
      ctx.closePath();
      ctx.fill();

      // Glowing crystal tip
      const glow = 0.45 + 0.45 * Math.sin(t * 2.5 + i);
      ctx.fillStyle = pal.particle;
      ctx.globalAlpha = glow;
      ctx.beginPath();
      ctx.arc(x + 13, len - 2, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  // Waterfall cliffside + cascading streams + rising mist pool
  if (biome === 'falls') {
    for (let col = 0; col < 3; col += 1) {
      const wx = w * (0.28 + col * 0.22);
      const cw = Math.max(26, w * 0.075);
      const wfGrad = ctx.createLinearGradient(0, 0, 0, h * 0.8);
      wfGrad.addColorStop(0, 'rgba(175, 244, 255, 0.38)');
      wfGrad.addColorStop(1, 'rgba(240, 255, 255, 0.14)');
      ctx.fillStyle = wfGrad;
      ctx.fillRect(wx - cw / 2, 0, cw, h * 0.8);
      for (let s = 0; s < 11; s += 1) {
        const sy = ((s * 24 + t * 210) % (h * 0.8));
        ctx.fillStyle = 'rgba(245, 255, 255, 0.75)';
        ctx.fillRect(wx - cw * 0.38 + (s % 5) * (cw * 0.16), sy, 2.5, 18);
      }
      // Foam pool mist at waterfall base
      const mistR = cw * (0.8 + 0.15 * Math.sin(t * 4 + col));
      const mist = ctx.createRadialGradient(wx, h * 0.78, 2, wx, h * 0.78, mistR);
      mist.addColorStop(0, 'rgba(240, 255, 255, 0.75)');
      mist.addColorStop(1, 'rgba(240, 255, 255, 0)');
      ctx.fillStyle = mist;
      ctx.beginPath();
      ctx.arc(wx, h * 0.78, mistR, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Distant mountain ridge
  ctx.fillStyle = 'rgba(12, 22, 18, 0.35)';
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 28) {
    const peak = Math.sin(x * 0.015 + progress * 1.6) * 18 + Math.cos(x * 0.03) * 10;
    ctx.lineTo(x, h * 0.56 + peak);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Midground rolling hills or ocean waves
  ctx.fillStyle = pal.hill1;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 14) {
    const wave = Math.sin(x * 0.025 + t * (biome === 'ocean' ? 3.8 : 1.5)) * (biome === 'ocean' ? 10 : 12);
    ctx.lineTo(x, h * 0.69 + wave);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Ocean moon/sunlight reflection shimmer
  if (biome === 'ocean' || biome === 'island') {
    for (let r = 0; r < 6; r += 1) {
      const ry = h * (0.72 + r * 0.045);
      const rw = (28 - r * 3) + Math.sin(t * 5 + r) * 8;
      ctx.fillStyle = 'rgba(255, 240, 180, 0.24)';
      ctx.fillRect(w * 0.5 - rw, ry, rw * 2, 2);
    }
  }

  // Foreground terrain layer
  ctx.fillStyle = pal.hill2;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 14) {
    const wave = Math.cos(x * 0.03 - t * (biome === 'ocean' ? 4.4 : 2.1)) * 8;
    ctx.lineTo(x, h * 0.81 + wave);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Forest multi-tier trees
  if (biome === 'forest') {
    const treeCount = Math.max(6, Math.floor(w / 68));
    for (let i = 0; i < treeCount; i += 1) {
      const tx = ((i * 76 - progress * 165) % (w + 76) + (w + 76)) % (w + 76) - 38;
      ctx.fillStyle = '#18140f';
      ctx.fillRect(tx + 17, h * 0.64, 6, h * 0.22);
      ctx.fillStyle = '#0e2418';
      ctx.beginPath();
      ctx.moveTo(tx, h * 0.7);
      ctx.lineTo(tx + 20, h * 0.39);
      ctx.lineTo(tx + 40, h * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#143322';
      ctx.beginPath();
      ctx.moveTo(tx + 4, h * 0.56);
      ctx.lineTo(tx + 20, h * 0.31);
      ctx.lineTo(tx + 36, h * 0.56);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Citadel jagged lightning bolt + screen flash
  if (biome === 'citadel' && Math.sin(t * 7.5) > 0.91) {
    ctx.fillStyle = 'rgba(255, 225, 195, 0.16)';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255, 240, 185, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const lx = w * 0.72;
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx - 12, h * 0.22);
    ctx.lineTo(lx + 6, h * 0.38);
    ctx.lineTo(lx - 14, h * 0.62);
    ctx.stroke();
  }

  // Intro Scene 1: Dragon breath / Quest II Kraken ocean storm & treasure raid; Scene 2: Summon Mandala
  if (type === 'intro' || type === 'overview') {
    // Drifting storm clouds & dramatic horizon pirate ship silhouette (Quest II)
    ctx.save();
    for (let cl = 0; cl < 4; cl += 1) {
      const cx = ((cl * (w * 0.32) + t * 22) % (w + 180)) - 90;
      const cy = h * (0.14 + (cl % 2) * 0.08);
      ctx.fillStyle = questId === 'pirate-seas' ? 'rgba(15, 42, 72, 0.55)' : 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 62, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 28, cy - 6, 40, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (questId === 'pirate-seas') {
      // Sailing pirate ship hull & billowing sails bobbing on ocean swell
      const shipX = w * 0.16 + Math.sin(t * 0.8) * 14;
      const shipY = h * 0.67 + Math.sin(t * 2.2) * 5;
      ctx.fillStyle = 'rgba(12, 18, 32, 0.86)';
      ctx.beginPath();
      ctx.moveTo(shipX - 38, shipY);
      ctx.lineTo(shipX + 42, shipY);
      ctx.lineTo(shipX + 26, shipY + 18);
      ctx.lineTo(shipX - 24, shipY + 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(shipX - 2, shipY - 46, 4, 46);
      ctx.fillStyle = 'rgba(220, 38, 38, 0.72)';
      ctx.beginPath();
      ctx.moveTo(shipX + 2, shipY - 42);
      ctx.quadraticCurveTo(shipX + 28, shipY - 26, shipX + 2, shipY - 10);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Subtle flash-cut transitions between Story Acts
    if (Math.abs(progress - 0.42) < 0.025 || Math.abs(progress - 0.74) < 0.025) {
      ctx.fillStyle = 'rgba(255, 248, 220, 0.28)';
      ctx.fillRect(0, 0, w, h);
    }

    if (progress >= 0.14 && progress < 0.44) {
      const beamT = (progress - 0.14) / 0.3;
      if (questId === 'pirate-seas') {
        // Lightning bolt + churning pirate whirlpool tide surges
        if (Math.sin(t * 8.5) > 0.78) {
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.9)';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(w * 0.68, 0);
          ctx.lineTo(w * 0.64, h * 0.25);
          ctx.lineTo(w * 0.7, h * 0.42);
          ctx.lineTo(w * 0.62, h * 0.64);
          ctx.stroke();
        }
        for (let sh = 0; sh < 7; sh += 1) {
          const ang = -Math.PI * 0.85 + (sh / 6) * Math.PI * 0.7;
          const sx = w * 0.52 + Math.cos(ang) * (beamT * w * 0.46);
          const sy = h * 0.44 + Math.sin(ang) * (beamT * h * 0.32);
          ctx.fillStyle = sh % 2 === 0 ? '#38bdf8' : '#fbbf24';
          ctx.beginPath();
          ctx.arc(sx, sy, 4.6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Dragon sweeping fire breath & golden sky-chain tether
        ctx.save();
        const flameGrad = ctx.createLinearGradient(w * 0.48, h * 0.32, w * 0.18, h * 0.72);
        flameGrad.addColorStop(0, 'rgba(253, 224, 71, 0.88)');
        flameGrad.addColorStop(0.5, 'rgba(249, 115, 22, 0.55)');
        flameGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.moveTo(w * (0.46 + beamT * 0.25), h * 0.38);
        ctx.lineTo(w * 0.12, h * 0.72);
        ctx.lineTo(w * 0.28, h * 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      const ringRadius = 22 + Math.sin(t * 10) * 6;
      const cx = w * (0.48 + beamT * 0.32);
      const cy = h * (0.62 - beamT * 0.28);
      ctx.strokeStyle = 'rgba(255, 185, 75, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, ringRadius, 0, Math.PI * 2);
      ctx.stroke();
    } else if (progress >= 0.42 && progress < 0.76) {
      const mx = w * 0.5;
      const my = h * 0.76;
      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(t * 1.4);
      ctx.strokeStyle = 'rgba(255, 224, 125, 0.75)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(86, w * 0.22), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Travel graceful wind ribbons + weighted stride dust + mid-stage weapon clash
  if (type === 'travel') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.4;
    for (let wLine = 0; wLine < 8; wLine += 1) {
      const wy = h * (0.16 + wLine * 0.085);
      const wx = ((t * 210 + wLine * 145) % (w + 180)) - 180;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + 95, wy);
      ctx.stroke();
    }
    // Volumetric ground dust & mist drifting behind advancing Hero & Spirit Ally
    const strideT = easeInOutSine(Math.min(1, progress / 0.58));
    const partyX = w * (0.09 + strideT * 0.34);
    for (let d = 0; d < 6; d += 1) {
      const puffX = partyX - d * 20 - ((t * 32) % 20);
      const puffY = h * 0.85 - (d % 2) * 5;
      ctx.fillStyle = `rgba(240, 224, 185, ${(0.28 - d * 0.04).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(puffX, puffY, 7 + d * 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (progress > 0.7) {
      const slashT = (progress - 0.7) / 0.3;
      const hitX = w * 0.56;
      const hitY = h * 0.58;
      if (slashT < 0.18) {
        ctx.fillStyle = `rgba(255, 248, 220, ${((0.18 - slashT) * 1.4).toFixed(2)})`;
        ctx.fillRect(0, 0, w, h);
      }
      // Radiating impact energy arcs & clash sparks
      ctx.save();
      ctx.strokeStyle = `rgba(254, 240, 138, ${(0.78 * (1 - slashT * 0.6)).toFixed(2)})`;
      for (let ray = 0; ray < 14; ray += 1) {
        const ang = (ray / 14) * Math.PI * 2 + slashT * 0.25;
        ctx.lineWidth = ray % 2 === 0 ? 2.4 : 1.3;
        ctx.beginPath();
        ctx.moveTo(hitX + Math.cos(ang) * (22 + slashT * 24), hitY + Math.sin(ang) * (22 + slashT * 24));
        ctx.lineTo(hitX + Math.cos(ang) * (66 + slashT * 104), hitY + Math.sin(ang) * (66 + slashT * 104));
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = `rgba(253, 224, 71, ${(1 - slashT * 0.9).toFixed(2)})`;
      ctx.lineWidth = 5 * (1 - slashT * 0.45);
      ctx.beginPath();
      ctx.arc(hitX, hitY, 16 + slashT * 112, 0, Math.PI * 2);
      ctx.stroke();

      // Ground shock ring under collision point
      ctx.strokeStyle = `rgba(251, 191, 36, ${(0.55 * (1 - slashT)).toFixed(2)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(hitX, h * 0.85, 26 + slashT * 124, 12, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Dramatic Crescent Blade Clash
      const span = 58 * easeOutCubic(Math.min(1, slashT * 2.2));
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4.6 * (1 - slashT * 0.35);
      ctx.beginPath();
      ctx.moveTo(hitX - span, hitY + span * 0.58);
      ctx.quadraticCurveTo(hitX, hitY - span * 0.45, hitX + span, hitY - span * 0.72);
      ctx.moveTo(hitX - span * 0.85, hitY - span * 0.65);
      ctx.quadraticCurveTo(hitX, hitY + span * 0.45, hitX + span * 0.9, hitY + span * 0.65);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Ground energy pedestals & drifting atmospheric fog during scenes
  if (type === 'intro' || type === 'travel' || type === 'rescue' || type === 'overview') {
    ctx.save();
    const gGrad = ctx.createLinearGradient(0, h * 0.78, 0, h);
    gGrad.addColorStop(0, 'rgba(10, 18, 28, 0)');
    gGrad.addColorStop(0.55, 'rgba(226, 232, 240, 0.08)');
    gGrad.addColorStop(1, 'rgba(6, 12, 22, 0.62)');
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, h * 0.78, w, h * 0.22);
    ctx.restore();
  }

  // Atmospheric biome particles + travel dust trail
  for (let i = 0; i < 32; i += 1) {
    const px = ((i * 57 + t * (biome === 'falls' ? 42 : 28) * (i % 2 ? 1 : -0.6)) % w + w) % w;
    const py = ((i * 33 - t * 32) % h + h) % h;
    ctx.fillStyle = pal.particle;
    ctx.globalAlpha = 0.42 + 0.52 * Math.sin(t * 3.4 + i);
    ctx.beginPath();
    ctx.arc(px, py, (i % 3) + 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Intro 4 elemental summoning pillars when companions awaken (0.42 -> 0.76)
  if (type === 'intro' && progress >= 0.42 && progress < 0.76) {
    const pillarColors = ['#4ade80', '#fbbf24', '#38bdf8', '#fb7185'];
    const pFade = progress < 0.65 ? 1 : Math.max(0, (0.76 - progress) / 0.11);
    pillarColors.forEach((col, idx) => {
      const px = w * (0.36 + idx * 0.072);
      const beamG = ctx.createLinearGradient(px, h * 0.2, px, h * 0.88);
      beamG.addColorStop(0, 'rgba(255,255,255,0)');
      beamG.addColorStop(0.55, col);
      beamG.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save();
      ctx.globalAlpha = 0.34 * pFade;
      ctx.fillStyle = beamG;
      ctx.fillRect(px - 10, h * 0.18, 20, h * 0.72);
      ctx.restore();
    });
  }

  // Low drifting ground mist / depth fog for atmospheric depth
  const mistGrad = ctx.createLinearGradient(0, h * 0.62, 0, h);
  mistGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
  mistGrad.addColorStop(0.7, biome === 'citadel' ? 'rgba(180, 45, 35, 0.2)' : 'rgba(215, 240, 232, 0.16)');
  mistGrad.addColorStop(1, 'rgba(8, 14, 18, 0.46)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, h * 0.62, w, h * 0.38);

  // Summon Creature Fullscreen Clash VFX, VS Clash VFX or Unlock Showcase
  if (type === 'travel') {
    drawVersusClashVfx(ctx, w, h, t, progress);
  }
  if (type === 'summon') {
    drawSummonClash(ctx, w, h, t, progress, companionId);
  }
  if (type === 'unlock') {
    drawUnlockShowcase(ctx, w, h, t, progress, companionId);
  }

  // Rescue Wedding Mandap & Glowing Ceremonial Arches (Act 2 & 3 of Queen Rescue) or Armada Lanterns (Pirate Seas)
  if (type === 'rescue' && progress > 0.32) {
    const wedFade = Math.min(1, (progress - 0.32) / 0.2);
    ctx.save();
    ctx.globalAlpha = wedFade;
    if (questId !== 'pirate-seas') {
      // Golden Royal Wedding Mandap Pillars & Floral Toran Arch
      ctx.fillStyle = 'rgba(217, 119, 6, 0.55)';
      ctx.fillRect(w * 0.28, h * 0.22, 10, h * 0.66);
      ctx.fillRect(w * 0.72 - 10, h * 0.22, 10, h * 0.66);

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.88)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.28, h * 0.24);
      ctx.quadraticCurveTo(w * 0.5, h * 0.08, w * 0.72, h * 0.24);
      ctx.stroke();

      // Glowing Marigold blossoms along the arch
      for (let g = 0; g <= 8; g += 1) {
        const gt = g / 8;
        const gx = w * (0.28 + gt * 0.44);
        const gy = h * 0.24 - Math.sin(gt * Math.PI) * (h * 0.12);
        ctx.fillStyle = g % 2 === 0 ? '#fbbf24' : '#fb7185';
        ctx.beginPath();
        ctx.arc(gx, gy, 5.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ceremonial Sacred Wedding Flame glow at center floor
      const diya = ctx.createRadialGradient(w * 0.5, h * 0.82, 2, w * 0.5, h * 0.82, 42 + Math.sin(t * 8) * 6);
      diya.addColorStop(0, 'rgba(255, 245, 190, 0.92)');
      diya.addColorStop(0.5, 'rgba(249, 115, 22, 0.42)');
      diya.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = diya;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.82, 48, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Pirate Fleet Floating Sky Lanterns rising above liberated ocean
      for (let l = 0; l < 10; l += 1) {
        const lx = w * (0.1 + l * 0.09) + Math.sin(t * 1.8 + l) * 8;
        const ly = ((h * 0.72 - t * 28 - l * 18) % (h * 0.7) + h * 0.7) % (h * 0.7);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.82)';
        ctx.fillRect(lx - 4, ly - 6, 8, 12);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
        ctx.beginPath();
        ctx.arc(lx, ly, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Rescue Fireworks + Glowing Marigold / Rose Petals
  if (type === 'rescue') {
    if (progress < 0.38) {
      for (let s = 0; s < 14; s += 1) {
        const ang = (s / 14) * Math.PI * 2 + t * 2.4;
        const rad = progress * 145;
        ctx.fillStyle = s % 2 === 0 ? 'rgba(255, 215, 95, 0.92)' : 'rgba(248, 113, 113, 0.85)';
        ctx.fillRect(w * 0.75 + Math.cos(ang) * rad, h * 0.45 + Math.sin(ang) * rad, 5, 5);
      }
    }
    if (progress > 0.32) {
      const bursts = [
        { cx: w * 0.22, cy: h * 0.25, hue: 42 },
        { cx: w * 0.78, cy: h * 0.22, hue: 14 },
        { cx: w * 0.5, cy: h * 0.17, hue: 145 },
        { cx: w * 0.36, cy: h * 0.3, hue: 196 },
      ];
      bursts.forEach((b, idx) => {
        const phase = (t * 1.35 + idx * 0.28) % 1;
        const radius = phase * Math.min(72, w * 0.18);
        for (let a = 0; a < 18; a += 1) {
          const ang = (a / 18) * Math.PI * 2;
          const x = b.cx + Math.cos(ang) * radius;
          const y = b.cy + Math.sin(ang) * radius + phase * phase * 18;
          ctx.fillStyle = `hsla(${b.hue}, 95%, 68%, ${(1 - phase).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(x, y, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      // Floating celebratory marigold petals
      for (let m = 0; m < 16; m += 1) {
        const mx = ((m * 59 + Math.sin(t * 2 + m) * 24) % w + w) % w;
        const my = ((t * 48 + m * 29) % h);
        ctx.fillStyle = m % 2 === 0 ? 'rgba(251, 191, 36, 0.75)' : 'rgba(249, 115, 22, 0.7)';
        ctx.beginPath();
        ctx.ellipse(mx, my, 4.2, 2.2, t * 2 + m, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Live Map Weather Overlay (Winter snow, Summer sun/heat, Spring blossoms, Mountain wind, Storm rain)
  drawWeatherEffect(ctx, w, h, t, weather);
}

function _ArenaDuelCanvas({ biome = 'forest', weather = 'spring', fx = '', enraged = false, koState = '', staggered = false }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const sparksRef = useRef([]);
  const strikesRef = useRef([]);
  const sizeRef = useRef({ w: 600, h: 160, dpr: 1 });

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!fx && !koState && !staggered) return;
    const rect = wrap?.getBoundingClientRect();
    const w = rect?.width || sizeRef.current.w || 600;
    const h = rect?.height || sizeRef.current.h || 160;
    const isIncoming = fx === 'lunge' || fx === 'blocked';
    const originX = isIncoming ? w * 0.16 : w * 0.84;
    const originY = h * 0.48;
    const hue = fx === 'crit' || staggered ? '#fde047' : fx === 'blocked' ? '#67e8f9' : fx === 'lunge' ? '#f87171' : '#86efac';

    if (fx) {
      strikesRef.current.push({
        kind: fx,
        life: 1,
        decay: fx === 'crit' ? 0.022 : 0.028,
        fromX: isIncoming ? w * 0.84 : w * 0.16,
        toX: originX,
        y: originY,
        color: hue,
      });
    }
    if (staggered) {
      strikesRef.current.push({
        kind: 'stagger',
        life: 1,
        decay: 0.02,
        fromX: w * 0.84,
        toX: w * 0.84,
        y: originY,
        color: '#facc15',
      });
    }

    const count = fx === 'crit' || koState === 'monster-ko' || staggered ? 44 : 26;
    const hitDir = isIncoming ? -1 : 1;
    const footY = h * 0.84;
    // Directional launch dust at attacker's feet & impact bounce sparks
    for (let d = 0; d < 7; d += 1) {
      sparksRef.current.push({
        x: (isIncoming ? w * 0.84 : w * 0.16) + (Math.random() - 0.5) * 16,
        y: footY - Math.random() * 5,
        vx: -hitDir * (0.9 + Math.random() * 2.1),
        vy: -(0.6 + Math.random() * 1.4),
        life: 1,
        decay: 0.032,
        color: 'rgba(226, 232, 240, 0.72)',
        size: 3.4 + Math.random() * 2.2,
        dust: true,
      });
    }
    for (let i = 0; i < count; i += 1) {
      const spreadAngle = (Math.random() - 0.5) * Math.PI * 1.15;
      const baseAngle = hitDir > 0 ? 0 : Math.PI;
      const ang = baseAngle + spreadAngle;
      const spd = 2.4 + Math.random() * (fx === 'crit' || koState === 'monster-ko' || staggered ? 7.2 : 4.6);
      sparksRef.current.push({
        x: originX,
        y: originY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.6,
        life: 1,
        decay: 0.02 + Math.random() * 0.018,
        color: i % 3 === 0 ? '#ffffff' : hue,
        size: 2.0 + Math.random() * 2.6,
      });
    }
  }, [fx, koState, staggered]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const dpr = Math.min(isCompactDevice() ? 1.5 : 2, window.devicePixelRatio || 1);
        sizeRef.current = { w: rect.width, h: rect.height, dpr };
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
    };
    syncSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    ro?.observe(wrap);

    const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    let inView = true;
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => { inView = Boolean(entry?.isIntersecting); }, { threshold: 0.02 })
      : null;
    io?.observe(wrap);
    let rafId = 0;
    let lastDraw = 0;

    const render = (now) => {
      if (document.hidden || !inView) {
        if (!reducedMotion) rafId = window.requestAnimationFrame(render);
        return;
      }
      const hasAction = strikesRef.current.length > 0 || sparksRef.current.length > 0;
      const mobile = isCompactDevice();
      if (mobile && !hasAction && lastDraw > 0 && (now - lastDraw) < 33) {
        if (!reducedMotion) rafId = window.requestAnimationFrame(render);
        return;
      }
      lastDraw = now;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const { w, h, dpr } = sizeRef.current;
        const t = now * 0.001;
        const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.forest;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        // Rich dark atmospheric radial vignette & volumetric rays
        drawGodRays(ctx, w, h, t * 0.75, pal.ray);

        // 2.5D Distant Horizon Mountains, Ruins & Twin Brazier Pillars
        const floorY = h * 0.72;
        ctx.save();
        ctx.fillStyle = 'rgba(2, 6, 23, 0.48)';
        ctx.beginPath();
        ctx.moveTo(0, floorY);
        const peaks = 7;
        for (let p = 0; p <= peaks; p += 1) {
          const px = (p / peaks) * w;
          const py = floorY - (p % 2 === 0 ? h * 0.14 : h * 0.28) - Math.sin(p * 1.7) * 14;
          ctx.lineTo(px, py);
        }
        ctx.lineTo(w, floorY);
        ctx.closePath();
        ctx.fill();

        // Twin stone arena pillars & flickering braziers framing hero and boss
        [w * 0.05, w * 0.95].forEach((px, pIdx) => {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
          ctx.fillRect(px - 10, floorY - h * 0.44, 20, h * 0.44);
          const flicker = 0.75 + Math.sin(t * 9 + pIdx * 2) * 0.25;
          const torchY = floorY - h * 0.44;
          const torchGlow = ctx.createRadialGradient(px, torchY, 2, px, torchY, 26 * flicker);
          torchGlow.addColorStop(0, enraged ? 'rgba(248, 113, 113, 0.85)' : 'rgba(251, 191, 36, 0.82)');
          torchGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = torchGlow;
          ctx.beginPath();
          ctx.arc(px, torchY, 26 * flicker, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();

        // Arcade battle horizon & perspective arena floor grid
        ctx.save();
        const floorGrad = ctx.createLinearGradient(0, floorY, 0, h);
        floorGrad.addColorStop(0, 'rgba(250, 204, 21, 0.16)');
        floorGrad.addColorStop(0.3, 'rgba(15, 23, 42, 0.42)');
        floorGrad.addColorStop(1, 'rgba(2, 6, 23, 0.78)');
        ctx.fillStyle = floorGrad;
        ctx.fillRect(0, floorY, w, h - floorY);

        ctx.strokeStyle = enraged ? 'rgba(248, 113, 113, 0.45)' : 'rgba(250, 204, 21, 0.34)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, floorY);
        ctx.lineTo(w, floorY);
        ctx.stroke();

        // Perspective grid lines converging to center horizon
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;
        for (let g = -5; g <= 5; g += 1) {
          ctx.beginPath();
          ctx.moveTo(w * 0.5 + g * (w * 0.055), floorY);
          ctx.lineTo(w * 0.5 + g * (w * 0.19), h);
          ctx.stroke();
        }
        // Pulsing Hero & Boss energy aura rings on floor
        const auraPulse = 1 + Math.sin(t * 4.5) * 0.08;
        const heroAura = ctx.createRadialGradient(w * 0.16, h * 0.84, 4, w * 0.16, h * 0.84, 58 * auraPulse);
        heroAura.addColorStop(0, 'rgba(74, 222, 128, 0.36)');
        heroAura.addColorStop(1, 'rgba(74, 222, 128, 0)');
        ctx.fillStyle = heroAura;
        ctx.beginPath();
        ctx.ellipse(w * 0.16, h * 0.84, 58 * auraPulse, 14, 0, 0, Math.PI * 2);
        ctx.fill();

        const bossAura = ctx.createRadialGradient(w * 0.84, h * 0.84, 4, w * 0.84, h * 0.84, 68 * auraPulse);
        bossAura.addColorStop(0, enraged ? 'rgba(239, 68, 68, 0.48)' : 'rgba(251, 191, 36, 0.35)');
        bossAura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = bossAura;
        ctx.beginPath();
        ctx.ellipse(w * 0.84, h * 0.84, 68 * auraPulse, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Ambient weather + stage particles
        drawWeatherEffect(ctx, w, h, t, weather);
        const particleCount = isCompactDevice() ? (enraged ? 14 : 6) : (enraged ? 30 : 14);
        for (let i = 0; i < particleCount; i += 1) {
          const driftX = biome === 'ocean' ? Math.sin(t * 2 + i) * 18 : Math.sin(t + i) * 9;
          const speedY = biome === 'falls' ? 58 : enraged ? -48 : -20;
          const px = ((i * 53 + driftX + t * 16) % w + w) % w;
          const py = ((i * 29 + t * speedY) % h + h) % h;
          ctx.fillStyle = enraged && i % 2 === 0 ? '#fb7185' : pal.particle;
          ctx.globalAlpha = 0.28 + 0.45 * Math.abs(Math.sin(t * 2.8 + i));
          ctx.beginPath();
          ctx.arc(px, py, (i % 3) + 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Full-lane kinetic slash beams, shockwaves & shield domes
        if (strikesRef.current.length) {
          strikesRef.current = strikesRef.current.filter((st) => {
            st.life -= st.decay;
            if (st.life <= 0) return false;
            const prog = 1 - st.life;
            ctx.save();
            ctx.globalAlpha = Math.max(0, st.life);

            if (st.kind === 'stagger') {
              const rad = prog * Math.min(w * 0.35, 130);
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 4 * st.life;
              ctx.beginPath();
              ctx.arc(st.toX, st.y, rad, 0, Math.PI * 2);
              ctx.stroke();
            } else if (st.kind === 'blocked') {
              const shieldR = 32 + prog * 28;
              ctx.strokeStyle = '#38bdf8';
              ctx.lineWidth = 4 * st.life;
              ctx.beginPath();
              ctx.arc(st.toX, st.y, shieldR, -Math.PI * 0.65, Math.PI * 0.65);
              ctx.stroke();
              ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
              ctx.fill();
            } else {
              // Hit-stop anime speedlines & twin jagged plasma beam
              const beamHead = Math.min(1, prog * 2.9);
              const beamTail = Math.max(0, beamHead - 0.48);
              const hx = st.fromX + (st.toX - st.fromX) * beamHead;
              const tx = st.fromX + (st.toX - st.fromX) * beamTail;
              const arcY = (f) => st.y - Math.sin(f * Math.PI) * 20;
              ctx.lineCap = 'round';
              ctx.strokeStyle = st.color;
              ctx.lineWidth = st.kind === 'crit' ? 14 : 9;
              ctx.beginPath();
              ctx.moveTo(tx, arcY(beamTail));
              ctx.lineTo(hx, arcY(beamHead));
              ctx.stroke();

              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = st.kind === 'crit' ? 5.5 : 3.2;
              ctx.beginPath();
              ctx.moveTo(tx, arcY(beamTail));
              ctx.lineTo(hx, arcY(beamHead));
              ctx.stroke();

              // Impact flash, ground dust wave, crescent blade arc & speedlines
              if (prog > 0.2) {
                const imp = Math.min(1, (prog - 0.2) / 0.8);
                if (prog < 0.34 && st.kind === 'crit') {
                  ctx.fillStyle = 'rgba(255, 250, 220, 0.22)';
                  ctx.fillRect(0, 0, w, h);
                }
                const r = 18 + imp * (st.kind === 'crit' ? 92 : 66);
                for (let sp = 0; sp < (st.kind === 'crit' ? 14 : 8); sp += 1) {
                  const ang = (sp / (st.kind === 'crit' ? 14 : 8)) * Math.PI * 2 + imp * 0.35;
                  ctx.strokeStyle = sp % 2 === 0 ? '#ffffff' : st.color;
                  ctx.lineWidth = st.kind === 'crit' ? 2.6 * (1 - imp * 0.5) : 1.8 * (1 - imp * 0.5);
                  ctx.beginPath();
                  ctx.moveTo(st.toX + Math.cos(ang) * (r * 0.42), st.y + Math.sin(ang) * (r * 0.42));
                  ctx.lineTo(st.toX + Math.cos(ang) * (r * 1.38), st.y + Math.sin(ang) * (r * 1.38));
                  ctx.stroke();
                }

                ctx.strokeStyle = st.color;
                ctx.lineWidth = 4 * (1 - imp);
                ctx.beginPath();
                ctx.arc(st.toX, st.y, r, 0, Math.PI * 2);
                ctx.stroke();

                // Ground elliptical shockwave under target
                ctx.beginPath();
                ctx.ellipse(st.toX, h * 0.84, r * 1.02, 12 * (1 - imp * 0.4), 0, 0, Math.PI * 2);
                ctx.stroke();

                // Sweeping curved crescent slash ribbon across target
                const span = 38 * Math.min(1, imp * 3.2);
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = st.kind === 'crit' ? 6 : 3.8;
                ctx.beginPath();
                ctx.moveTo(st.toX - span, st.y + span * 0.65);
                ctx.quadraticCurveTo(st.toX, st.y - span * 0.55, st.toX + span, st.y - span * 0.85);
                if (st.kind === 'crit') {
                  ctx.moveTo(st.toX - span * 0.9, st.y - span * 0.75);
                  ctx.quadraticCurveTo(st.toX, st.y + span * 0.5, st.toX + span * 0.95, st.y + span * 0.72);
                }
                ctx.stroke();
              }
            }
            ctx.restore();
            return true;
          });
        }

        // Live physics sparks & bouncing dust motes on impact
        if (sparksRef.current.length) {
          const floorLimit = h * 0.86;
          sparksRef.current = sparksRef.current.filter((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.dust ? -0.02 : 0.22;
            p.vx *= p.dust ? 0.93 : 0.96;
            if (!p.dust && p.y > floorLimit) {
              p.y = floorLimit;
              p.vy *= -0.45;
              p.vx *= 0.82;
            }
            p.life -= p.decay;
            if (p.life <= 0) return false;
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life);
            if (p.dust) {
              ctx.fillStyle = p.color;
              ctx.beginPath();
              ctx.arc(p.x, p.y, p.size * (1.35 - p.life * 0.3), 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.strokeStyle = p.color;
              ctx.lineWidth = p.size;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p.x - p.vx * 2.5, p.y - p.vy * 2.5);
              ctx.stroke();
            }
            ctx.restore();
            return true;
          });
        }
      }
      if (!reducedMotion) rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
    };
  }, [biome, enraged, weather]);

  return (
    <div ref={wrapRef} className="arena-duel-canvas-wrap" aria-hidden="true">
      <canvas ref={canvasRef} className="arena-duel-canvas" />
    </div>
  );
}

function _RealmMiniMap({ terrain = 'river', weather = 'spring' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = 180;
    const h = 104;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Base terrain parchment fill matching Fantasy Worlds Atlas cards
    const palettes = {
      river: ['#8da468', '#6b8749', '#538aa6'],
      monsoon: ['#427b76', '#215450', '#38bdf8'],
      ocean: ['#336c96', '#164568', '#2dd4bf'],
      eclipse: ['#a88c66', '#694f47', '#7b3f66'],
      desert: ['#dfc278', '#c79f4f', '#6b8e78'],
      frost: ['#dbe5ec', '#9cb4c4', '#4d738a'],
      city: ['#b89f82', '#7e634c', '#57738a'],
      dwarf: ['#8b7a6b', '#5b4c42', '#d97706'],
    };
    const [bg, hill, accent] = palettes[terrain] || palettes.river;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Terrain features
    ctx.fillStyle = hill;
    if (terrain === 'river') {
      for (let i = 0; i < 16; i += 1) {
        ctx.beginPath();
        ctx.arc((i * 37 + 12) % w, (i * 29 + 14) % h, 5 + (i % 3) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = accent;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(14, 18);
      ctx.bezierCurveTo(95, 16, 40, 56, 156, 52);
      ctx.bezierCurveTo(100, 74, 48, 86, 162, 92);
      ctx.stroke();
    } else if (terrain === 'monsoon') {
      for (let i = 0; i < 14; i += 1) {
        ctx.beginPath();
        ctx.arc((i * 41 + 10) % w, (i * 27 + 18) % h, 7 + (i % 3) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.4;
      for (let r = 0; r < 14; r += 1) {
        const rx = 14 + r * 12;
        const ry = 10 + (r % 3) * 22;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 12); ctx.stroke();
      }
    } else if (terrain === 'ocean') {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.8;
      for (let r = 10; r <= 34; r += 8) {
        ctx.beginPath();
        ctx.arc(w * 0.65, h * 0.54, r, 0, Math.PI * 1.6);
        ctx.stroke();
      }
      ctx.fillStyle = hill;
      for (let m = 0; m < 4; m += 1) {
        ctx.beginPath();
        ctx.arc(22 + m * 24, 24 + (m % 2) * 32, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (terrain === 'desert') {
      for (let d = 0; d < 5; d += 1) {
        ctx.beginPath();
        ctx.ellipse(25 + d * 36, 30 + (d % 2) * 35, 34, 12, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.ellipse(38, 26, 22, 12, -0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (terrain === 'frost') {
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, w * 0.22, h);
      ctx.fillStyle = hill;
      for (let m = 0; m < 6; m += 1) {
        ctx.beginPath();
        ctx.moveTo(42 + m * 24, 80 - (m % 2) * 26);
        ctx.lineTo(54 + m * 24, 52 - (m % 2) * 26);
        ctx.lineTo(66 + m * 24, 80 - (m % 2) * 26);
        ctx.closePath();
        ctx.fill();
      }
    } else if (terrain === 'city') {
      ctx.fillStyle = accent;
      ctx.fillRect(w * 0.72, 0, w * 0.28, h);
      ctx.fillStyle = hill;
      for (let b = 0; b < 22; b += 1) {
        ctx.fillRect(16 + (b % 6) * 17, 16 + Math.floor(b / 6) * 20, 10, 11);
      }
    } else if (terrain === 'dwarf') {
      ctx.fillStyle = '#483b33';
      ctx.fillRect(0, h * 0.34, w, h * 0.66);
      ctx.fillStyle = '#8cb359';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, 20, 56, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(w * 0.5, 62, 7, 0, Math.PI * 2);
      ctx.fill();
    } else {
      for (let i = 0; i < 6; i += 1) {
        ctx.beginPath();
        ctx.moveTo(16 + i * 28, 72);
        ctx.lineTo(30 + i * 28, 36 + (i % 2) * 12);
        ctx.lineTo(44 + i * 28, 72);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(146, 30, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    // Winding dashed quest trail & waypoint nodes
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(20, 78);
    ctx.quadraticCurveTo(64, 24, 98, 60);
    ctx.quadraticCurveTo(132, 86, 158, 28);
    ctx.stroke();
    ctx.setLineDash([]);

    [[20, 78], [58, 42], [98, 60], [134, 62], [158, 28]].forEach(([px, py], idx) => {
      ctx.fillStyle = idx === 4 ? '#dc2626' : '#fef08a';
      ctx.strokeStyle = '#3b2412';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(px, py, idx === 4 ? 4.2 : 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Mini vintage compass rose in bottom-left
    ctx.strokeStyle = 'rgba(40, 25, 14, 0.72)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(16, h - 15, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(16, h - 22);
    ctx.lineTo(16, h - 8);
    ctx.moveTo(9, h - 15);
    ctx.lineTo(23, h - 15);
    ctx.stroke();

    // Seasonal accent glyphs on each map card
    if (weather === 'winter') {
      ctx.fillStyle = '#ffffff';
      [[38, 22], [86, 18], [140, 26], [64, 72], [118, 78]].forEach(([sx, sy]) => {
        ctx.beginPath(); ctx.arc(sx, sy, 2, 0, Math.PI * 2); ctx.fill();
      });
    } else if (weather === 'summer') {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.92)';
      ctx.beginPath(); ctx.arc(154, 18, 9, 0, Math.PI * 2); ctx.fill();
    } else if (weather === 'spring') {
      ctx.fillStyle = 'rgba(244, 114, 182, 0.85)';
      [[42, 26], [88, 32], [134, 48], [62, 74]].forEach(([bx, by]) => {
        ctx.beginPath(); ctx.ellipse(bx, by, 3, 1.6, 0.5, 0, Math.PI * 2); ctx.fill();
      });
    } else if (weather === 'mountains') {
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.75)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(38, 24); ctx.lineTo(66, 20); ctx.moveTo(116, 18); ctx.lineTo(148, 15); ctx.stroke();
    }
  }, [terrain, weather]);

  return <canvas ref={canvasRef} className="realm-mini-canvas" width={180} height={104} aria-hidden="true" />;
}

function _ArenaMapCanvas({ progress = 0, activeStage = 0, totalStops = 7, questId = 'queen-rescue', realmTerrain = 'river', weather = 'spring' }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const mapSizeRef = useRef({ w: 720, h: 280, dpr: 1 });

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;

    const syncSize = () => {
      const rect = wrap.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const dpr = Math.min(isCompactDevice() ? 1.35 : 2, window.devicePixelRatio || 1);
        mapSizeRef.current = { w: rect.width, h: rect.height, dpr };
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
    };
    syncSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    ro?.observe(wrap);

    const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    let inView = true;
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver(([entry]) => { inView = Boolean(entry?.isIntersecting); }, { threshold: 0.02 })
      : null;
    io?.observe(wrap);
    let rafId = 0;
    let lastDraw = 0;

    const render = (now) => {
      if (document.hidden || !inView) {
        if (!reducedMotion) rafId = window.requestAnimationFrame(render);
        return;
      }
      const minGap = isCompactDevice() ? 55 : 42;
      if (lastDraw > 0 && (now - lastDraw) < minGap) {
        if (!reducedMotion) rafId = window.requestAnimationFrame(render);
        return;
      }
      lastDraw = now;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const { w, h, dpr } = mapSizeRef.current;
        const t = now * 0.001;
        const isEclipse = questId === 'eclipse-war';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        // Topographic Fantasy Atlas grid lines & parchment ink contours
        ctx.save();
        ctx.strokeStyle = isEclipse ? 'rgba(217, 179, 130, 0.12)' : 'rgba(92, 68, 38, 0.1)';
        ctx.lineWidth = 1;
        for (let gx = 48; gx < w; gx += 76) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, h);
          ctx.stroke();
        }
        for (let gy = 40; gy < h; gy += 64) {
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.lineTo(w, gy);
          ctx.stroke();
        }
        ctx.restore();

        if (isEclipse || realmTerrain === 'eclipse' || realmTerrain === 'desert' || realmTerrain === 'dwarf' || realmTerrain === 'frost' || realmTerrain === 'monsoon' || realmTerrain === 'ocean') {
          // Topographic mountain chains, desert dunes, & winding river cartography
          ctx.save();
          // River ribbon
          ctx.strokeStyle = realmTerrain === 'frost' ? 'rgba(125, 211, 252, 0.25)' : 'rgba(56, 145, 178, 0.22)';
          ctx.lineWidth = 14;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(0, h * 0.78);
          ctx.bezierCurveTo(w * 0.28, h * 0.45, w * 0.6, h * 0.86, w, h * 0.34);
          ctx.stroke();

          // Mountain peaks along the horizon
          ctx.fillStyle = isEclipse ? 'rgba(88, 68, 92, 0.22)' : 'rgba(120, 88, 56, 0.16)';
          for (let m = 0; m < 8; m += 1) {
            const mx = m * (w / 7) + 18;
            const mh = 26 + (m % 3) * 14;
            ctx.beginPath();
            ctx.moveTo(mx - 28, h * 0.32);
            ctx.lineTo(mx, h * 0.32 - mh);
            ctx.lineTo(mx + 28, h * 0.32);
            ctx.closePath();
            ctx.fill();
          }

          // Shimmering Eclipse / Sandstorm embers
          for (let i = 0; i < 20; i += 1) {
            const sx = ((i * 81 + t * 14) % w);
            const sy = (i * 43 + 15) % h;
            ctx.fillStyle = isEclipse ? 'rgba(251, 191, 36, 0.42)' : 'rgba(253, 224, 71, 0.45)';
            ctx.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t * 2.2 + i));
            ctx.beginPath();
            ctx.arc(sx, sy, (i % 2) + 1.3, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          ctx.globalAlpha = 1;
        } else {
          // Animated emerald valley contours, drifting mist & golden fireflies
          ctx.save();
          ctx.strokeStyle = 'rgba(118, 148, 102, 0.18)';
          ctx.lineWidth = 1.3;
          for (let r = 0; r < 3; r += 1) {
            ctx.beginPath();
            ctx.ellipse(w * (0.16 + r * 0.34), h * (0.72 - r * 0.14), w * 0.22 + Math.sin(t + r) * 6, h * 0.34, 0.12 * r, 0, Math.PI * 2);
            ctx.stroke();
          }
          // Drifting jungle clouds
          for (let c = 0; c < 3; c += 1) {
            const cx = ((t * 16 + c * (w * 0.38)) % (w + 140)) - 70;
            const cy = h * (0.16 + c * 0.1);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
            ctx.beginPath();
            ctx.ellipse(cx, cy, 44, 12, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();

          // Ocean shimmer zone in center-right (Falls / Sagara Makara region)
          const seaX = w * 0.48;
          const seaW = w * 0.28;
          for (let i = 0; i < 5; i += 1) {
            const wy = h * (0.42 + i * 0.1);
            const wx = seaX + Math.sin(t * 2.1 + i) * 12;
            ctx.fillStyle = 'rgba(72, 184, 204, 0.2)';
            ctx.fillRect(wx, wy, seaW * (0.58 - i * 0.08), 2.8);
          }

          // Rising forest fireflies
          for (let f = 0; f < 16; f += 1) {
            const fx = ((f * 67 + Math.sin(t * 1.4 + f) * 18) % w + w) % w;
            const fy = h - ((t * 18 + f * 31) % h);
            ctx.fillStyle = 'rgba(253, 224, 71, 0.55)';
            ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * 3 + f));
            ctx.beginPath();
            ctx.arc(fx, fy, (f % 2) + 1.2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }

        // Gliding birds across upper expedition sky
        ctx.save();
        ctx.strokeStyle = isEclipse ? 'rgba(253, 224, 71, 0.55)' : 'rgba(72, 102, 74, 0.5)';
        ctx.lineWidth = 1.6;
        for (let b = 0; b < 5; b += 1) {
          const bx = ((b * (w * 0.22) + t * 28) % (w + 40)) - 20;
          const by = h * (0.11 + (b % 2) * 0.08) + Math.sin(t * 2.8 + b) * 5;
          const flap = Math.sin(t * 6.0 + b) * 3.5;
          ctx.beginPath();
          ctx.moveTo(bx - 7, by + flap);
          ctx.quadraticCurveTo(bx - 2, by - 3.5, bx, by);
          ctx.quadraticCurveTo(bx + 2, by - 3.5, bx + 7, by + flap);
          ctx.stroke();
        }
        ctx.restore();

        // Swirling danger vortex + embers behind final frontier boss
        if (progress < totalStops) {
          const emberX = w * 0.89;
          ctx.save();
          ctx.translate(emberX, h * 0.45);
          ctx.rotate(t * 1.2);
          ctx.strokeStyle = isEclipse ? 'rgba(192, 132, 252, 0.38)' : 'rgba(249, 115, 22, 0.28)';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(0, 0, 26, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          for (let e = 0; e < 16; e += 1) {
            const ex = emberX + Math.sin(t * 2.4 + e * 1.3) * 32;
            const ey = h - ((t * (30 + (e % 3) * 12) + e * 22) % (h * 0.78));
            ctx.fillStyle = isEclipse
              ? (e % 2 === 0 ? 'rgba(192, 132, 252, 0.65)' : 'rgba(251, 191, 36, 0.55)')
              : (e % 2 === 0 ? 'rgba(249, 115, 22, 0.55)' : 'rgba(253, 224, 71, 0.52)');
            ctx.beginPath();
            ctx.arc(ex, ey, (e % 2) + 1.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Triple racing expedition route pulse orbs traveling toward activeStage
        const ratio = Math.min(1, Math.max(0.08, (activeStage + 0.5) / totalStops));
        for (let p = 0; p < 3; p += 1) {
          const prog = ((t * 0.26 + p * 0.33) % ratio);
          const pulseX = w * (0.06 + prog * 0.84);
          const pulseY = h * 0.55 + Math.sin(pulseX * 0.025) * 15;
          const glow = ctx.createRadialGradient(pulseX, pulseY, 1, pulseX, pulseY, 16);
          glow.addColorStop(0, isEclipse ? 'rgba(250, 204, 21, 0.92)' : 'rgba(255, 232, 130, 0.88)');
          glow.addColorStop(1, 'rgba(255, 232, 130, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(pulseX, pulseY, 16, 0, Math.PI * 2);
          ctx.fill();
        }

        // Render active map Weather Layer (Winter snow, Summer sun/mirage, Spring cherry petals, Mountain wind, Monsoon rain)
        drawWeatherEffect(ctx, w, h, t, weather);
      }
      if (!reducedMotion) rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
    };
  }, [progress, activeStage, totalStops, questId, realmTerrain, weather]);

  return (
    <div ref={wrapRef} className="arena-map-canvas-wrap" aria-hidden="true">
      <canvas ref={canvasRef} className="arena-map-canvas" />
    </div>
  );
}

export const ArenaDuelCanvas = memo(_ArenaDuelCanvas);
export const RealmMiniMap = memo(_RealmMiniMap);
export const ArenaMapCanvas = memo(_ArenaMapCanvas);

export default function ArenaVideoCutscene({
  type = 'intro',
  questId = 'queen-rescue',
  realmTerrain = 'river',
  relicKind = 'royal-queen',
  finalBossBiome = 'citadel',
  heroId = 'king',
  guardian,
  companion = null,
  impactLabel = '',
  trackLabel = '',
  heroName = 'KING HERO',
  stageNum = 1,
  stageName = '',
  modeTitle = 'Arcade Ladder',
  weather = 'spring',
  mapStory = null,
  soundEnabled = true,
  onToggleSound,
  onComplete,
  onClose,
}) {
  const duration = DURATION_MS[type] || 5000;
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(true);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const elapsedRef = useRef(0);
  const doneRef = useRef(false);
  const roarPlayedRef = useRef(false);
  const summonPlayedRef = useRef(false);
  const impactPlayedRef = useRef(false);
  const travelSlashRef = useRef(false);

  const biome = type === 'overview'
    ? (progress < 0.34 ? 'island' : progress < 0.68 ? 'eclipse' : 'forest')
    : type === 'intro' ? finalBossBiome : type === 'rescue' ? (finalBossBiome || 'island') : (guardian?.biome || 'forest');
  const musicTheme = type === 'intro' || type === 'overview' ? 'intro' : type === 'rescue' ? 'rescue' : biome;
  const companionId = companion?.id || 'wolf';

  useEffect(() => {
    doneRef.current = false;
    roarPlayedRef.current = false;
    summonPlayedRef.current = false;
    impactPlayedRef.current = false;
    travelSlashRef.current = false;
    elapsedRef.current = 0;
    setProgress(0);
    setPlaying(true);
    unlockArenaAudio();
    if (type === 'rescue') {
      playArenaSound('victory', soundEnabled);
      speakArenaAnnounce(relicKind === 'royal-queen' ? 'Victory! King marries Queen Seraphina!' : relicKind === 'princess-rescue' ? 'Victory! Princess Ananya is saved!' : 'Realm restored! Victory!', soundEnabled);
    } else if (type === 'unlock') playArenaSound('summon', soundEnabled);
    else if (type === 'travel') {
      playArenaSound('vs', soundEnabled);
      speakArenaAnnounce(`${heroName} versus ${guardian?.name || 'Asur'}!`, soundEnabled);
    } else if (type === 'summon') {
      playArenaSound('summon', soundEnabled);
      playArenaSound(`summon-${companionId}`, soundEnabled);
      speakArenaAnnounce(`${companion?.name || 'Spirit Ally'}, unleash spirit strike!`, soundEnabled);
    } else if (type === 'overview') {
      playArenaSound('powerup', soundEnabled);
      speakArenaAnnounce('Welcome to Skill Up Arena! Choose any unlocked hero and conquer all seven weather arenas!', soundEnabled);
    } else if (type === 'intro') {
      playArenaSound('powerup', soundEnabled);
      speakArenaAnnounce(mapStory?.tag ? `${mapStory.tag}. Prepare for battle!` : 'Prepare for battle!', soundEnabled);
    } else playArenaSound('powerup', soundEnabled);
    return () => {
      try { if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel(); } catch { /* ignore */ }
    };
  }, [type, guardian?.name, companionId]);

  useEffect(() => {
    if (playing && soundEnabled) startArenaMusic(musicTheme, true);
    else stopArenaMusic();
    return () => stopArenaMusic();
  }, [playing, soundEnabled, musicTheme]);

  const stageSizeRef = useRef({ w: 760, h: 270, dpr: 1 });

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas || typeof ResizeObserver === 'undefined') return undefined;
    const syncSize = () => {
      const rect = stage.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const dpr = Math.min(isCompactDevice() ? 1.5 : 2, window.devicePixelRatio || 1);
        stageSizeRef.current = { w: rect.width, h: rect.height, dpr };
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let lastUiSync = 0;

    const step = (now) => {
      if (document.hidden) {
        lastTs = now;
        rafId = window.requestAnimationFrame(step);
        return;
      }
      const dt = Math.min(80, now - lastTs);
      lastTs = now;
      if (playing && !doneRef.current) {
        elapsedRef.current = Math.min(duration, elapsedRef.current + dt);
      }
      const p = elapsedRef.current / duration;
      if (p >= 1 || !isCompactDevice() || (now - lastUiSync) >= 33) {
        lastUiSync = now;
        setProgress(p);
      }

      if (type === 'intro' && p >= 0.14 && !roarPlayedRef.current) {
        roarPlayedRef.current = true;
        playArenaSound('dragon', soundEnabled);
      }
      if (type === 'intro' && p >= 0.42 && !summonPlayedRef.current) {
        summonPlayedRef.current = true;
        playArenaSound('summon', soundEnabled);
      }
      if (type === 'unlock' && p >= 0.42 && !impactPlayedRef.current) {
        impactPlayedRef.current = true;
        playArenaSound('victory', soundEnabled);
      }
      if (type === 'summon' && p >= 0.62 && !impactPlayedRef.current) {
        impactPlayedRef.current = true;
        playArenaSound(companionId === 'dolphin' ? 'blocked' : companionId === 'garuda' ? 'hit' : 'crit', soundEnabled);
      }
      if (type === 'travel' && p >= 0.68 && !travelSlashRef.current) {
        travelSlashRef.current = true;
        playArenaSound('hit', soundEnabled);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const { w, h, dpr } = stageSizeRef.current;
          const shaking =
            (type === 'intro' && p >= 0.14 && p <= 0.24)
            || (type === 'travel' && p >= 0.66 && p <= 0.82)
            || (type === 'summon' && p >= 0.62 && p <= 0.78);
          const sx = shaking ? (Math.sin(now * 0.09) * 5) : 0;
          const sy = shaking ? (Math.cos(now * 0.11) * 4) : 0;
          ctx.setTransform(dpr, 0, 0, dpr, sx * dpr, sy * dpr);
          drawBiomeScene(ctx, w, h, now * 0.001, biome, type, p, companionId, questId, weather);
        }
      }

      if (p >= 1 && !doneRef.current && (type === 'travel' || type === 'summon' || type === 'overview')) {
        doneRef.current = true;
        onComplete?.();
        return;
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [playing, duration, biome, type, companionId, questId, weather, soundEnabled, onComplete]);

  const replay = () => {
    unlockArenaAudio();
    doneRef.current = false;
    roarPlayedRef.current = false;
    summonPlayedRef.current = false;
    impactPlayedRef.current = false;
    travelSlashRef.current = false;
    travelSlashRef.current = false;
    elapsedRef.current = 0;
    setProgress(0);
    setPlaying(true);
  };

  // Intro Scene 1 choreography: Dragon swoops down (0->0.16), grabs Queen (0.16->0.42), carries her to Citadel!
  const swoopT = Math.min(1, progress / 0.16);
  const carryT = Math.max(0, Math.min(1, (progress - 0.16) / 0.26));
  const dragonLeft = progress < 0.16
    ? 78 - swoopT * 34
    : progress < 0.42
      ? 44 + carryT * 32
      : 74 + Math.sin(progress * 10) * 2;
  const dragonTop = progress < 0.16
    ? 6 + swoopT * 26
    : progress < 0.42
      ? 32 - carryT * 18
      : 14 + Math.cos(progress * 10) * 3;
  const queenLeft = progress < 0.16
    ? 44
    : progress < 0.42
      ? 44 + carryT * 32
      : 76;
  const queenBottom = progress < 0.16
    ? 26
    : progress < 0.42
      ? 26 + carryT * 28
      : 54;

  let sceneTitle = '';
  let caption = '';
  let eyebrow = '';

  if (type === 'overview') {
    if (progress < 0.34) {
      eyebrow = 'SKILL UP ARENA GUIDE · PART 1 / 3 · HOW TO PLAY & 7 HEROES';
      sceneTitle = 'Pick Any Unlocked Hero, Solve Degree MCQs & Break Asurs!';
      caption = `Each correct ${trackLabel || 'degree'} strike breaks Asur armor. All 7 Warriors (Arav, Seraphina, Kavach, Vanraj, Ananya, Rudra & Aria) unlock immediately with unique Special Arts!`;
    } else if (progress < 0.68) {
      eyebrow = 'SKILL UP ARENA GUIDE · PART 2 / 3 · ALL 7 WEATHER ARENAS';
      sceneTitle = 'Battle Through 7 Weather Realms · Every Path Fits Its Climate!';
      caption = '1. Spring Blossom Queen Marriage · 2. Summer Desert Senapati Coup · 3. Monsoon Vanrakshasur · 4. Blizzard Daughter Rescue · 5. Volcanic Rival Friend · 6. Ocean Cyclone · 7. Void Eclipse!';
    } else {
      eyebrow = 'SKILL UP ARENA GUIDE · PART 3 / 3 · SUMMONS & MAP REWARDS';
      sceneTitle = 'Unleash 6 Evolved Spirit Summons & Claim Unique Arena Treasures!';
      caption = 'Call Vanya, Garuda, Nila, Agni, Vajra & Sagara in combat cutscenes, rescue Queen Seraphina & Princess Ananya, earn distinct Relics, and unlock Three Final Endings!';
    }
  } else if (type === 'intro') {
    if (mapStory) {
      if (progress < 0.42) {
        eyebrow = `${mapStory.tag} · ACT 1 / 3 · ${mapStory.weatherLabel}`;
        sceneTitle = progress < 0.16 ? mapStory.introAct1Title : mapStory.introAct1Rise;
        caption = mapStory.introAct1Caption;
      } else if (progress < 0.74) {
        eyebrow = `${mapStory.tag} · ACT 2 / 3 · SPIRIT ALLIES RALLY`;
        sceneTitle = mapStory.introAct2Title;
        caption = mapStory.introAct2Caption;
      } else {
        eyebrow = `ACT 3 / 3 · STAGE ${stageNum}: ${(guardian?.place || mapStory.title).toUpperCase()}`;
        sceneTitle = `Next Duel: ${heroName} VS ${guardian?.name || 'Stage Boss'}`;
        caption = `${guardian?.title || mapStory.title} — solve your ${trackLabel} trials in ${modeTitle}.`;
      }
    } else if (questId === 'eclipse-war') {
      if (progress < 0.42) {
        eyebrow = 'ECLIPSE INVASION · ACT 1 / 3';
        sceneTitle = progress < 0.16 ? 'Emperor Vaitar’s Eclipse darkens all six Fantasy Worlds!' : 'Six Crown Seals shattered across Desert, Forge, Frost & River!';
        caption = 'General Kaelen betrayed the citadel — reclaim every realm seal and challenge the Eclipse Overlord.';
      } else if (progress < 0.74) {
        eyebrow = 'ECLIPSE INVASION · ACT 2 / 3';
        sceneTitle = 'Six Elemental Spirit Allies unite beneath the Royal Banner!';
        caption = 'Defeat realm commanders along the Fantasy Atlas to awaken each guardian creature’s summon strike.';
      } else {
        eyebrow = `ACT 3 / 3 · STAGE ${stageNum}: ${(guardian?.place || 'DESERT CROSSING').toUpperCase()}`;
        sceneTitle = `Next Duel: ${heroName} VS ${guardian?.name || 'Scorch-Wurm Vritra'}`;
        caption = `${guardian?.title || 'Desert Crossing'} — solve your ${trackLabel} trials in ${modeTitle} to shatter Vaitar’s blockade.`;
      }
    } else if (progress < 0.42) {
      eyebrow = 'SCENE 1 / 3 · DRAGON TAKES THE QUEEN';
      sceneTitle = progress < 0.16 ? 'Mahashesh descends upon the royal palace!' : 'The Dragon seizes the Queen and flies to Rajkumari Durg!';
      caption = 'As the King rushes forward, Mahashesh lifts the Queen in sky-fire chains beyond the wild frontier.';
    } else if (progress < 0.74) {
      eyebrow = 'SCENE 2 / 3 · SPIRIT CREATURES RALLY';
      sceneTitle = 'Six legendary Spirit Allies pledge their strength to the King!';
      caption = 'Defeat bosses along the Quest Road to unlock and command every elemental guardian creature.';
    } else {
      eyebrow = `SCENE 3 / 3 · STAGE ${stageNum}: ${(guardian?.place || 'THE FRONTIER').toUpperCase()}`;
      sceneTitle = `Next Duel: ${heroName} VS ${guardian?.name || 'Banraksh'}`;
      caption = `Solve your ${trackLabel} trials to shatter ${guardian?.name || 'the guardian'}’s defense.`;
    }
  } else if (type === 'travel') {
    eyebrow = `STAGE ${stageNum} · ${(stageName || guardian?.place || 'ARENA').toUpperCase()} · ${modeTitle.toUpperCase()}`;
    sceneTitle = progress < 0.56
      ? `${heroName} VS ${guardian?.name || 'Guardian'} — Fighters Entering Stage!`
      : `CLASH AT ${(stageName || guardian?.place || 'BATTLEGROUND').toUpperCase()} · READY FIGHT!`;
    caption = guardian?.lore || `Shatter ${guardian?.name || 'the boss'}’s guard with accurate ${trackLabel} strikes!`;
  } else if (type === 'unlock') {
    if (progress < 0.42) {
      eyebrow = 'DEFEATED GUARDIAN SEAL SHATTERED!';
      sceneTitle = `A dormant spirit emerges from ${guardian?.name || 'the fallen guardian'}’s core...`;
      caption = 'Victory awakens a fierce elemental spirit ally ready to fight beside you in future battles.';
    } else {
      eyebrow = '★ NEW POWER-UP CREATURE UNLOCKED! ★';
      sceneTitle = `${companion?.name || 'Spirit Ally'} — ${companion?.role || 'Elemental Partner'} joined your team!`;
      caption = `Special Summon Move: ${companion?.effect || 'Elemental finisher power-up'}. Use it once per expedition!`;
    }
  } else if (type === 'summon') {
    if (progress < 0.34) {
      eyebrow = `GRAND SUMMON SEAL · ${(companion?.name || 'SPIRIT ALLY').toUpperCase()}`;
      sceneTitle = `${heroName} channels ancient Spirit Energy — ${companion?.name || 'Guardian'} awakens!`;
      caption = `${companion?.role || 'Elemental Ally'} erupts from the golden rune circle: ${companion?.effect || 'Massive surge!'}`;
    } else if (progress < 0.66) {
      eyebrow = `${(companion?.role || 'ELEMENTAL FURY').toUpperCase()} UNLEASHED`;
      sceneTitle = companionId === 'dolphin'
        ? `${companion?.name || 'Nila'} weaves an unbreakable Aqua Aegis & heals +1 Heart!`
        : `${companion?.name || 'Vanya'} & ${heroName} unleash a synchronized twin assault!`;
      caption = `${guardian?.name || 'The boss'} staggers under the full-screen elemental storm!`;
    } else {
      eyebrow = 'ULTIMATE SUMMON IMPACT · MOMENTUM CAPTURED';
      sceneTitle = impactLabel || `${companion?.name || 'Spirit Ally'} strikes true!`;
      caption = `Shields & fury synchronized — returning to stage combat!`;
    }
  } else {
    if (mapStory) {
      if (progress < 0.32) {
        eyebrow = `FINALE · ACT 1 / 3 · ${(guardian?.name || 'FINAL BOSS').toUpperCase()} FALLS`;
        sceneTitle = mapStory.finaleAct1Title;
        caption = mapStory.finaleAct1Caption;
      } else if (progress < 0.66) {
        eyebrow = `FINALE · ACT 2 / 3 · ${mapStory.finaleAct2Tag}`;
        sceneTitle = mapStory.finaleAct2Title;
        caption = mapStory.finaleAct2Caption;
      } else {
        eyebrow = `FINALE · ACT 3 / 3 · ${mapStory.finaleAct3Tag}`;
        sceneTitle = mapStory.finaleAct3Title;
        caption = mapStory.finaleAct3Caption;
      }
    } else if (questId === 'eclipse-war') {
      if (progress < 0.32) {
        eyebrow = 'FINALE · ACT 1 / 3 · ECLIPSE SHATTERED';
        sceneTitle = 'Emperor Vaitar falls & darkness clears from every Kingdom!';
        caption = 'All six Crown Seals snap back into alignment as sunlight floods the Obsidian Spire.';
      } else if (progress < 0.66) {
        eyebrow = 'FINALE · ACT 2 / 3 · REALMS REUNITED';
        sceneTitle = 'Desert, Dwarvish Forges, Frostwatch & Big River ignite in celebration!';
        caption = 'The Queen & loyal captains greet the victorious King atop the restored Citadels.';
      } else {
        eyebrow = 'FINALE · ACT 3 / 3 · GRAND CORONATION!';
        sceneTitle = 'Long Live the Sovereign of the Fantasy Realms!';
        caption = 'Golden fireworks light the sky above Kimble City with all 6 Spirit Allies saluting your triumph!';
      }
    } else if (progress < 0.32) {
      eyebrow = 'FINALE · ACT 1 / 3 · MAHASHESH FALLS';
      sceneTitle = 'The sky dragon’s crimson chains shatter — the Queen is saved!';
      caption = 'Your mastery brings Mahashesh down atop Rajkumari Durg as the dawn bell rings.';
    } else if (progress < 0.66) {
      eyebrow = 'FINALE · ACT 2 / 3 · SHAHI VARMALA CEREMONY';
      sceneTitle = 'Under golden wedding arches, the King & Queen exchange garlands!';
      caption = 'Sacred flames shimmer and marigold petals rain down as the royal couple stands united.';
    } else {
      eyebrow = 'FINALE · ACT 3 / 3 · KING MARRIES QUEEN · VIJAY UTSAV!';
      sceneTitle = 'The King marries the Queen amidst royal fireworks!';
      caption = 'All 6 Spirit Allies soar above the wedding mandap as the kingdom celebrates your victory!';
    }
  }

  // Summon leap trajectory (left 18% -> right 60% for strikers, or guarding front at 26% for dolphin)
  const chargeT = Math.max(0, Math.min(1, (progress - 0.28) / 0.36));
  const compLeft = companionId === 'dolphin'
    ? 17 + Math.sin(chargeT * Math.PI) * 14
    : 18 + chargeT * 42;
  const compBottom = companionId === 'garuda'
    ? 26 + Math.sin(chargeT * Math.PI) * 30
    : companionId === 'phoenix'
      ? 24 + Math.sin(chargeT * Math.PI) * 24
      : 22 + Math.sin(chargeT * Math.PI) * 16;
  const summonImpacted = type === 'summon' && progress >= 0.62;
  const isShaking = summonImpacted || (type === 'travel' && progress >= 0.62 && progress <= 0.85) || (type === 'intro' && progress >= 0.16 && progress <= 0.42) || (type === 'unlock' && progress >= 0.4 && progress <= 0.58);
  const isMarriageQuest = relicKind === 'royal-queen';
  const isDaughterQuest = relicKind === 'princess-rescue';
  const isRoyalQuest = isMarriageQuest;
  const stageCallout = type === 'overview'
    ? (progress < 0.34 ? '⚔️ 1. ANSWER MCQs · 7 UNLOCKED HEROES' : progress < 0.68 ? '🌦️ 2. TOUR ALL 7 WEATHER ARENAS' : '🏆 3. 6 SPIRIT SUMMONS · REAL REWARDS')
    : type === 'intro'
      ? (progress < 0.42 ? (mapStory?.introCallout || (isMarriageQuest ? '👑 RESCUE QUEEN SERAPHINA!' : '⚠️ REALM CRISIS!')) : progress < 0.74 ? '⚡ SPIRIT PACT!' : `⚔️ ${heroName} VS ${guardian?.name?.toUpperCase() || 'BOSS'}`)
      : type === 'travel'
        ? (progress > 0.56 ? `⚡ CLASH! ROUND 1` : `STAGE ${stageNum} · ${stageName?.toUpperCase() || guardian?.place || 'BATTLEGROUND'}`)
        : type === 'rescue'
          ? (progress < 0.32 ? '💥 FINAL K.O.!' : isMarriageQuest ? (progress < 0.66 ? '💐 SHAHI VARMALA!' : '💍 KING MARRIES QUEEN!') : isDaughterQuest ? (progress < 0.66 ? '❄️ CAGE SHATTERS!' : '👨‍👩‍👧 DAUGHTER SAVED!') : (progress < 0.66 ? (mapStory?.finaleMidCallout || '✨ RELIC AWAKENED!') : (mapStory?.finaleEndCallout || '🏆 REALM RESTORED!')))
          : '';

  return (
    <div className="arena-video-overlay is-fullscreen" role="dialog" aria-modal="true" aria-labelledby="arena-video-title">
      <section className={`arena-video-card is-fullscreen-card type-${type} biome-${biome}`}>
        <div ref={stageRef} className={`arena-video-stage ${summonImpacted ? 'summon-impact' : ''} ${isShaking ? 'cutscene-camera-shake' : ''}`}>
          <canvas
            ref={canvasRef}
            width={1120}
            height={380}
            className="arena-video-canvas"
            style={{ transform: `scale(${(1 + easeInOutSine(progress) * 0.08).toFixed(3)})` }}
          />

          {/* Cinematic letterbox bars & vignette */}
          <div className="cinema-letterbox-bar top" aria-hidden="true" />
          <div className="cinema-letterbox-bar bottom" aria-hidden="true" />
          <div className="arena-video-vignette" aria-hidden="true" />
          {stageCallout && <div className="cutscene-stage-callout" aria-hidden="true">{stageCallout}</div>}

          {/* King VS Next Boss Arcade Nameplates & Stage Matchup Overlay */}
          {type === 'travel' && (
            <div className="vs-matchup-plates" aria-hidden="true">
              <div className="vs-fighter-banner hero-side">
                <small>CHALLENGER</small>
                <b>{heroName}</b>
              </div>
              <div className="vs-center-crest">
                <span>VS</span>
              </div>
              <div className="vs-fighter-banner boss-side">
                <small>{guardian?.element?.toUpperCase() || 'STAGE BOSS'}</small>
                <b>{guardian?.name?.toUpperCase() || 'GUARDIAN'}</b>
              </div>
            </div>
          )}

          {/* Animated SVG Actors Layer */}
          <div className="arena-video-actors" aria-hidden="true">
            {type === 'overview' && (
              <div className="actor-overview-showcase">
                {progress < 0.34 ? (
                  <div className="overview-relic-strip">
                    <div className="overview-orbit-badge"><PlayableHeroSvg heroId="king" size={54} /></div>
                    <div className="overview-orbit-badge"><PlayableHeroSvg heroId="queen" size={54} /></div>
                    <div className="overview-orbit-badge"><PlayableHeroSvg heroId="guardian" size={54} /></div>
                    <div className="overview-orbit-badge"><PlayableHeroSvg heroId="ranger" size={54} /></div>
                    <div className="overview-orbit-badge"><PlayableHeroSvg heroId="princess" size={54} /></div>
                    <div className="overview-orbit-badge"><PlayableHeroSvg heroId="assassin" size={54} /></div>
                    <div className="overview-orbit-badge"><PlayableHeroSvg heroId="mage" size={54} /></div>
                  </div>
                ) : progress < 0.68 ? (
                  <>
                    <div className="overview-7-arenas-strip">
                      <div className="overview-7-arena-pill"><b>1 · 🌸 Spring</b><span>Queen Marriage</span></div>
                      <div className="overview-7-arena-pill"><b>2 · ☀️ Summer</b><span>Senapati Coup</span></div>
                      <div className="overview-7-arena-pill"><b>3 · 🌧️ Monsoon</b><span>Vanrakshasur</span></div>
                      <div className="overview-7-arena-pill"><b>4 · ❄️ Winter</b><span>Save Daughter</span></div>
                      <div className="overview-7-arena-pill"><b>5 · 🌋 Volcano</b><span>Rival Friend</span></div>
                      <div className="overview-7-arena-pill"><b>6 · 🌊 Cyclone</b><span>Samudrasur</span></div>
                      <div className="overview-7-arena-pill"><b>7 · 🌑 Eclipse</b><span>Shunyasur War</span></div>
                    </div>
                    <div className="actor-companions-row" style={{ left: '50%', transform: 'translateX(-50%)', bottom: '18%' }}>
                      <BossMonsterSvg biome="forest" bossName="Bandhanasur" size={48} />
                      <BossMonsterSvg biome="desert" bossName="Senapati Kalidhwaj" size={48} />
                      <BossMonsterSvg biome="monsoon" bossName="Vanrakshasur" size={50} />
                      <BossMonsterSvg biome="frost" bossName="Himasur" size={48} />
                      <BossMonsterSvg biome="dwarf" bossName="Kaalveer" size={48} />
                      <BossMonsterSvg biome="ocean" bossName="Samudrasur" size={48} />
                      <BossMonsterSvg biome="eclipse" bossName="Shunyasur" questId="eclipse-war" size={54} />
                    </div>
                  </>
                ) : (
                  <div className="actor-companions-row" style={{ left: '50%', transform: 'translateX(-50%)', gap: '8px' }}>
                    <RoyalMarriageSvg size={64} />
                    <DaughterRescueSvg size={64} />
                    <RealmRelicSvg kind="emerald-bow" size={54} />
                    <RealmRelicSvg kind="valoria-heart" size={54} />
                    <CompanionSvg id="wolf" size={42} className="cutscene-bounce-1" />
                    <CompanionSvg id="garuda" size={42} className="cutscene-bounce-2" />
                    <CompanionSvg id="dolphin" size={42} className="cutscene-bounce-3" />
                    <CompanionSvg id="phoenix" size={42} className="cutscene-bounce-4" />
                    <CompanionSvg id="vajra" size={40} className="cutscene-bounce-1" />
                    <CompanionSvg id="leviathan" size={40} className="cutscene-bounce-2" />
                    <CompanionSvg id="surya" size={40} className="cutscene-bounce-3" />
                  </div>
                )}
              </div>
            )}

            {type === 'intro' && (() => {
              const stepT = easeInOutSine(Math.min(progress, 0.88) / 0.88);
              const walkY = progress < 0.85 ? Math.abs(Math.sin(progress * 26)) * 5 : 0;
              return (
                <>
                  <div className={`actor-king ${progress > 0.4 ? 'focused' : ''}`} style={{ left: `${6 + stepT * 20}%`, transform: `translateY(${-walkY}px)` }}>
                    <PlayableHeroSvg heroId={heroId} size={94} />
                  </div>
                {progress >= 0.42 && (
                  <div className="actor-companions-row">
                    <CompanionSvg id="wolf" size={44} className="cutscene-bounce-1" />
                    <CompanionSvg id="garuda" size={46} className="cutscene-bounce-2" />
                    <CompanionSvg id="dolphin" size={44} className="cutscene-bounce-3" />
                    <CompanionSvg id="phoenix" size={46} className="cutscene-bounce-4" />
                    <CompanionSvg id="vajra" size={46} className="cutscene-bounce-1" />
                    <CompanionSvg id="leviathan" size={44} className="cutscene-bounce-2" />
                    <CompanionSvg id="surya" size={44} className="cutscene-bounce-3" />
                  </div>
                )}
                <div
                  className="actor-queen-captive"
                  style={{ left: `${queenLeft}%`, bottom: `${queenBottom}%`, top: 'auto', opacity: progress < 0.78 ? 1 : 0.45 }}
                >
                  {isMarriageQuest ? <QueenSvg size={72} /> : isDaughterQuest ? <DaughterRescueSvg size={76} /> : <RealmRelicSvg kind={relicKind} size={74} />}
                  {progress >= 0.16 && <span className="captive-rings" />}
                </div>
                <div className={`actor-boss-swoop ${progress >= 0.14 && progress < 0.44 ? 'roaring' : ''}`} style={{ left: `${dragonLeft}%`, top: `${dragonTop}%`, right: 'auto' }}>
                  <BossMonsterSvg biome={finalBossBiome} stageIndex={6} bossName={guardian?.name || ''} questId={questId} size={108} />
                </div>
                </>
              );
            })()}

            {type === 'travel' && (() => {
              const approachT = easeInOutSine(Math.min(1, progress / 0.56));
              const clashBurst = progress >= 0.7 ? Math.sin(Math.min(1, (progress - 0.7) / 0.3) * Math.PI) : 0;
              const strideY = progress < 0.56 ? Math.abs(Math.sin(progress * 20)) * 7 : clashBurst * 10;
              return (
                <>
                  <div
                    className={`actor-travel-party ${progress > 0.68 ? 'clashing' : ''}`}
                    style={{
                      left: `${8 + approachT * 26 + clashBurst * 6}%`,
                      transform: `translateY(${-strideY}px) rotate(${progress < 0.56 ? 3 : clashBurst * 7}deg)`,
                    }}
                  >
                    <PlayableHeroSvg heroId={heroId} size={108} />
                    <CompanionSvg id={biome === 'ocean' || biome === 'cave-water' || biome === 'frost' ? 'dolphin' : biome === 'cave' ? 'garuda' : biome === 'island' || biome === 'desert' ? 'phoenix' : biome === 'citadel' || biome === 'eclipse' ? 'leviathan' : 'wolf'} size={62} className="cutscene-bounce-2" />
                  </div>
                  <div
                    className={`actor-travel-boss ${progress > 0.68 ? 'clashing' : ''}`}
                    style={{
                      right: `${8 + approachT * 11 + clashBurst * 5}%`,
                      transform: `translateY(${-clashBurst * 6}px) rotate(${clashBurst * -6}deg)`,
                    }}
                  >
                    <BossMonsterSvg biome={biome} stageIndex={Math.max(0, (stageNum || 1) - 1)} bossName={guardian?.name || ''} questId={questId} size={114} />
                  </div>
                </>
              );
            })()}

            {type === 'summon' && (
              <>
                <div className="actor-summon-king">
                  <PlayableHeroSvg heroId={heroId} size={112} />
                </div>
                <div
                  className={`actor-summon-companion mega-summon ${progress >= 0.28 && progress < 0.72 ? 'charging' : ''}`}
                  style={{ left: `${compLeft}%`, bottom: `${compBottom}%` }}
                >
                  <span className="summon-mega-aura" />
                  <CompanionSvg id={companionId} size={134} className="cutscene-bounce-2" />
                </div>
                <div className={`actor-summon-boss ${summonImpacted && companionId !== 'dolphin' ? 'hit-recoil' : ''}`}>
                  <BossMonsterSvg biome={biome} stageIndex={Math.max(0, (stageNum || 1) - 1)} bossName={guardian?.name || ''} questId={questId} size={126} />
                </div>
                {summonImpacted && impactLabel && (
                  <div className={`summon-impact-banner ${companionId === 'dolphin' ? 'is-shield' : ''}`}>
                    {impactLabel}
                  </div>
                )}
              </>
            )}

            {type === 'unlock' && (
              <div className="actor-unlock-showcase">
                <div className="unlock-hero-corner">
                  <PlayableHeroSvg heroId={heroId} size={76} />
                </div>
                <div className={`actor-unlock-creature ${progress >= 0.42 ? 'revealed' : 'summoning'}`}>
                  <span className="unlock-portal-halo" />
                  <CompanionSvg id={companionId} size={126} className="cutscene-bounce-2" />
                </div>
                {progress >= 0.45 && (
                  <div className="summon-impact-banner">
                    ★ {companion?.name?.toUpperCase() || 'NEW CREATURE'} UNLOCKED! ★
                  </div>
                )}
              </div>
            )}

            {type === 'rescue' && (
              <>
                <div className={`actor-rescue-king ${progress > 0.32 ? 'wedding-ready' : ''}`} style={{ left: `${progress > 0.32 ? 33 : 10 + Math.min(progress * 1.4, 1) * 20}%` }}>
                  <PlayableHeroSvg heroId={heroId} size={94} />
                </div>
                {progress > 0.34 && (
                  <div className="wedding-varmala-emblem" aria-hidden="true">
                    <span>{isMarriageQuest ? '💐💍❤️' : isDaughterQuest ? '🌸❄️👨‍👩‍👧' : (mapStory?.victoryEmblem || '✨🔥🏆')}</span>
                  </div>
                )}
                <div className={`actor-rescue-queen ${progress > 0.34 ? 'freed wedding-queen' : ''}`}>
                  {isMarriageQuest ? <RoyalMarriageSvg size={116} /> : isDaughterQuest ? <DaughterRescueSvg size={120} /> : <RealmRelicSvg kind={relicKind} size={96} />}
                </div>
                {progress < 0.45 ? (
                  <div className="actor-dragon-falling" style={{ opacity: Math.max(0, 1 - progress * 2.3), transform: `translateY(${progress * 90}px) rotate(${progress * 55}deg) scale(${1 - progress * 0.4})` }}>
                    <BossMonsterSvg biome={finalBossBiome} stageIndex={6} bossName={guardian?.name || ''} questId={questId} size={106} />
                  </div>
                ) : (
                  <div className="actor-companions-row rescue-cheer">
                    <CompanionSvg id="wolf" size={44} className="cutscene-bounce-1" />
                    <CompanionSvg id="garuda" size={46} className="cutscene-bounce-2" />
                    <CompanionSvg id="dolphin" size={44} className="cutscene-bounce-3" />
                    <CompanionSvg id="phoenix" size={46} className="cutscene-bounce-4" />
                    <CompanionSvg id="vajra" size={46} className="cutscene-bounce-1" />
                    <CompanionSvg id="leviathan" size={44} className="cutscene-bounce-2" />
                    <CompanionSvg id="surya" size={44} className="cutscene-bounce-3" />
                  </div>
                )}
              </>
            )}
          </div>

          {/* Video Timeline Overlay */}
          <div className="arena-video-hud">
            <span className="video-live-pill">{type === 'overview' ? '🗺️ SKILL UP ARENA GUIDE' : type === 'unlock' ? '★ NEW SPIRIT CREATURE UNLOCKED' : type === 'summon' ? '⚡ FULLSCREEN SUMMON FINISHER' : '▶ ANIMATED STORY CUTSCENE'}</span>
            <div className="video-hud-btns">
              {onToggleSound && (
                <button type="button" onClick={() => { unlockArenaAudio(); onToggleSound(); }} aria-label={soundEnabled ? 'Mute music and SFX' : 'Enable music and SFX'} title={soundEnabled ? 'Mute music & SFX' : 'Enable music & SFX'}>
                  {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                </button>
              )}
              <button type="button" onClick={() => { unlockArenaAudio(); setPlaying((p) => !p); }} aria-label={playing ? 'Pause cutscene' : 'Play cutscene'}>
                {playing ? <Pause size={14} /> : <Play size={14} />}
              </button>
              <button type="button" onClick={replay} aria-label="Replay cutscene">
                <RotateCcw size={14} />
              </button>
            </div>
          </div>
          <div className="arena-video-scrubber" aria-hidden="true">
            <i style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        </div>

        <div className="arena-video-copy">
          <span className="eyebrow"><Sparkles size={13} /> {eyebrow}</span>
          <h2 id="arena-video-title">{sceneTitle}</h2>
          <p>{caption}</p>
          <div className="arena-video-actions">
            {type === 'overview' && (
              <>
                <button type="button" className="primary-button" onClick={() => { unlockArenaAudio(); onComplete?.(); }}>
                  <Compass size={16} /> Select World Map →
                </button>
                <button type="button" className="secondary-button" onClick={onClose}>
                  Go Straight to Arena
                </button>
              </>
            )}
            {type === 'intro' && (
              <>
                <button type="button" className="primary-button" onClick={() => { unlockArenaAudio(); onComplete?.(); }}>
                  <Swords size={16} /> Continue to Questions
                </button>
                <button type="button" className="secondary-button" onClick={onClose}>
                  Return to Map
                </button>
              </>
            )}
            {type === 'travel' && (
              <button type="button" className="primary-button" onClick={() => { unlockArenaAudio(); onComplete?.(); }}>
                <FastForward size={15} /> Enter Battle Arena
              </button>
            )}
            {type === 'summon' && (
              <button type="button" className="primary-button" onClick={() => { unlockArenaAudio(); onComplete?.(); }}>
                <FastForward size={15} /> Back to Questions
              </button>
            )}
            {type === 'unlock' && (
              <button type="button" className="primary-button" onClick={() => { unlockArenaAudio(); onComplete?.(); }}>
                <Sparkles size={16} /> Claim {companion?.name || 'Creature'} &amp; Continue
              </button>
            )}
            {type === 'rescue' && (
              <button type="button" className="primary-button" onClick={() => { unlockArenaAudio(); onComplete?.(); }}>
                <Sparkles size={16} /> View Victory Rewards &amp; Rankings
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
