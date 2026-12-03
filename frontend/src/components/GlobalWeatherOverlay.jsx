import { useEffect, useRef, useState } from 'react';

export const GLOBAL_WEATHER_KEY = 'safalpath-global-weather';
export const WEATHER_MODES = [
  { id: 'spring', label: 'Spring', icon: '🌸', title: 'Spring Blossoms' },
  { id: 'summer', label: 'Summer', icon: '☀️', title: 'Golden Sunbeams' },
  { id: 'winter', label: 'Winter', icon: '❄️', title: 'Snowfall' },
  { id: 'mountains', label: 'Highlands', icon: '⛰️', title: 'Misty Gales' },
  { id: 'storm', label: 'Monsoon', icon: '⛈️', title: 'Monsoon Rain' },
  { id: 'eclipse', label: 'Eclipse', icon: '🌑', title: 'Void Embers' },
  { id: 'off', label: 'Clear', icon: '🌤️', title: 'Weather Off' },
];

export const getStoredWeather = () => {
  try {
    const saved = localStorage.getItem(GLOBAL_WEATHER_KEY);
    if (saved && WEATHER_MODES.some((m) => m.id === saved)) return saved;
  } catch { /* ignore */ }
  return 'spring';
};

export const setGlobalWeather = (nextMode) => {
  const valid = WEATHER_MODES.some((m) => m.id === nextMode) ? nextMode : 'spring';
  try { localStorage.setItem(GLOBAL_WEATHER_KEY, valid); } catch { /* ignore */ }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('safalpath-weather-change', { detail: valid }));
  }
  return valid;
};

export function useGlobalWeather() {
  const [weatherMode, setWeatherMode] = useState(() => getStoredWeather());
  useEffect(() => {
    const onChange = (e) => {
      const next = e?.detail || getStoredWeather();
      setWeatherMode(next);
    };
    window.addEventListener('safalpath-weather-change', onChange);
    window.addEventListener('storage', onChange);
    return () => {
      window.removeEventListener('safalpath-weather-change', onChange);
      window.removeEventListener('storage', onChange);
    };
  }, []);
  return [weatherMode, setGlobalWeather];
}

