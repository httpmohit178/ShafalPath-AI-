import { useEffect, useRef, useState } from 'react';
import { FastForward, Pause, Play, RotateCcw, Sparkles, Swords, Volume2, VolumeX } from 'lucide-react';
import { ArenaIconSvg, BossMonsterSvg, CompanionSvg, KingHeroSvg, QueenSvg } from './ArenaArt';
import { playArenaSound, startArenaMusic, stopArenaMusic, unlockArenaAudio } from '../lib/arenaAudio';

const DURATION_MS = {
  intro: 8400,
  travel: 3900,
  rescue: 7400,
  summon: 3600,
  unlock: 4400,
};

const COMPANION_THEMES = {
  wolf: { primary: '#4ade80', secondary: '#fde047', glow: 'rgba(74, 222, 128, 0.35)' },
  garuda: { primary: '#fbbf24', secondary: '#fef08a', glow: 'rgba(251, 191, 36, 0.36)' },
  dolphin: { primary: '#38bdf8', secondary: '#a5f3fc', glow: 'rgba(56, 189, 248, 0.36)' },
  phoenix: { primary: '#fb7185', secondary: '#fdba74', glow: 'rgba(249, 115, 22, 0.4)' },
  vajra: { primary: '#facc15', secondary: '#c084fc', glow: 'rgba(192, 132, 252, 0.42)' },
  leviathan: { primary: '#22d3ee', secondary: '#93c5fd', glow: 'rgba(34, 211, 238, 0.42)' },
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
    for (let k = 0; k < 24; k += 1) {
      const ang = (k / 24) * Math.PI * 2 + 0.15;
      const dist = waveR * (0.65 + (k % 3) * 0.14);
      ctx.fillStyle = k % 2 === 0 ? theme.secondary : theme.primary;
      ctx.beginPath();
      ctx.arc(hitX + Math.cos(ang) * dist, hitY + Math.sin(ang) * dist, 3.8 * (1 - imp * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

const BIOME_PALETTES = {
  forest: { skyTop: '#0f261c', skyMid: '#1f4a36', skyBot: '#396b48', hill1: '#183827', hill2: '#0c1f16', particle: '#d8f576', ray: 'rgba(255, 232, 160, 0.08)' },
  cave: { skyTop: '#100e1d', skyMid: '#231c3d', skyBot: '#352954', hill1: '#1d1730', hill2: '#0d0a17', particle: '#c48aff', ray: 'rgba(182, 130, 255, 0.08)' },
  falls: { skyTop: '#123342', skyMid: '#256075', skyBot: '#4697a8', hill1: '#1a4c5c', hill2: '#0f2d38', particle: '#d2fbff', ray: 'rgba(215, 250, 255, 0.11)' },
  ocean: { skyTop: '#0e283d', skyMid: '#1d5678', skyBot: '#3388a8', hill1: '#144966', hill2: '#0a2b40', particle: '#9cf2ff', ray: 'rgba(255, 240, 195, 0.09)' },
  'cave-water': { skyTop: '#081d29', skyMid: '#124054', skyBot: '#1d6578', hill1: '#0e3647', hill2: '#061a24', particle: '#7cf7e4', ray: 'rgba(130, 248, 240, 0.1)' },
  island: { skyTop: '#471e23', skyMid: '#9c432d', skyBot: '#e38f42', hill1: '#59291e', hill2: '#2e1412', particle: '#ffe47a', ray: 'rgba(255, 215, 130, 0.12)' },
  citadel: { skyTop: '#170a15', skyMid: '#3d1522', skyBot: '#73242b', hill1: '#2b101b', hill2: '#12060c', particle: '#ff8247', ray: 'rgba(255, 135, 75, 0.09)' },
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

function drawBiomeScene(ctx, w, h, t, biome, type, progress, companionId = 'wolf', questId = 'queen-rescue') {
  const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.forest;
  const isPirate = questId === 'pirate-seas';
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, isPirate && type !== 'rescue' ? '#051529' : pal.skyTop);
  grad.addColorStop(0.55, isPirate && type !== 'rescue' ? '#0d365c' : pal.skyMid);
  grad.addColorStop(1, isPirate ? '#0f5c78' : pal.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle volumetric light rays
  drawGodRays(ctx, w, h, t, isPirate ? 'rgba(56, 189, 248, 0.12)' : pal.ray);

  // Stars & glowing moon with halo
  if (type === 'intro' || biome === 'cave' || biome === 'citadel' || biome === 'ocean') {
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

  // Intro & Rescue architectural silhouettes (Royal Palace + Rajkumari Durg)
  if (type === 'intro') {
    drawPalaceSilhouette(ctx, w * 0.05, h, false);
    drawPalaceSilhouette(ctx, w * 0.95, h, true);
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
  if (type === 'intro') {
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

  // Travel wind rush + hero blade confrontation slash + dust trail + dramatic clash impact
  if (type === 'travel') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1.6;
    for (let wLine = 0; wLine < 12; wLine += 1) {
      const wy = h * (0.14 + wLine * 0.068);
      const wx = ((t * 680 + wLine * 115) % (w + 160)) - 160;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + 115, wy);
      ctx.stroke();
    }
    // Dust kick puffs trailing behind advancing King & spirit companion
    const partyX = w * (0.09 + progress * 0.44);
    for (let d = 0; d < 6; d += 1) {
      const puffX = partyX - d * 18 - (t * 60) % 18;
      const puffY = h * 0.84 - (d % 2) * 5;
      ctx.fillStyle = `rgba(240, 224, 185, ${(0.32 - d * 0.045).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(puffX, puffY, 7 + d * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    if (progress > 0.66) {
      const slashT = (progress - 0.66) / 0.34;
      const hitX = w * 0.68;
      const hitY = h * 0.56;
      if (slashT < 0.22) {
        ctx.fillStyle = `rgba(255, 248, 220, ${((0.22 - slashT) * 1.8).toFixed(2)})`;
        ctx.fillRect(0, 0, w, h);
      }
      // Radiating anime impact speedlines
      ctx.save();
      ctx.strokeStyle = `rgba(254, 240, 138, ${(0.8 * (1 - slashT * 0.65)).toFixed(2)})`;
      for (let ray = 0; ray < 18; ray += 1) {
        const ang = (ray / 18) * Math.PI * 2 + slashT * 0.4;
        ctx.lineWidth = ray % 2 === 0 ? 2.6 : 1.4;
        ctx.beginPath();
        ctx.moveTo(hitX + Math.cos(ang) * (24 + slashT * 26), hitY + Math.sin(ang) * (24 + slashT * 26));
        ctx.lineTo(hitX + Math.cos(ang) * (74 + slashT * 115), hitY + Math.sin(ang) * (74 + slashT * 115));
        ctx.stroke();
      }
      ctx.restore();
      // Expanding shockwave rings
      ctx.strokeStyle = `rgba(253, 224, 71, ${(1 - slashT).toFixed(2)})`;
      ctx.lineWidth = 5.5 * (1 - slashT * 0.45);
      ctx.beginPath();
      ctx.arc(hitX, hitY, 18 + slashT * 118, 0, Math.PI * 2);
      ctx.stroke();

      // Dramatic Cross-Slash X Flash
      const span = 64 * Math.min(1, slashT * 2.6);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5 * (1 - slashT * 0.4);
      ctx.beginPath();
      ctx.moveTo(hitX - span, hitY - span * 0.72);
      ctx.lineTo(hitX + span, hitY + span * 0.72);
      ctx.moveTo(hitX + span, hitY - span * 0.72);
      ctx.lineTo(hitX - span, hitY + span * 0.72);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Ground energy pedestals under fighting characters during scenes
  if (type === 'intro' || type === 'travel' || type === 'rescue') {
    ctx.save();
    const gGrad = ctx.createLinearGradient(0, h * 0.82, 0, h);
    gGrad.addColorStop(0, 'rgba(10, 18, 28, 0)');
    gGrad.addColorStop(1, 'rgba(6, 12, 22, 0.55)');
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, h * 0.82, w, h * 0.18);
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

  // Summon Creature Fullscreen Clash VFX or Unlock Showcase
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
}

export function ArenaDuelCanvas({ biome = 'forest', fx = '', enraged = false, koState = '', staggered = false }) {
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
    for (let i = 0; i < count; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * (fx === 'crit' || koState === 'monster-ko' || staggered ? 6.4 : 4.0);
      sparksRef.current.push({
        x: originX,
        y: originY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.3,
        life: 1,
        decay: 0.022 + Math.random() * 0.02,
        color: i % 3 === 0 ? '#ffffff' : hue,
        size: 2.0 + Math.random() * 2.5,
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
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        sizeRef.current = { w: rect.width, h: rect.height, dpr };
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
    };
    syncSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    ro?.observe(wrap);

    const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    let rafId = 0;

    const render = (now) => {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const { w, h, dpr } = sizeRef.current;
        const t = now * 0.001;
        const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.forest;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        // Rich dark atmospheric radial vignette & volumetric rays
        drawGodRays(ctx, w, h, t * 0.75, pal.ray);

        // Arcade battle horizon & perspective arena floor grid
        const floorY = h * 0.72;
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

        // Ambient spores / rain / embers
        const particleCount = enraged ? 36 : 22;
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

              // Impact shockwave + radial anime speedlines + blade slash arcs upon reaching target
              if (prog > 0.22) {
                const imp = Math.min(1, (prog - 0.22) / 0.78);
                const r = 16 + imp * (st.kind === 'crit' ? 88 : 62);
                for (let sp = 0; sp < (st.kind === 'crit' ? 14 : 8); sp += 1) {
                  const ang = (sp / (st.kind === 'crit' ? 14 : 8)) * Math.PI * 2 + imp * 0.35;
                  ctx.strokeStyle = sp % 2 === 0 ? '#ffffff' : st.color;
                  ctx.lineWidth = st.kind === 'crit' ? 2.6 * (1 - imp * 0.5) : 1.8 * (1 - imp * 0.5);
                  ctx.beginPath();
                  ctx.moveTo(st.toX + Math.cos(ang) * (r * 0.45), st.y + Math.sin(ang) * (r * 0.45));
                  ctx.lineTo(st.toX + Math.cos(ang) * (r * 1.35), st.y + Math.sin(ang) * (r * 1.35));
                  ctx.stroke();
                }

                ctx.strokeStyle = st.color;
                ctx.lineWidth = 4 * (1 - imp);
                ctx.beginPath();
                ctx.arc(st.toX, st.y, r, 0, Math.PI * 2);
                ctx.stroke();

                // Ground elliptical shockwave under target
                ctx.beginPath();
                ctx.ellipse(st.toX, h * 0.84, r * 0.95, 11 * (1 - imp * 0.4), 0, 0, Math.PI * 2);
                ctx.stroke();

                const span = 34 * Math.min(1, imp * 3);
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = st.kind === 'crit' ? 5.5 : 3.6;
                ctx.beginPath();
                ctx.moveTo(st.toX - span, st.y - span);
                ctx.lineTo(st.toX + span, st.y + span);
                if (st.kind === 'crit') {
                  ctx.moveTo(st.toX + span, st.y - span);
                  ctx.lineTo(st.toX - span, st.y + span);
                }
                ctx.stroke();
              }
            }
            ctx.restore();
            return true;
          });
        }

        // Live physics sparks on impact
        if (sparksRef.current.length) {
          sparksRef.current = sparksRef.current.filter((p) => {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.15;
            p.vx *= 0.96;
            p.life -= p.decay;
            if (p.life <= 0) return false;
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.size;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.vx * 2.4, p.y - p.vy * 2.4);
            ctx.stroke();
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
    };
  }, [biome, enraged]);

  return (
    <div ref={wrapRef} className="arena-duel-canvas-wrap" aria-hidden="true">
      <canvas ref={canvasRef} className="arena-duel-canvas" />
    </div>
  );
}

export function ArenaMapCanvas({ progress = 0, activeStage = 0, totalStops = 7, questId = 'queen-rescue' }) {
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
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        mapSizeRef.current = { w: rect.width, h: rect.height, dpr };
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
    };
    syncSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    ro?.observe(wrap);

    const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    let rafId = 0;

    const render = (now) => {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const { w, h, dpr } = mapSizeRef.current;
        const t = now * 0.001;
        const isPirate = questId === 'pirate-seas';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        if (isPirate) {
          // Animated ocean currents & gleaming sea wave swells
          ctx.save();
          for (let s = 0; s < 6; s += 1) {
            const wy = h * (0.16 + s * 0.14);
            ctx.strokeStyle = s % 2 === 0 ? 'rgba(56, 189, 248, 0.3)' : 'rgba(165, 243, 252, 0.18)';
            ctx.lineWidth = s % 2 === 0 ? 1.9 : 1.2;
            ctx.beginPath();
            for (let x = 0; x <= w; x += 18) {
              const y = wy + Math.sin(x * 0.025 + t * 2.5 + s) * 6.5;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }

          // Animated Pirate Galleon sailing along horizon swells
          const shipX = ((t * 24) % (w + 120)) - 60;
          const shipY = h * 0.23 + Math.sin(t * 2.2) * 3.5;
          ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
          ctx.beginPath();
          ctx.moveTo(shipX - 15, shipY);
          ctx.lineTo(shipX + 16, shipY);
          ctx.lineTo(shipX + 10, shipY + 7);
          ctx.lineTo(shipX - 9, shipY + 7);
          ctx.closePath();
          ctx.fill();
          ctx.fillRect(shipX - 1, shipY - 18, 2.2, 18);
          ctx.fillStyle = 'rgba(251, 191, 36, 0.28)';
          ctx.beginPath();
          ctx.moveTo(shipX + 1, shipY - 17);
          ctx.quadraticCurveTo(shipX + 13, shipY - 10, shipX + 1, shipY - 3);
          ctx.closePath();
          ctx.fill();

          // Rotating Abyssal Whirlpool near stage 5
          ctx.save();
          ctx.translate(w * 0.68, h * 0.65);
          ctx.rotate(-t * 1.4);
          for (let r = 1; r <= 3; r += 1) {
            ctx.strokeStyle = `rgba(34, 211, 238, ${(0.28 - r * 0.06).toFixed(2)})`;
            ctx.lineWidth = 1.6;
            ctx.setLineDash([10, 6]);
            ctx.beginPath();
            ctx.arc(0, 0, r * 12, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();

          for (let i = 0; i < 20; i += 1) {
            const sx = (i * 81 + 21) % w;
            const sy = (i * 43 + 15) % h;
            ctx.fillStyle = i % 2 === 0 ? 'rgba(125, 211, 252, 0.5)' : 'rgba(253, 224, 71, 0.45)';
            ctx.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 2.4 + i));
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

        // Gliding birds / sea-gulls across upper expedition sky
        ctx.save();
        ctx.strokeStyle = isPirate ? 'rgba(186, 230, 253, 0.65)' : 'rgba(72, 102, 74, 0.5)';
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
          ctx.strokeStyle = isPirate ? 'rgba(56, 189, 248, 0.3)' : 'rgba(249, 115, 22, 0.28)';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(0, 0, 26, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          for (let e = 0; e < 16; e += 1) {
            const ex = emberX + Math.sin(t * 2.4 + e * 1.3) * 32;
            const ey = h - ((t * (30 + (e % 3) * 12) + e * 22) % (h * 0.78));
            ctx.fillStyle = isPirate
              ? (e % 2 === 0 ? 'rgba(56, 189, 248, 0.65)' : 'rgba(244, 63, 94, 0.55)')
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
          glow.addColorStop(0, isPirate ? 'rgba(103, 232, 249, 0.92)' : 'rgba(255, 232, 130, 0.88)');
          glow.addColorStop(1, 'rgba(255, 232, 130, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(pulseX, pulseY, 16, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (!reducedMotion) rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [progress, activeStage, totalStops, questId]);

  return (
    <div ref={wrapRef} className="arena-map-canvas-wrap" aria-hidden="true">
      <canvas ref={canvasRef} className="arena-map-canvas" />
    </div>
  );
}

export default function ArenaVideoCutscene({
  type = 'intro',
  questId = 'queen-rescue',
  guardian,
  companion = null,
  impactLabel = '',
  trackLabel = '',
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

  const biome = type === 'intro' ? 'citadel' : type === 'rescue' ? 'island' : (guardian?.biome || 'forest');
  const musicTheme = type === 'intro' ? 'intro' : type === 'rescue' ? 'rescue' : biome;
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
    if (type === 'rescue') playArenaSound('victory', soundEnabled);
    else if (type === 'unlock') playArenaSound('summon', soundEnabled);
    else if (type === 'summon') {
      playArenaSound('summon', soundEnabled);
      playArenaSound(`summon-${companionId}`, soundEnabled);
    } else playArenaSound('powerup', soundEnabled);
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
        const dpr = Math.min(2, window.devicePixelRatio || 1);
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

    const step = (now) => {
      const dt = Math.min(80, now - lastTs);
      lastTs = now;
      if (playing && !doneRef.current) {
        elapsedRef.current = Math.min(duration, elapsedRef.current + dt);
      }
      const p = elapsedRef.current / duration;
      setProgress(p);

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
          drawBiomeScene(ctx, w, h, now * 0.001, biome, type, p, companionId, questId);
        }
      }

      if (p >= 1 && !doneRef.current && (type === 'travel' || type === 'summon')) {
        doneRef.current = true;
        onComplete?.();
        return;
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [playing, duration, biome, type, companionId, questId, soundEnabled, onComplete]);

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

  if (type === 'intro') {
    if (questId === 'pirate-seas') {
      if (progress < 0.42) {
        eyebrow = 'BLACKFIN ARMADA · PROLOGUE 1 / 3';
        sceneTitle = progress < 0.16 ? 'Capt. Blackfin’s Cursed Compass awakens Maha-Kraken!' : 'Maha-Kraken drags Princess Taranga & the Royal Vault to Skull Atoll!';
        caption = 'Six pirate sea-captains guard the shattered Starlight Chart while Maha-Kraken rules the abyssal storm.';
      } else if (progress < 0.74) {
        eyebrow = 'BLACKFIN ARMADA · PROLOGUE 2 / 3';
        sceneTitle = 'All 6 Elemental Spirit Allies leap aboard your flagship!';
        caption = 'Chart every cursed island, break Shat-Bahu’s mirage twist, and unite your spirits for the final clash.';
      } else {
        eyebrow = `PROLOGUE 3 / 3 · CHAPTER 1: ${(guardian?.place || 'PORT MONSOON').toUpperCase()}`;
        sceneTitle = `Set sail to break the blockade at ${guardian?.title || 'Port Monsoon'}!`;
        caption = `Every right ${trackLabel} answer deals heavy damage to ${guardian?.name || 'Kala-Jaws'} and breaks Blackfin’s curse.`;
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
      eyebrow = `SCENE 3 / 3 · MARCH TO ${(guardian?.place || 'THE FRONTIER').toUpperCase()}`;
      sceneTitle = `Next destination: ${guardian?.title || 'The Quest Begins'}`;
      caption = `Solve your ${trackLabel} trials to shatter ${guardian?.name || 'the guardian'}’s defense.`;
    }
  } else if (type === 'travel') {
    if (questId === 'pirate-seas') {
      eyebrow = `PIRATE VOYAGE · ${(guardian?.place || 'ISLAND').toUpperCase()}`;
      sceneTitle = progress < 0.68 ? `Charging into ${guardian?.title || 'Corsair Waters'}...` : `${guardian?.name || 'Pirate Boss'} strikes from the storm!`;
      caption = guardian?.lore || `Defeat ${guardian?.name || 'the pirate sea-beast'} to claim the island chart shard!`;
    } else {
      eyebrow = `EXPEDITION CUTSCENE · ${(guardian?.place || 'TRAVEL').toUpperCase()}`;
      sceneTitle = progress < 0.68 ? `Crossing ${guardian?.title || 'the wild trail'}...` : `Blade drawn — ${guardian?.name || 'Guardian'} blocks the pass!`;
      caption = `The King and his companion creatures clash forward toward ${guardian?.name || 'the guardian'}.`;
    }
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
      eyebrow = `SUMMON RITUAL · ${(companion?.name || 'SPIRIT ALLY').toUpperCase()}`;
      sceneTitle = `The King calls upon ${companion?.name || 'a legendary companion'}!`;
      caption = companion?.effect || 'Ancient spirit energy gathers across the battlefield.';
    } else if (progress < 0.66) {
      eyebrow = `${(companion?.title || 'DIVINE STRIKE').toUpperCase()} UNLEASHED`;
      sceneTitle = companionId === 'dolphin'
        ? `${companion?.name || 'Nila'} raises a sacred tidal barrier!`
        : `${companion?.name || 'Vanya'} charges straight at ${guardian?.name || 'the guardian'}!`;
      caption = `${guardian?.name || 'The guardian'} braces against the unstoppable elemental surge!`;
    } else {
      eyebrow = 'DIRECT IMPACT · BATTLE MOMENTUM SHIFTED';
      sceneTitle = impactLabel || `${companion?.name || 'Spirit Ally'} strikes true!`;
      caption = `Returning to battle with ${companion?.name || 'your ally'}’s blessing active.`;
    }
  } else {
    if (questId === 'pirate-seas') {
      if (progress < 0.32) {
        eyebrow = 'FINALE · ACT 1 / 3 · MAHA-KRAKEN FALLS';
        sceneTitle = 'Maha-Kraken sinks beneath Skull Atoll & Blackfin’s Curse shatters!';
        caption = 'Your combo finisher destroys the Cursed Abyssal Compass and calms the seven seas.';
      } else if (progress < 0.66) {
        eyebrow = 'FINALE · ACT 2 / 3 · PRINCESS TARANGA & FLEET FREED';
        sceneTitle = 'Princess Taranga & the Golden Armada rise with the Ocean Crown!';
        caption = 'Sky lanterns drift above Port Monsoon as every island is liberated from Blackfin’s pirates.';
      } else {
        eyebrow = 'FINALE · ACT 3 / 3 · SOVEREIGN & ROYAL FLEET UNION';
        sceneTitle = 'Coronation on the Starlight Flagship — Sovereign of the Seas!';
        caption = 'Princess Taranga, the Golden Vault, and all 6 Spirit Allies hail your triumph!';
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
  const isShaking = summonImpacted || (type === 'travel' && progress >= 0.66 && progress <= 0.85) || (type === 'intro' && progress >= 0.16 && progress <= 0.42) || (type === 'unlock' && progress >= 0.4 && progress <= 0.58);
  const stageCallout = type === 'intro'
    ? (progress < 0.42 ? (questId === 'pirate-seas' ? '🏴‍☠️ BLACKFIN ARMADA RAID!' : '⚠️ BOSS ASSAULT!') : progress < 0.74 ? '⚡ SPIRIT PACT!' : '⚔️ MARCH TO ARENA')
    : type === 'travel'
      ? (progress > 0.66 ? `⚔️ VS ${guardian?.name?.toUpperCase() || 'GUARDIAN'}!` : '')
      : type === 'rescue'
        ? (progress < 0.32 ? '💥 FINAL K.O.!' : questId === 'pirate-seas' ? (progress < 0.66 ? '⚓ PRINCESS & FLEET FREED!' : '👑 SOVEREIGN OF THE SEAS!') : (progress < 0.66 ? '💐 ROYAL VARMALA!' : '👑 KING MARRIES QUEEN!'))
        : '';

  return (
    <div className="arena-video-overlay is-fullscreen" role="dialog" aria-modal="true" aria-labelledby="arena-video-title">
      <section className={`arena-video-card is-fullscreen-card type-${type} biome-${biome}`}>
        <div ref={stageRef} className={`arena-video-stage ${summonImpacted ? 'summon-impact' : ''} ${isShaking ? 'cutscene-camera-shake' : ''}`}>
          <canvas
            ref={canvasRef}
            width={760}
            height={270}
            className="arena-video-canvas"
            style={{ transform: `scale(${(1 + progress * 0.065).toFixed(3)})` }}
          />

          {/* Cinematic letterbox bars & vignette */}
          <div className="cinema-letterbox-bar top" aria-hidden="true" />
          <div className="cinema-letterbox-bar bottom" aria-hidden="true" />
          <div className="arena-video-vignette" aria-hidden="true" />
          {stageCallout && <div className="cutscene-stage-callout" aria-hidden="true">{stageCallout}</div>}

          {/* Animated SVG Actors Layer */}
          <div className="arena-video-actors" aria-hidden="true">
            {type === 'intro' && (
              <>
                <div className={`actor-king ${progress > 0.4 ? 'focused' : ''}`} style={{ left: `${6 + Math.min(progress, 0.85) * 20}%` }}>
                  <KingHeroSvg size={94} />
                </div>
                {progress >= 0.42 && (
                  <div className="actor-companions-row">
                    <CompanionSvg id="wolf" size={44} className="cutscene-bounce-1" />
                    <CompanionSvg id="garuda" size={46} className="cutscene-bounce-2" />
                    <CompanionSvg id="dolphin" size={44} className="cutscene-bounce-3" />
                    <CompanionSvg id="phoenix" size={46} className="cutscene-bounce-4" />
                    <CompanionSvg id="vajra" size={46} className="cutscene-bounce-1" />
                    <CompanionSvg id="leviathan" size={44} className="cutscene-bounce-2" />
                  </div>
                )}
                <div
                  className="actor-queen-captive"
                  style={{ left: `${queenLeft}%`, bottom: `${queenBottom}%`, top: 'auto', opacity: progress < 0.78 ? 1 : 0.45 }}
                >
                  {questId === 'pirate-seas' ? <><QueenSvg size={60} /><ArenaIconSvg kind="chest" size={44} /></> : <QueenSvg size={68} />}
                  {progress >= 0.16 && <span className="captive-rings" />}
                </div>
                <div className={`actor-boss-swoop ${progress >= 0.14 && progress < 0.44 ? 'roaring' : ''}`} style={{ left: `${dragonLeft}%`, top: `${dragonTop}%`, right: 'auto' }}>
                  <BossMonsterSvg biome={questId === 'pirate-seas' ? 'kraken' : 'citadel'} questId={questId} size={104} />
                </div>
              </>
            )}

            {type === 'travel' && (
              <>
                <div className={`actor-travel-party ${progress > 0.66 ? 'clashing' : ''}`} style={{ left: `${6 + progress * 44}%` }}>
                  <KingHeroSvg size={94} />
                  <CompanionSvg id={biome === 'ocean' || biome === 'cave-water' ? 'dolphin' : biome === 'cave' ? 'garuda' : biome === 'island' ? 'phoenix' : biome === 'citadel' ? 'leviathan' : 'wolf'} size={58} className="cutscene-bounce-2" />
                </div>
                <div className={`actor-travel-boss ${progress > 0.66 ? 'clashing' : ''}`}>
                  <BossMonsterSvg biome={biome} questId={questId} size={102} />
                </div>
              </>
            )}

            {type === 'summon' && (
              <>
                <div className="actor-summon-king">
                  <KingHeroSvg size={108} />
                </div>
                <div
                  className={`actor-summon-companion ${progress >= 0.3 && progress < 0.72 ? 'charging' : ''}`}
                  style={{ left: `${compLeft}%`, bottom: `${compBottom}%` }}
                >
                  <CompanionSvg id={companionId} size={102} className="cutscene-bounce-2" />
                </div>
                <div className={`actor-summon-boss ${summonImpacted && companionId !== 'dolphin' ? 'hit-recoil' : ''}`}>
                  <BossMonsterSvg biome={biome} questId={questId} size={122} />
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
                  <KingHeroSvg size={76} />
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
                  <KingHeroSvg size={94} />
                </div>
                {progress > 0.34 && (
                  <div className="wedding-varmala-emblem" aria-hidden="true">
                    <span>{questId === 'pirate-seas' ? '👑⚓💎' : '💐💍❤️'}</span>
                  </div>
                )}
                <div className={`actor-rescue-queen ${progress > 0.34 ? 'freed wedding-queen' : ''}`}>
                  {questId === 'pirate-seas' ? <><QueenSvg size={78} /><ArenaIconSvg kind="chest" size={56} /></> : <QueenSvg size={88} />}
                </div>
                {progress < 0.45 ? (
                  <div className="actor-dragon-falling" style={{ opacity: Math.max(0, 1 - progress * 2.3), transform: `translateY(${progress * 90}px) rotate(${progress * 55}deg) scale(${1 - progress * 0.4})` }}>
                    <BossMonsterSvg biome={questId === 'pirate-seas' ? 'kraken' : 'citadel'} questId={questId} size={102} />
                  </div>
                ) : (
                  <div className="actor-companions-row rescue-cheer">
                    <CompanionSvg id="wolf" size={44} className="cutscene-bounce-1" />
                    <CompanionSvg id="garuda" size={46} className="cutscene-bounce-2" />
                    <CompanionSvg id="dolphin" size={44} className="cutscene-bounce-3" />
                    <CompanionSvg id="phoenix" size={46} className="cutscene-bounce-4" />
                    <CompanionSvg id="vajra" size={46} className="cutscene-bounce-1" />
                    <CompanionSvg id="leviathan" size={44} className="cutscene-bounce-2" />
                  </div>
                )}
              </>
            )}
          </div>

          {/* Video Timeline Overlay */}
          <div className="arena-video-hud">
            <span className="video-live-pill">{type === 'unlock' ? '★ NEW SPIRIT CREATURE UNLOCKED' : type === 'summon' ? '⚡ FULLSCREEN SUMMON FINISHER' : '▶ ANIMATED STORY CUTSCENE'}</span>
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
