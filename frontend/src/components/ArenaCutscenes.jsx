import { useEffect, useRef, useState } from 'react';
import { FastForward, Pause, Play, RotateCcw, Sparkles, Swords, Volume2, VolumeX } from 'lucide-react';
import { BossMonsterSvg, CompanionSvg, KingHeroSvg, QueenSvg } from './ArenaArt';
import { playArenaSound, startArenaMusic, stopArenaMusic, unlockArenaAudio } from '../lib/arenaAudio';

const DURATION_MS = {
  intro: 8200,
  travel: 3800,
  rescue: 7200,
};

const BIOME_PALETTES = {
  forest: { skyTop: '#163327', skyBot: '#2d5c40', hill1: '#1e4230', hill2: '#12291e', particle: '#d8f576' },
  cave: { skyTop: '#161426', skyBot: '#2e274a', hill1: '#231d38', hill2: '#141021', particle: '#c48aff' },
  falls: { skyTop: '#183f4d', skyBot: '#388799', hill1: '#235e6e', hill2: '#173f4c', particle: '#c2f7ff' },
  ocean: { skyTop: '#153a54', skyBot: '#2c7d9e', hill1: '#1e5f7a', hill2: '#103c54', particle: '#9cf2ff' },
  'cave-water': { skyTop: '#0d2938', skyBot: '#1d5d73', hill1: '#144457', hill2: '#092433', particle: '#7cf7e4' },
  island: { skyTop: '#59292a', skyBot: '#d97a38', hill1: '#753927', hill2: '#421e1a', particle: '#ffe47a' },
  citadel: { skyTop: '#241321', skyBot: '#66242c', hill1: '#3b1824', hill2: '#1a0a12', particle: '#ff8247' },
};