export function WeatherToggle({ compact = false }) {
  const [weatherMode, updateWeather] = useGlobalWeather();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const current = WEATHER_MODES.find((m) => m.id === weatherMode) || WEATHER_MODES[0];

  useEffect(() => {
    if (!open) return undefined;
    const closeOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', closeOutside);
    return () => document.removeEventListener('mousedown', closeOutside);
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Weather mode: ${current.title}`}
        aria-expanded={open}
        title={`Weather Mode: ${current.title}`}
        className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl border theme-card hover:scale-105 transition-all cursor-pointer shadow-sm text-xs font-semibold"
      >
        <span aria-hidden="true">{current.icon}</span>
        {!compact && <span className="hidden sm:inline">{current.label}</span>}
      </button>
      {open && (
        <div className="weather-mode-popover theme-card" role="menu" aria-label="Choose global weather effect">
          <small className="weather-popover-kicker">WEATHER ACROSS ALL PAGES</small>
          <div className="weather-mode-grid">
            {WEATHER_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="menuitemradio"
                aria-checked={weatherMode === m.id}
                className={`weather-mode-option ${weatherMode === m.id ? 'active' : ''}`}
                onClick={() => {
                  updateWeather(m.id);
                  setOpen(false);
                }}
              >
                <span>{m.icon}</span>
                <b>{m.label}</b>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function GlobalWeatherOverlay() {
  const [weatherMode] = useGlobalWeather();
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || weatherMode === 'off') return undefined;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reducedMotion) return undefined;

    let rafId = 0;
    let lastDraw = 0;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);

    const sync = () => {
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
    };
    sync();
    window.addEventListener('resize', sync);

    const render = (now) => {
      if (document.hidden || (now - lastDraw) < 42) {
        rafId = window.requestAnimationFrame(render);
        return;
      }
      lastDraw = now;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const t = now * 0.001;
        const isDark = document.documentElement.classList.contains('dark');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        if (weatherMode === 'winter') {
          const count = w < 700 ? 28 : 42;
          for (let i = 0; i < count; i += 1) {
            const x = ((i * 97 + Math.sin(t * 0.8 + i) * 28 + t * 14) % (w + 20) + w + 20) % (w + 20) - 10;
            const y = (t * (26 + (i % 4) * 9) + i * 43) % (h + 20) - 10;
            ctx.fillStyle = isDark ? 'rgba(224, 242, 254, 0.55)' : 'rgba(56, 189, 248, 0.42)';
            ctx.beginPath();
            ctx.arc(x, y, 1.8 + (i % 3) * 0.9, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (weatherMode === 'spring') {
          const count = w < 700 ? 18 : 26;
          for (let i = 0; i < count; i += 1) {
            const x = ((i * 119 + Math.sin(t + i) * 42 + t * 24) % (w + 30) + w + 30) % (w + 30) - 15;
            const y = (t * (24 + (i % 3) * 9) + i * 51) % (h + 20) - 10;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(t * 1.4 + i);
            ctx.fillStyle = isDark
              ? (i % 2 === 0 ? 'rgba(251, 207, 232, 0.52)' : 'rgba(249, 168, 212, 0.44)')
              : (i % 2 === 0 ? 'rgba(236, 72, 153, 0.34)' : 'rgba(244, 114, 182, 0.3)');
            ctx.beginPath();
            ctx.ellipse(0, 0, 4.8, 2.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        } else if (weatherMode === 'summer') {
          const count = w < 700 ? 16 : 24;
          const sunGlow = ctx.createRadialGradient(w * 0.88, h * 0.1, 10, w * 0.88, h * 0.1, Math.min(w, h) * 0.45);
          sunGlow.addColorStop(0, isDark ? 'rgba(251, 191, 36, 0.16)' : 'rgba(245, 158, 11, 0.15)');
          sunGlow.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.fillStyle = sunGlow;
          ctx.fillRect(0, 0, w, h);
          for (let i = 0; i < count; i += 1) {
            const x = ((i * 107 + Math.sin(t * 0.9 + i) * 26) % w + w) % w;
            const y = h - ((t * 18 + i * 47) % h);
            ctx.fillStyle = isDark ? 'rgba(253, 224, 71, 0.36)' : 'rgba(217, 119, 6, 0.25)';
            ctx.beginPath();
            ctx.arc(x, y, 1.8 + (i % 2), 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (weatherMode === 'mountains') {
          ctx.strokeStyle = isDark ? 'rgba(203, 213, 225, 0.18)' : 'rgba(71, 85, 105, 0.14)';
          ctx.lineWidth = 1.4;
          for (let i = 0; i < 12; i += 1) {
            const y = ((i * 68 + 30) % h);
            const x = ((t * 145 + i * 160) % (w + 180)) - 90;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + 74, y - 4);
            ctx.stroke();
          }
        } else if (weatherMode === 'storm') {
          const count = w < 700 ? 32 : 52;
          ctx.strokeStyle = isDark ? 'rgba(147, 197, 253, 0.32)' : 'rgba(37, 99, 235, 0.22)';
          ctx.lineWidth = 1.2;
          for (let i = 0; i < count; i += 1) {
            const rx = ((i * 73 - t * 90) % w + w) % w;
            const ry = (t * 420 + i * 43) % h;
            ctx.beginPath();
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx - 4, ry + 15);
            ctx.stroke();
          }
        } else if (weatherMode === 'eclipse') {
          const count = w < 700 ? 20 : 30;
          const halo = ctx.createRadialGradient(w * 0.86, h * 0.14, 6, w * 0.86, h * 0.14, 150);
          halo.addColorStop(0, isDark ? 'rgba(168, 85, 247, 0.22)' : 'rgba(126, 34, 206, 0.14)');
          halo.addColorStop(1, 'rgba(126, 34, 206, 0)');
          ctx.fillStyle = halo;
          ctx.fillRect(0, 0, w, h);
          for (let i = 0; i < count; i += 1) {
            const ex = ((i * 93 + Math.sin(t * 1.4 + i) * 24) % w + w) % w;
            const ey = h - ((t * 22 + i * 49) % h);
            ctx.fillStyle = i % 2 === 0
              ? (isDark ? 'rgba(192, 132, 252, 0.45)' : 'rgba(147, 51, 234, 0.28)')
              : (isDark ? 'rgba(251, 191, 36, 0.38)' : 'rgba(217, 119, 6, 0.25)');
            ctx.beginPath();
            ctx.arc(ex, ey, 1.8 + (i % 2), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', sync);
    };
  }, [weatherMode]);

  if (weatherMode === 'off') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="global-weather-overlay"
    />
  );
}