function drawBiomeScene(ctx, w, h, t, biome, type, progress) {
  const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.forest;
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, pal.skyTop);
  grad.addColorStop(1, pal.skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Stars / Moon
  if (type === 'intro' || biome === 'cave' || biome === 'citadel' || biome === 'ocean') {
    for (let i = 0; i < 28; i += 1) {
      const sx = ((i * 97 + 19) % w);
      const sy = ((i * 53 + 11) % (h * 0.58));
      const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 2.2 + i));
      ctx.fillStyle = `rgba(255, 245, 200, ${twinkle.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3 === 0 ? 1.8 : 1.1), 0, Math.PI * 2);
      ctx.fill();
    }
    if (type === 'intro') {
      ctx.fillStyle = 'rgba(255, 238, 178, 0.9)';
      ctx.beginPath();
      ctx.arc(w * 0.15, h * 0.2, Math.min(20, w * 0.045), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (biome === 'island' || type === 'rescue') {
    const sunGrad = ctx.createRadialGradient(w * 0.5, h * 0.36, 8, w * 0.5, h * 0.36, Math.min(95, w * 0.25));
    sunGrad.addColorStop(0, 'rgba(255, 238, 155, 0.9)');
    sunGrad.addColorStop(1, 'rgba(255, 190, 80, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.36, Math.min(95, w * 0.25), 0, Math.PI * 2);
    ctx.fill();
  }

  // Cave stalactites & glowing crystals
  if (biome === 'cave' || biome === 'cave-water') {
    const count = Math.max(6, Math.floor(w / 62));
    for (let i = 0; i < count; i += 1) {
      const x = ((i * 68) - ((progress * 90) % 68));
      const len = 20 + (i % 3) * 14;
      ctx.fillStyle = pal.hill2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 26, 0);
      ctx.lineTo(x + 13, len);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = pal.particle;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(x + 13, len - 3, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  // Waterfall cascading curtains + mist
  if (biome === 'falls') {
    for (let col = 0; col < 3; col += 1) {
      const wx = w * (0.28 + col * 0.22);
      const cw = Math.max(24, w * 0.065);
      ctx.fillStyle = 'rgba(180, 246, 255, 0.25)';
      ctx.fillRect(wx - cw / 2, 0, cw, h * 0.82);
      for (let s = 0; s < 9; s += 1) {
        const sy = ((s * 26 + t * 185) % (h * 0.82));
        ctx.fillStyle = 'rgba(240, 255, 255, 0.7)';
        ctx.fillRect(wx - cw * 0.35 + (s % 4) * (cw * 0.18), sy, 2.5, 16);
      }
    }
  }

  // Rolling hills or waves
  ctx.fillStyle = pal.hill1;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 16) {
    const wave = Math.sin(x * 0.025 + t * (biome === 'ocean' ? 3.5 : 1.4)) * (biome === 'ocean' ? 9 : 12);
    ctx.lineTo(x, h * 0.68 + wave);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = pal.hill2;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 16) {
    const wave = Math.cos(x * 0.03 - t * (biome === 'ocean' ? 4.2 : 1.9)) * 8;
    ctx.lineTo(x, h * 0.8 + wave);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Forest parallax trees
  if (biome === 'forest') {
    ctx.fillStyle = '#0f2419';
    const treeCount = Math.max(6, Math.floor(w / 72));
    for (let i = 0; i < treeCount; i += 1) {
      const tx = ((i * 80 - progress * 150) % (w + 80) + (w + 80)) % (w + 80) - 40;
      ctx.beginPath();
      ctx.moveTo(tx, h * 0.82);
      ctx.lineTo(tx + 20, h * 0.44);
      ctx.lineTo(tx + 40, h * 0.82);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Citadel lightning flash & dragon fire trail during capture
  if (biome === 'citadel' && Math.sin(t * 7.5) > 0.92) {
    ctx.fillStyle = 'rgba(255, 225, 195, 0.16)';
    ctx.fillRect(0, 0, w, h);
  }

  if (type === 'intro' && progress > 0.12 && progress < 0.44) {
    const ringRadius = 18 + Math.sin(t * 9) * 5;
    ctx.strokeStyle = 'rgba(255, 185, 75, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(w * 0.58, h * 0.42, ringRadius, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Floating biome particles
  for (let i = 0; i < 20; i += 1) {
    const px = ((i * 61 + t * (biome === 'falls' ? 35 : 22) * (i % 2 ? 1 : -0.6)) % w + w) % w;
    const py = ((i * 37 - t * 28) % h + h) % h;
    ctx.fillStyle = pal.particle;
    ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * 3 + i);
    ctx.beginPath();
    ctx.arc(px, py, (i % 3) + 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Rescue Fireworks & Marigold Petals
  if (type === 'rescue' && progress > 0.35) {
    const bursts = [
      { cx: w * 0.22, cy: h * 0.28, hue: 42 },
      { cx: w * 0.78, cy: h * 0.25, hue: 14 },
      { cx: w * 0.5, cy: h * 0.2, hue: 145 },
    ];
    bursts.forEach((b, idx) => {
      const phase = (t * 1.4 + idx * 0.35) % 1;
      const radius = phase * Math.min(54, w * 0.14);
      for (let a = 0; a < 12; a += 1) {
        const ang = (a / 12) * Math.PI * 2;
        ctx.fillStyle = `hsla(${b.hue}, 92%, 65%, ${(1 - phase).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(b.cx + Math.cos(ang) * radius, b.cy + Math.sin(ang) * radius, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }
}

export default function ArenaVideoCutscene({
  type = 'intro',
  guardian,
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

  const biome = type === 'intro' ? 'citadel' : type === 'rescue' ? 'island' : (guardian?.biome || 'forest');
  const musicTheme = type === 'intro' ? 'intro' : type === 'rescue' ? 'rescue' : biome;

  useEffect(() => {
    doneRef.current = false;
    roarPlayedRef.current = false;
    elapsedRef.current = 0;
    setProgress(0);
    setPlaying(true);
    unlockArenaAudio();
    if (type === 'rescue') playArenaSound('victory', soundEnabled);
    else playArenaSound('powerup', soundEnabled);
  }, [type, guardian?.name]);

  useEffect(() => {
    if (playing && soundEnabled) startArenaMusic(musicTheme, true);
    else stopArenaMusic();
    return () => stopArenaMusic();
  }, [playing, soundEnabled, musicTheme]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas || typeof ResizeObserver === 'undefined') return undefined;
    const syncSize = () => {
      const rect = stage.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        canvas.width = Math.round(rect.width);
        canvas.height = Math.round(rect.height);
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

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) drawBiomeScene(ctx, canvas.width, canvas.height, now * 0.001, biome, type, p);
      }

      if (p >= 1 && !doneRef.current && type === 'travel') {
        doneRef.current = true;
        onComplete?.();
        return;
      }
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [playing, duration, biome, type, soundEnabled, onComplete]);

  const replay = () => {
    unlockArenaAudio();
    doneRef.current = false;
    roarPlayedRef.current = false;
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
    if (progress < 0.42) {
      eyebrow = 'SCENE 1 / 3 · DRAGON TAKES THE QUEEN';
      sceneTitle = progress < 0.16 ? 'Mahashesh descends upon the royal palace!' : 'The Dragon seizes the Queen and flies to Rajkumari Durg!';
      caption = 'As the King rushes forward, Mahashesh lifts the Queen in sky-fire chains beyond the wild frontier.';
    } else if (progress < 0.74) {
      eyebrow = 'SCENE 2 / 3 · COMPANION CREATURES SUMMONED';
      sceneTitle = 'Vanya, Garuda, Nila, and Surya rally to the King!';
      caption = 'Four legendary spirit creatures pledge their claws, wings, tides, and solar fire for the rescue.';
    } else {
      eyebrow = `SCENE 3 / 3 · MARCH TO ${(guardian?.place || 'THE FRONTIER').toUpperCase()}`;
      sceneTitle = `Next destination: ${guardian?.title || 'The Quest Begins'}`;
      caption = `Solve your ${trackLabel} trials to shatter ${guardian?.name || 'the guardian'}’s defense.`;
    }
  } else if (type === 'travel') {
    eyebrow = `EXPEDITION CUTSCENE · ${(guardian?.place || 'TRAVEL').toUpperCase()}`;
    sceneTitle = `Crossing ${guardian?.title || 'the wild trail'}...`;
    caption = `The King and his companion creatures venture deeper toward ${guardian?.name || 'the guardian'}.`;
  } else {
    if (progress < 0.34) {
      eyebrow = 'ACT 1 / 3 · MAHASHESH FALLS';
      sceneTitle = 'The sky dragon’s crimson shield shatters!';
      caption = 'Your mastery breaks Mahashesh’s final stronghold atop Rajkumari Durg.';
    } else if (progress < 0.68) {
      eyebrow = 'ACT 2 / 3 · THE ROYAL REUNION';
      sceneTitle = 'The golden chains dissolve — the Queen is free!';
      caption = 'The King and Queen reunite under the dawn sky as the citadel awakens.';
    } else {
      eyebrow = 'ACT 3 / 3 · VIJAY UTSAV CELEBRATION';
      sceneTitle = 'All of Bharat celebrates your victory!';
      caption = 'Vanya, Garuda, Nila, and Surya soar above the palace amidst royal fireworks.';
    }
  }

  return (
    <div className="arena-video-overlay" role="dialog" aria-modal="true" aria-labelledby="arena-video-title">
      <section className={`arena-video-card type-${type} biome-${biome}`}>
        <div ref={stageRef} className="arena-video-stage">
          <canvas ref={canvasRef} width={760} height={270} className="arena-video-canvas" />

          {/* Animated SVG Actors Layer */}
          <div className="arena-video-actors" aria-hidden="true">
            {type === 'intro' && (
              <>
                <div className={`actor-king ${progress > 0.4 ? 'focused' : ''}`} style={{ left: `${6 + Math.min(progress, 0.85) * 20}%` }}>
                  <KingHeroSvg size={76} />
                </div>
                {progress >= 0.42 && (
                  <div className="actor-companions-row">
                    <CompanionSvg id="wolf" size={40} className="cutscene-bounce-1" />
                    <CompanionSvg id="garuda" size={42} className="cutscene-bounce-2" />
                    <CompanionSvg id="dolphin" size={40} className="cutscene-bounce-3" />
                    <CompanionSvg id="phoenix" size={42} className="cutscene-bounce-4" />
                  </div>
                )}
                <div
                  className="actor-queen-captive"
                  style={{ left: `${queenLeft}%`, bottom: `${queenBottom}%`, top: 'auto', opacity: progress < 0.78 ? 1 : 0.45 }}
                >
                  <QueenSvg size={60} />
                  {progress >= 0.16 && <span className="captive-rings" />}
                </div>
                <div className="actor-boss-swoop" style={{ left: `${dragonLeft}%`, top: `${dragonTop}%`, right: 'auto' }}>
                  <BossMonsterSvg biome="citadel" size={82} />
                </div>
              </>
            )}

            {type === 'travel' && (
              <>
                <div className="actor-travel-party" style={{ left: `${6 + progress * 44}%` }}>
                  <KingHeroSvg size={74} />
                  <CompanionSvg id={biome === 'ocean' || biome === 'cave-water' ? 'dolphin' : biome === 'cave' ? 'garuda' : biome === 'island' ? 'phoenix' : 'wolf'} size={48} className="cutscene-bounce-2" />
                </div>
                <div className="actor-travel-boss">
                  <BossMonsterSvg biome={biome} size={74} />
                </div>
              </>
            )}

            {type === 'rescue' && (
              <>
                <div className="actor-rescue-king" style={{ left: `${10 + Math.min(progress * 1.4, 1) * 20}%` }}>
                  <KingHeroSvg size={76} />
                </div>
                <div className={`actor-rescue-queen ${progress > 0.34 ? 'freed' : ''}`}>
                  <QueenSvg size={72} />
                </div>
                {progress < 0.45 ? (
                  <div className="actor-dragon-falling" style={{ opacity: Math.max(0, 1 - progress * 2.3), transform: `translateY(${progress * 80}px) rotate(${progress * 55}deg) scale(${1 - progress * 0.4})` }}>
                    <BossMonsterSvg biome="citadel" size={82} />
                  </div>
                ) : (
                  <div className="actor-companions-row rescue-cheer">
                    <CompanionSvg id="wolf" size={40} className="cutscene-bounce-1" />
                    <CompanionSvg id="garuda" size={42} className="cutscene-bounce-2" />
                    <CompanionSvg id="dolphin" size={40} className="cutscene-bounce-3" />
                    <CompanionSvg id="phoenix" size={42} className="cutscene-bounce-4" />
                  </div>
                )}
              </>
            )}
          </div>

          {/* Video Timeline Overlay */}
          <div className="arena-video-hud">
            <span className="video-live-pill">▶ ANIMATED CUTSCENE</span>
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
                  <Swords size={16} /> Begin Expedition
                </button>
                <button type="button" className="secondary-button" onClick={onClose}>
                  Return to Map
                </button>
              </>
            )}
            {type === 'travel' && (
              <button type="button" className="primary-button" onClick={() => { unlockArenaAudio(); onComplete?.(); }}>
                <FastForward size={15} /> Enter Battle Now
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
