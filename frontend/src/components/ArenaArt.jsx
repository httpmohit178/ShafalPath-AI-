import React from 'react';

export function KingHeroSvg({ className = '', size = 76 }) {
  return (
    <svg className={`arena-svg arena-king-svg ${className}`} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="kingCape" x1="15" y1="45" x2="55" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ef5e3e" />
          <stop offset="55%" stopColor="#aa281e" />
          <stop offset="100%" stopColor="#5e1210" />
        </linearGradient>
        <linearGradient id="kingArmor" x1="35" y1="52" x2="85" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#488a64" />
          <stop offset="55%" stopColor="#264e38" />
          <stop offset="100%" stopColor="#13291d" />
        </linearGradient>
        <radialGradient id="kingSkin" cx="42%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#ffdcba" />
          <stop offset="65%" stopColor="#e8a774" />
          <stop offset="100%" stopColor="#b57449" />
        </radialGradient>
        <linearGradient id="kingGold" x1="30" y1="15" x2="85" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="45%" stopColor="#ebb13e" />
          <stop offset="100%" stopColor="#915a10" />
        </linearGradient>
        <linearGradient id="kingBlade" x1="88" y1="16" x2="108" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#cceafa" />
          <stop offset="100%" stopColor="#649ab8" />
        </linearGradient>
        <radialGradient id="groundShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(0,0,0,0.48)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>
      {/* Grounded contact shadow */}
      <ellipse cx="60" cy="109" rx="34" ry="7" fill="url(#groundShadow)" />
      {/* Flowing royal cape with fold shading */}
      <path className="svg-cape" d="M36 56 C14 70, 12 96, 22 108 L52 104 L48 56 Z" fill="url(#kingCape)" />
      <path className="svg-cape" d="M38 58 C24 72, 22 92, 28 104 L36 103 C31 90, 32 72, 41 59 Z" fill="#ff9473" opacity="0.22" />
      {/* Armored shoulder pauldrons */}
      <ellipse cx="37" cy="60" rx="10" ry="7" fill="url(#kingGold)" stroke="#7a4c11" strokeWidth="1.2" />
      <ellipse cx="83" cy="60" rx="10" ry="7" fill="url(#kingGold)" stroke="#7a4c11" strokeWidth="1.2" />
      {/* Torso & chest plate */}
      <path d="M38 56 C38 48, 82 48, 82 56 L86 98 C86 105, 34 105, 34 98 Z" fill="url(#kingArmor)" stroke="#f0c76e" strokeWidth="2" />
      <path d="M44 58 C50 53, 70 53, 76 58 L74 80 L46 80 Z" fill="#ffffff" opacity="0.08" />
      <path d="M46 62 L60 74 L74 62" stroke="url(#kingGold)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <circle cx="60" cy="76" r="5.5" fill="url(#kingGold)" stroke="#7c4e0e" strokeWidth="1" />
      <circle cx="60" cy="76" r="2.2" fill="#e84a38" />
      {/* Belt */}
      <rect x="37" y="84" width="46" height="6.5" rx="3" fill="url(#kingGold)" />
      {/* Head & contoured beard */}
      <circle cx="60" cy="40" r="17" fill="url(#kingSkin)" stroke="#8f5b38" strokeWidth="1.4" />
      <path d="M45 43 C47 55, 73 55, 75 43 C70 49, 50 49, 45 43 Z" fill="#3a251d" />
      <path d="M49 33 Q54 31 58 34 M62 34 Q66 31 71 33" stroke="#3a251d" strokeWidth="1.6" strokeLinecap="round" />
      {/* Expressive Eyes */}
      <circle cx="53.5" cy="37" r="2.2" fill="#1e1411" />
      <circle cx="66.5" cy="37" r="2.2" fill="#1e1411" />
      <circle cx="54.2" cy="36.2" r="0.85" fill="#fff" />
      <circle cx="67.2" cy="36.2" r="0.85" fill="#fff" />
      {/* Royal Crown with jewel glint */}
      <path d="M42 29 L45 14 L54 22 L60 10 L66 22 L75 14 L78 29 Z" fill="url(#kingGold)" stroke="#7a4c0e" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="60" cy="21" r="2.8" fill="#df4b38" />
      <circle cx="59.3" cy="20.2" r="0.9" fill="#ffd4ce" />
      {/* Tempered Steel Sword */}
      <g className="svg-weapon">
        <path d="M94 18 L101 12 L99 68 L91 68 Z" fill="url(#kingBlade)" stroke="#4c7a96" strokeWidth="1.2" />
        <line x1="95.5" y1="16" x2="95.5" y2="66" stroke="#ffffff" strokeWidth="1.4" opacity="0.85" />
        <rect x="85" y="66" width="20" height="5" rx="2.5" fill="url(#kingGold)" />
        <rect x="92.5" y="71" width="5" height="12" rx="2" fill="#5e3922" />
        <circle cx="95" cy="84" r="3" fill="url(#kingGold)" />
      </g>
    </svg>
  );
}

export function QueenSvg({ className = '', size = 76 }) {
  return (
    <svg className={`arena-svg arena-queen-svg ${className}`} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="queenDress" x1="35" y1="52" x2="85" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e2557f" />
          <stop offset="55%" stopColor="#9d2852" />
          <stop offset="100%" stopColor="#52122e" />
        </linearGradient>
        <linearGradient id="queenGold" x1="35" y1="12" x2="85" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff4b8" />
          <stop offset="50%" stopColor="#ebb84b" />
          <stop offset="100%" stopColor="#a86e18" />
        </linearGradient>
        <radialGradient id="queenSkin" cx="42%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#ffe4cc" />
          <stop offset="70%" stopColor="#f2bc8f" />
          <stop offset="100%" stopColor="#cc8b60" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="109" rx="32" ry="6.5" fill="rgba(0,0,0,0.38)" />
      {/* Flowing silk dupatta */}
      <path className="svg-cape" d="M36 52 C18 64, 18 95, 28 106 L44 98 L44 54 Z" fill="#f7b955" opacity="0.9" />
      <path d="M41 55 C41 48, 79 48, 79 55 L90 106 C70 111, 50 111, 30 106 Z" fill="url(#queenDress)" stroke="url(#queenGold)" strokeWidth="2" />
      <path d="M44 57 L74 98" stroke="url(#queenGold)" strokeWidth="3.2" opacity="0.9" />
      <path d="M51 60 L69 98" stroke="#ffffff" strokeWidth="1" opacity="0.18" />
      {/* Hair with depth */}
      <ellipse cx="60" cy="39" rx="20.5" ry="20.5" fill="#231614" />
      <circle cx="60" cy="40" r="15.5" fill="url(#queenSkin)" />
      <circle cx="54" cy="39" r="2" fill="#1e1411" />
      <circle cx="66" cy="39" r="2" fill="#1e1411" />
      <circle cx="54.6" cy="38.2" r="0.8" fill="#fff" />
      <circle cx="66.6" cy="38.2" r="0.8" fill="#fff" />
      <circle cx="60" cy="34" r="1.5" fill="#d63b4e" />
      <path d="M55 46 Q60 50 65 46" stroke="#b6534b" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      {/* Royal Tiara */}
      <path d="M44 28 L49 16 L55 23 L60 11 L65 23 L71 16 L76 28 Z" fill="url(#queenGold)" stroke="#8e5e14" strokeWidth="1.2" />
      <circle cx="60" cy="21" r="2.5" fill="#2cc295" />
      <circle cx="44" cy="43" r="2.5" fill="url(#queenGold)" />
      <circle cx="76" cy="43" r="2.5" fill="url(#queenGold)" />
    </svg>
  );
}

export function CompanionSvg({ id = 'wolf', className = '', size = 56 }) {
  if (id === 'garuda') {
    return (
      <svg className={`arena-svg ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="garudaWing" x1="10" y1="20" x2="90" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffe58c" />
            <stop offset="55%" stopColor="#e5892d" />
            <stop offset="100%" stopColor="#8c3c11" />
          </linearGradient>
        </defs>
        <ellipse cx="50" cy="87" rx="22" ry="5" fill="rgba(0,0,0,0.34)" />
        <path className="svg-wing-l" d="M45 50 C18 14, 4 24, 7 45 C18 48, 30 55, 45 58 Z" fill="url(#garudaWing)" stroke="#7c3a11" strokeWidth="1.4" />
        <path className="svg-wing-r" d="M55 50 C82 14, 96 24, 93 45 C82 48, 70 55, 55 58 Z" fill="url(#garudaWing)" stroke="#7c3a11" strokeWidth="1.4" />
        <ellipse cx="50" cy="57" rx="14.5" ry="20.5" fill="#9a4018" stroke="#ffd873" strokeWidth="1.8" />
        <path d="M43 53 Q50 61 57 53" stroke="#ffd873" strokeWidth="1.6" fill="none" opacity="0.7" />
        <circle cx="50" cy="36" r="12" fill="#fff7dc" stroke="#b67224" strokeWidth="1.5" />
        <path d="M47 38 L55 41 L47 45 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="0.8" />
        <circle cx="46" cy="34" r="2.1" fill="#1d1814" />
        <circle cx="54" cy="34" r="2.1" fill="#1d1814" />
        <circle cx="46.6" cy="33.3" r="0.7" fill="#fff" />
        <circle cx="54.6" cy="33.3" r="0.7" fill="#fff" />
      </svg>
    );
  }
  if (id === 'dolphin') {
    return (
      <svg className={`arena-svg ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="nilaBody" x1="15" y1="25" x2="85" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#a8f7ff" />
            <stop offset="50%" stopColor="#35a9cf" />
            <stop offset="100%" stopColor="#145875" />
          </linearGradient>
        </defs>
        <ellipse cx="52" cy="87" rx="24" ry="5" fill="rgba(56,189,248,0.28)" />
        <path d="M18 66 C18 35, 55 20, 78 40 C87 48, 92 50, 92 55 C82 57, 75 56, 70 59 C62 68, 42 74, 24 72 L12 83 L17 70 Z" fill="url(#nilaBody)" stroke="#d2fbff" strokeWidth="1.6" />
        <path d="M32 45 C48 33, 66 36, 76 46" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.45" />
        <path d="M45 30 L52 15 L58 31 Z" fill="#2c92b5" />
        <circle cx="72" cy="45" r="2.4" fill="#102b3b" />
        <circle cx="72.8" cy="44.2" r="0.9" fill="#fff" />
        <circle cx="28" cy="24" r="4" fill="#a8f5ff" opacity="0.65" />
        <circle cx="84" cy="25" r="3" fill="#a8f5ff" opacity="0.7" />
      </svg>
    );
  }
  if (id === 'phoenix') {
    return (
      <svg className={`arena-svg ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="suryaFire" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fff6a8" />
            <stop offset="45%" stopColor="#ff922b" />
            <stop offset="100%" stopColor="#b02222" />
          </radialGradient>
        </defs>
        <ellipse cx="50" cy="86" rx="24" ry="5.5" fill="rgba(251,146,60,0.35)" />
        <path className="svg-wing-l" d="M48 56 C18 26, 8 38, 14 58 C26 60, 38 62, 48 64 Z" fill="url(#suryaFire)" stroke="#ffe599" strokeWidth="1" />
        <path className="svg-wing-r" d="M52 56 C82 26, 92 38, 86 58 C74 60, 62 62, 52 64 Z" fill="url(#suryaFire)" stroke="#ffe599" strokeWidth="1" />
        <path d="M50 22 L43 8 L50 14 L57 8 Z" fill="#ffe169" />
        <ellipse cx="50" cy="54" rx="13.5" ry="18.5" fill="url(#suryaFire)" stroke="#ffe89c" strokeWidth="1.5" />
        <circle cx="50" cy="36" r="10.5" fill="#ffbe44" stroke="#fff2b2" strokeWidth="1.2" />
        <circle cx="46" cy="35" r="2.1" fill="#2c120d" />
        <circle cx="54" cy="35" r="2.1" fill="#2c120d" />
        <circle cx="46.5" cy="34.2" r="0.7" fill="#fff59d" />
        <circle cx="54.5" cy="34.2" r="0.7" fill="#fff59d" />
        <path d="M48 39 L50 44 L52 39 Z" fill="#fff099" />
      </svg>
    );
  }
  if (id === 'vajra') {
    return (
      <svg className={`arena-svg ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="vajraBolt" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="52%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#7e22ce" />
          </radialGradient>
        </defs>
        <ellipse cx="50" cy="87" rx="24" ry="5" fill="rgba(250,204,21,0.34)" />
        <path className="svg-boss-claw-l" d="M18 46 L30 38 M15 54 L28 48" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
        <path className="svg-boss-claw-r" d="M82 46 L70 38 M85 54 L72 48" stroke="#fde047" strokeWidth="3" strokeLinecap="round" />
        <path d="M26 36 L20 12 L42 28 Z" fill="#a855f7" stroke="#fde047" strokeWidth="1.6" />
        <path d="M74 36 L80 12 L58 28 Z" fill="#a855f7" stroke="#fde047" strokeWidth="1.6" />
        <circle cx="50" cy="52" r="24" fill="url(#vajraBolt)" stroke="#fef08a" strokeWidth="2" />
        <path d="M52 28 L44 43 L52 43 L47 58 L59 41 L51 41 Z" fill="#ffffff" opacity="0.88" />
        <circle cx="40" cy="48" r="2.8" fill="#1e1b4b" />
        <circle cx="60" cy="48" r="2.8" fill="#1e1b4b" />
        <circle cx="40.6" cy="47.2" r="1" fill="#fde047" />
        <circle cx="60.6" cy="47.2" r="1" fill="#fde047" />
        <path d="M43 62 L47 68 L53 68 L57 62" stroke="#1e1b4b" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (id === 'leviathan') {
    return (
      <svg className={`arena-svg ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="frostScale" cx="42%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#ecfeff" />
            <stop offset="55%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </radialGradient>
        </defs>
        <ellipse cx="50" cy="87" rx="25" ry="5" fill="rgba(34,211,238,0.34)" />
        <path className="svg-wing-l" d="M30 48 L12 30 L18 58 Z" fill="#38bdf8" stroke="#cffafe" strokeWidth="1.5" />
        <path className="svg-wing-r" d="M70 48 L88 30 L82 58 Z" fill="#38bdf8" stroke="#cffafe" strokeWidth="1.5" />
        <path d="M38 28 L50 10 L62 28 Z" fill="#a5f3fc" stroke="#0284c7" strokeWidth="1.6" />
        <circle cx="50" cy="54" r="23" fill="url(#frostScale)" stroke="#cffafe" strokeWidth="2" />
        <circle className="svg-boss-core" cx="50" cy="39" r="4" fill="#e0f2fe" />
        <circle cx="41" cy="51" r="2.8" fill="#0f172a" />
        <circle cx="59" cy="51" r="2.8" fill="#0f172a" />
        <circle cx="41.5" cy="50.3" r="1" fill="#67e8f9" />
        <circle cx="59.5" cy="50.3" r="1" fill="#67e8f9" />
        <path d="M40 64 Q50 72 60 64" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  // Default: Vanya Spirit Wolf
  return (
    <svg className={`arena-svg ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="vanyaFur" cx="40%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#ecfff1" />
          <stop offset="55%" stopColor="#72c48f" />
          <stop offset="100%" stopColor="#28593c" />
        </radialGradient>
      </defs>
      <ellipse cx="50" cy="86" rx="23" ry="5" fill="rgba(0,0,0,0.34)" />
      <path d="M26 38 L21 13 L42 29 Z" fill="#42855c" stroke="#c8f2d4" strokeWidth="1.5" />
      <path d="M74 38 L79 13 L58 29 Z" fill="#42855c" stroke="#c8f2d4" strokeWidth="1.5" />
      <circle cx="50" cy="52" r="24" fill="url(#vanyaFur)" stroke="#235237" strokeWidth="2" />
      <path d="M35 55 L50 72 L65 55 L50 62 Z" fill="#ffffffcc" />
      <path d="M45 33 L50 41 L55 33" stroke="#1e4d31" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.65" />
      <ellipse cx="40" cy="47" rx="3.4" ry="4" fill="#10291b" />
      <ellipse cx="60" cy="47" rx="3.4" ry="4" fill="#10291b" />
      <circle cx="40.5" cy="45.8" r="1.4" fill="#a7ffcb" />
      <circle cx="60.5" cy="45.8" r="1.4" fill="#a7ffcb" />
      <path d="M46 58 L54 58 L50 63 Z" fill="#1c3b29" />
    </svg>
  );
}

export function BossMonsterSvg({ biome = 'forest', questId = 'queen-rescue', className = '', size = 86 }) {
  const isPirate = questId === 'pirate-seas';
  const isEclipse = questId === 'eclipse-war';
  const pirateTag = isPirate || isEclipse ? 'pirate-boss' : '';
  const haloColor = biome === 'eclipse' || biome === 'citadel'
    ? '#f43f5e'
    : biome === 'desert' || biome === 'island'
      ? '#f59e0b'
      : biome === 'dwarf' || biome === 'city'
        ? '#fb923c'
        : biome === 'frost'
          ? '#67e8f9'
          : biome === 'cave'
            ? '#c084fc'
            : biome === 'falls' || biome === 'ocean' || biome === 'cave-water'
              ? '#38bdf8'
              : '#f59e0b';

  if (biome === 'eclipse') {
    // Emperor Vaitar — Eclipse Overlord with Solar-Eclipse Halo, Void Wings & Crowned Armor
    return (
      <svg className={`arena-svg arena-boss-svg astral-boss ${className}`} width={size} height={size} viewBox="0 0 140 132" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="eclipseArmor" cx="45%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="50%" stopColor="#4c1d95" />
            <stop offset="92%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#090717" />
          </radialGradient>
          <linearGradient id="eclipseBladeWing" x1="10" y1="20" x2="130" y2="95" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="45%" stopColor="#db2777" />
            <stop offset="100%" stopColor="#311042" />
          </linearGradient>
        </defs>
        <ellipse cx="70" cy="120" rx="52" ry="8" fill="rgba(168, 85, 247, 0.36)" />
        <circle cx="70" cy="48" r="34" fill="#090717" stroke="#fbbf24" strokeWidth="2.8" />
        <circle className="svg-boss-halo" cx="70" cy="54" r="50" stroke="#fbbf24" strokeWidth="2.2" strokeDasharray="8 5" opacity="0.78" />
        <circle className="svg-chrono-ring-rev" cx="70" cy="54" r="42" stroke="#f43f5e" strokeWidth="1.8" strokeDasharray="5 7" opacity="0.72" />
        <path className="svg-wing-l" d="M48 54 C14 14, 2 32, 8 68 C22 58, 34 64, 48 70 Z" fill="url(#eclipseBladeWing)" stroke="#fde047" strokeWidth="1.5" />
        <path className="svg-wing-r" d="M92 54 C126 14, 138 32, 132 68 C118 58, 106 64, 92 70 Z" fill="url(#eclipseBladeWing)" stroke="#fde047" strokeWidth="1.5" />
        <path d="M46 28 L52 9 L62 20 L70 5 L78 20 L88 9 L94 28 Z" fill="#fbbf24" stroke="#7c2d12" strokeWidth="1.4" />
        <ellipse cx="70" cy="58" rx="26" ry="30" fill="url(#eclipseArmor)" stroke="#fde047" strokeWidth="2.2" />
        <circle className="svg-boss-core" cx="70" cy="70" r="6" fill="#f43f5e" stroke="#fde047" strokeWidth="1.5" />
        <path d="M51 47 L63 51 L53 54 Z" fill="#fef08a" />
        <path d="M89 47 L77 51 L87 54 Z" fill="#fef08a" />
        <path className="svg-boss-jaw" d="M56 76 L62 84 L70 77 L78 84 L84 76" stroke="#fde68a" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'desert') {
    // Scorch-Wurm Vritra — Desert Crossing Armored Sand-Serpent
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 132 122" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="desertScale" cx="42%" cy="34%" r="68%">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="52%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </radialGradient>
        </defs>
        <ellipse cx="66" cy="110" rx="42" ry="7" fill="rgba(217,119,6,0.36)" />
        <circle className="svg-boss-halo" cx="66" cy="58" r="44" stroke="#f59e0b" strokeWidth="2" strokeDasharray="7 5" opacity="0.65" />
        <g className="svg-boss-claw-l"><path d="M18 52 L34 40 L28 66 Z" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.6" /></g>
        <g className="svg-boss-claw-r"><path d="M114 52 L98 40 L104 66 Z" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.6" /></g>
        <path d="M42 26 L52 10 L66 22 L80 10 L90 26 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
        <ellipse cx="66" cy="60" rx="30" ry="28" fill="url(#desertScale)" stroke="#fef3c7" strokeWidth="2" />
        <circle className="svg-boss-core" cx="66" cy="39" r="5" fill="#ef4444" stroke="#fde047" strokeWidth="1.4" />
        <ellipse cx="53" cy="51" rx="5" ry="3.5" fill="#fef08a" />
        <ellipse cx="79" cy="51" rx="5" ry="3.5" fill="#fef08a" />
        <circle cx="53" cy="51" r="1.8" fill="#451a03" />
        <circle cx="79" cy="51" r="1.8" fill="#451a03" />
        <path className="svg-boss-jaw" d="M48 69 L55 81 L61 70 L66 82 L71 70 L77 81 L84 69" stroke="#fff" strokeWidth="2.3" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'dwarf') {
    // Loha-Asura — Dwarvish Iron Roads Molten Forge Juggernaut
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 132 122" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="forgeSteel" cx="42%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#cbd5e1" />
            <stop offset="55%" stopColor="#475569" />
            <stop offset="100%" stopColor="#0f172a" />
          </radialGradient>
        </defs>
        <ellipse cx="66" cy="110" rx="42" ry="7" fill="rgba(234,88,12,0.34)" />
        <circle className="svg-boss-halo" cx="66" cy="58" r="44" stroke="#fb923c" strokeWidth="2.2" strokeDasharray="8 4" opacity="0.65" />
        <g className="svg-boss-claw-l"><rect x="10" y="46" width="22" height="28" rx="6" fill="#64748b" stroke="#fb923c" strokeWidth="1.8" /></g>
        <g className="svg-boss-claw-r"><rect x="100" y="46" width="22" height="28" rx="6" fill="#64748b" stroke="#fb923c" strokeWidth="1.8" /></g>
        <path d="M36 32 L24 12 L48 24 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.4" />
        <path d="M96 32 L108 12 L84 24 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.4" />
        <rect x="34" y="28" width="64" height="62" rx="16" fill="url(#forgeSteel)" stroke="#fdba74" strokeWidth="2.2" />
        <circle className="svg-boss-core" cx="66" cy="70" r="8" fill="#fb923c" stroke="#fef08a" strokeWidth="2" />
        <rect x="46" y="44" width="14" height="6" rx="2" fill="#fde047" />
        <rect x="72" y="44" width="14" height="6" rx="2" fill="#fde047" />
        <path className="svg-boss-jaw" d="M48 56 H84" stroke="#f97316" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (biome === 'frost') {
    // Him-Yaksh — Frostwatch North Blizzard Wraith
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 132 122" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="frostBody" cx="42%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#ecfeff" />
            <stop offset="55%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#164e63" />
          </radialGradient>
        </defs>
        <ellipse cx="66" cy="110" rx="38" ry="7" fill="rgba(34,211,238,0.34)" />
        <circle className="svg-boss-sonar" cx="66" cy="58" r="40" stroke="#67e8f9" strokeWidth="2" opacity="0.6" />
        <path d="M44 30 L32 8 L50 22 L54 12 L58 26 Z" fill="#a5f3fc" stroke="#0891b2" strokeWidth="1.4" />
        <path d="M88 30 L100 8 L82 22 L78 12 L74 26 Z" fill="#a5f3fc" stroke="#0891b2" strokeWidth="1.4" />
        <path className="svg-wing-l" d="M36 58 L10 38 L22 72 Z" fill="#22d3ee" stroke="#ecfeff" strokeWidth="1.4" />
        <path className="svg-wing-r" d="M96 58 L122 38 L110 72 Z" fill="#22d3ee" stroke="#ecfeff" strokeWidth="1.4" />
        <ellipse cx="66" cy="58" rx="26" ry="30" fill="url(#frostBody)" stroke="#cffafe" strokeWidth="2.2" />
        <circle className="svg-boss-core" cx="66" cy="39" r="5" fill="#fff" stroke="#0ea5e9" strokeWidth="1.8" />
        <ellipse cx="55" cy="54" rx="5" ry="3.5" fill="#083344" />
        <ellipse cx="77" cy="54" rx="5" ry="3.5" fill="#083344" />
        <circle cx="55" cy="54" r="2" fill="#67e8f9" />
        <circle cx="77" cy="54" r="2" fill="#67e8f9" />
        <path className="svg-boss-jaw" d="M54 70 L60 79 L66 71 L72 79 L78 70" stroke="#ecfeff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'city') {
    // Senapati Kaelen — Kimble Siege Shadow Commander
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 132 122" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="kaelenCape" x1="20" y1="50" x2="110" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#450a0a" />
          </linearGradient>
        </defs>
        <ellipse cx="66" cy="110" rx="38" ry="7" fill="rgba(220,38,38,0.34)" />
        <circle className="svg-boss-halo" cx="66" cy="58" r="44" stroke="#f87171" strokeWidth="2" strokeDasharray="8 5" opacity="0.65" />
        <path className="svg-cape" d="M36 52 L16 104 L116 104 L96 52 Z" fill="url(#kaelenCape)" stroke="#fca5a5" strokeWidth="1.4" />
        <g className="svg-boss-claw-l"><path d="M18 32 L34 74" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" /></g>
        <g className="svg-boss-claw-r"><path d="M114 32 L98 74" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" /></g>
        <rect x="44" y="54" width="44" height="44" rx="10" fill="#1e293b" stroke="#fbbf24" strokeWidth="2" />
        <path d="M46 28 L34 10 L56 24 M86 28 L98 10 L76 24" stroke="#fbbf24" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="66" cy="39" r="18" fill="#0f172a" stroke="#f87171" strokeWidth="2" />
        <path d="M52 38 L64 41 L54 44 Z M80 38 L68 41 L78 44 Z" fill="#ef4444" />
        <circle className="svg-boss-core" cx="66" cy="70" r="5" fill="#fbbf24" />
      </svg>
    );
  }

  if (biome === 'kraken' || (isPirate && biome === 'citadel')) {
    // Maha-Kraken — Colossal Abyssal Sea Kraken Creature (NOT a dragon)
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 140 132" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="krakenMantle" cx="44%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="48%" stopColor="#1e3a8a" />
            <stop offset="92%" stopColor="#311042" />
            <stop offset="100%" stopColor="#0f172a" />
          </radialGradient>
          <linearGradient id="krakenTentacle" x1="12" y1="60" x2="128" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="55%" stopColor="#7e22ce" />
            <stop offset="100%" stopColor="#be123c" />
          </linearGradient>
        </defs>
        <ellipse cx="70" cy="120" rx="52" ry="8" fill="rgba(14, 165, 233, 0.36)" />
        <circle className="svg-boss-halo" cx="70" cy="58" r="50" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="8 6" opacity="0.68" />
        <circle className="svg-chrono-ring-rev" cx="70" cy="58" r="41" stroke="#f43f5e" strokeWidth="1.8" strokeDasharray="5 7" opacity="0.72" />
        {/* Animated Kraken Tentacles */}
        <g className="svg-kraken-l">
          <path d="M46 72 C24 68, 8 44, 16 26 C22 40, 26 56, 46 62 Z" fill="url(#krakenTentacle)" stroke="#7dd3fc" strokeWidth="1.4" />
          <path d="M48 82 C20 88, 6 106, 18 118 C24 106, 30 96, 52 92 Z" fill="url(#krakenTentacle)" stroke="#f472b6" strokeWidth="1.4" />
          <path d="M54 88 C38 104, 34 116, 44 122 C49 112, 54 102, 62 94 Z" fill="url(#krakenTentacle)" stroke="#7dd3fc" strokeWidth="1.2" />
        </g>
        <g className="svg-kraken-r">
          <path d="M94 72 C116 68, 132 44, 124 26 C118 40, 114 56, 94 62 Z" fill="url(#krakenTentacle)" stroke="#7dd3fc" strokeWidth="1.4" />
          <path d="M92 82 C120 88, 134 106, 122 118 C116 106, 110 96, 88 92 Z" fill="url(#krakenTentacle)" stroke="#f472b6" strokeWidth="1.4" />
          <path d="M86 88 C102 104, 106 116, 96 122 C91 112, 86 102, 78 94 Z" fill="url(#krakenTentacle)" stroke="#7dd3fc" strokeWidth="1.2" />
        </g>
        {/* Sunken Treasure Pirate Crown */}
        <path d="M50 24 L56 9 L64 19 L70 6 L76 19 L84 9 L90 24 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="1.4" />
        {/* Domed Abyssal Mantle */}
        <ellipse cx="70" cy="54" rx="28" ry="32" fill="url(#krakenMantle)" stroke="#7dd3fc" strokeWidth="2.2" />
        <circle className="svg-boss-core" cx="70" cy="36" r="6" fill="#f43f5e" stroke="#fde047" strokeWidth="1.6" />
        {/* Glowing Abyss Eyes */}
        <ellipse cx="56" cy="58" rx="6.5" ry="4.5" fill="#fde047" />
        <ellipse cx="84" cy="58" rx="6.5" ry="4.5" fill="#fde047" />
        <ellipse cx="56" cy="58" rx="2.2" ry="3.8" fill="#0f172a" />
        <ellipse cx="84" cy="58" rx="2.2" ry="3.8" fill="#0f172a" />
        <path className="svg-boss-jaw" d="M60 72 L65 80 L70 73 L75 80 L80 72" stroke="#e0f2fe" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (isPirate && biome === 'forest') {
    // Kala-Jaws — Buccaneer Hammerhead Shark Creature
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 132 122" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="sharkBody" cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="55%" stopColor="#1e40af" />
            <stop offset="100%" stopColor="#0f172a" />
          </radialGradient>
        </defs>
        <ellipse cx="66" cy="110" rx="38" ry="7" fill="rgba(14,165,233,0.34)" />
        <circle className="svg-boss-halo" cx="66" cy="58" r="44" stroke="#38bdf8" strokeWidth="2" strokeDasharray="7 5" opacity="0.62" />
        <path d="M58 26 L66 6 L78 28 Z" fill="#1d4ed8" stroke="#bae6fd" strokeWidth="1.8" />
        <g className="svg-boss-claw-l"><path d="M18 58 L32 48 L28 72 Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.4" /></g>
        <g className="svg-boss-claw-r"><path d="M114 58 L100 48 L104 72 Z" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.4" /></g>
        {/* Hammerhead T-Crest + Crimson Pirate Bandana */}
        <rect x="26" y="34" width="80" height="22" rx="11" fill="url(#sharkBody)" stroke="#93c5fd" strokeWidth="2" />
        <path d="M38 34 Q66 24 94 34 L90 42 Q66 36 42 42 Z" fill="#dc2626" stroke="#fde047" strokeWidth="1.2" />
        <ellipse cx="66" cy="64" rx="28" ry="26" fill="url(#sharkBody)" stroke="#93c5fd" strokeWidth="2" />
        <circle cx="38" cy="45" r="4.2" fill="#fde047" />
        <circle cx="94" cy="45" r="4.2" fill="#fde047" />
        <circle cx="38" cy="45" r="1.8" fill="#0f172a" />
        <circle cx="94" cy="45" r="1.8" fill="#0f172a" />
        <path className="svg-boss-jaw" d="M44 68 Q66 90 88 68 Z" fill="#09152b" stroke="#bae6fd" strokeWidth="1.6" />
        <path className="svg-boss-jaw" d="M48 70 L53 79 L58 71 L66 80 L74 71 L79 79 L84 70" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (isPirate && biome === 'cave') {
    // Kankra-Rex — Armored Pirate Cannon-Crab Creature
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 132 122" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="crabShell" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fca5a5" />
            <stop offset="55%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#450a0a" />
          </radialGradient>
        </defs>
        <ellipse cx="66" cy="110" rx="40" ry="7" fill="rgba(220,38,38,0.34)" />
        <circle className="svg-boss-halo" cx="66" cy="60" r="43" stroke="#fb923c" strokeWidth="2" strokeDasharray="6 6" opacity="0.6" />
        <g className="svg-boss-claw-l">
          <path d="M14 54 C6 34, 24 20, 38 36 L26 48 L40 52 C32 66, 18 68, 14 54 Z" fill="#ef4444" stroke="#fde047" strokeWidth="1.8" />
        </g>
        <g className="svg-boss-claw-r">
          <path d="M118 54 C126 34, 108 20, 94 36 L106 48 L92 52 C100 66, 114 68, 118 54 Z" fill="#ef4444" stroke="#fde047" strokeWidth="1.8" />
        </g>
        <ellipse cx="66" cy="64" rx="31" ry="25" fill="url(#crabShell)" stroke="#fed7aa" strokeWidth="2.2" />
        <circle className="svg-boss-core" cx="66" cy="48" r="5" fill="#fde047" stroke="#7c2d12" strokeWidth="1.5" />
        <circle cx="52" cy="36" r="5.5" fill="#1e293b" stroke="#fde047" strokeWidth="1.4" />
        <circle cx="80" cy="36" r="5.5" fill="#1e293b" stroke="#fde047" strokeWidth="1.4" />
        <circle cx="52" cy="36" r="2.2" fill="#38bdf8" />
        <circle cx="80" cy="36" r="2.2" fill="#38bdf8" />
        <path className="svg-boss-jaw" d="M52 72 L58 80 L66 74 L74 80 L80 72" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (isPirate && biome === 'falls') {
    // Nagin-Tide — Electric Reef Manta-Eel Creature
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 132 122" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="mantaWing" x1="10" y1="20" x2="122" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="50%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
        </defs>
        <ellipse cx="66" cy="110" rx="38" ry="7" fill="rgba(56,189,248,0.36)" />
        <circle className="svg-boss-sonar" cx="66" cy="58" r="38" stroke="#fde047" strokeWidth="2" opacity="0.65" />
        <path className="svg-wing-l" d="M54 54 C18 14, 4 36, 12 68 C26 62, 38 66, 52 70 Z" fill="url(#mantaWing)" stroke="#a5f3fc" strokeWidth="1.6" />
        <path className="svg-wing-r" d="M78 54 C114 14, 128 36, 120 68 C106 62, 94 66, 80 70 Z" fill="url(#mantaWing)" stroke="#a5f3fc" strokeWidth="1.6" />
        <ellipse cx="66" cy="58" rx="22" ry="27" fill="#0c4a6e" stroke="#7dd3fc" strokeWidth="2" />
        <circle className="svg-boss-core" cx="66" cy="39" r="5" fill="#fde047" stroke="#fff" strokeWidth="1.4" />
        <ellipse cx="56" cy="53" rx="4.5" ry="3.4" fill="#fef08a" />
        <ellipse cx="76" cy="53" rx="4.5" ry="3.4" fill="#fef08a" />
        <path className="svg-boss-jaw" d="M56 70 Q66 80 76 70" stroke="#7dd3fc" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (isPirate && biome === 'ocean') {
    // Sindhu-Tusk — Armored Sea-Walrus Corsair Creature
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 132 122" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="walrusSkin" cx="42%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="55%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0f172a" />
          </radialGradient>
        </defs>
        <ellipse cx="66" cy="110" rx="40" ry="7" fill="rgba(56,189,248,0.34)" />
        <circle className="svg-boss-halo" cx="66" cy="56" r="44" stroke="#38bdf8" strokeWidth="2" strokeDasharray="8 5" opacity="0.6" />
        <ellipse className="svg-wing-l" cx="26" cy="64" rx="16" ry="22" fill="#1e293b" stroke="#7dd3fc" strokeWidth="1.6" />
        <ellipse className="svg-wing-r" cx="106" cy="64" rx="16" ry="22" fill="#1e293b" stroke="#7dd3fc" strokeWidth="1.6" />
        <circle cx="66" cy="54" r="29" fill="url(#walrusSkin)" stroke="#cbd5e1" strokeWidth="2" />
        {/* Tricorne Pirate Crest */}
        <path d="M36 34 L66 16 L96 34 L82 40 L50 40 Z" fill="#1e293b" stroke="#fbbf24" strokeWidth="1.8" />
        <circle className="svg-boss-core" cx="66" cy="29" r="4" fill="#ef4444" />
        <path d="M46 66 L38 96 L52 72 Z" fill="#fffbeb" stroke="#d97706" strokeWidth="1.4" />
        <path d="M86 66 L94 96 L80 72 Z" fill="#fffbeb" stroke="#d97706" strokeWidth="1.4" />
        <circle cx="54" cy="49" r="3.6" fill="#fde047" />
        <circle cx="78" cy="49" r="4.5" fill="#0f172a" stroke="#fbbf24" strokeWidth="1.4" />
        <path className="svg-boss-jaw" d="M52 64 Q66 74 80 64" stroke="#cbd5e1" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (isPirate && biome === 'cave-water') {
    // Shat-Bahu — Phantom Cuttlefish Ghost Creature
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 132 122" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="octoGhost" cx="45%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#a5f3fc" />
            <stop offset="55%" stopColor="#0891b2" />
            <stop offset="100%" stopColor="#164e63" />
          </radialGradient>
        </defs>
        <ellipse cx="66" cy="110" rx="36" ry="7" fill="rgba(34,211,238,0.34)" />
        <circle className="svg-boss-halo" cx="66" cy="58" r="43" stroke="#22d3ee" strokeWidth="1.8" strokeDasharray="5 6" opacity="0.65" />
        <g className="svg-kraken-l"><path d="M46 72 C24 84, 16 104, 30 112 C38 98, 46 88, 56 80 Z" fill="#0e7490" stroke="#a5f3fc" strokeWidth="1.4" /></g>
        <g className="svg-kraken-r"><path d="M86 72 C108 84, 116 104, 102 112 C94 98, 86 88, 76 80 Z" fill="#0e7490" stroke="#a5f3fc" strokeWidth="1.4" /></g>
        <circle className="svg-orb-float" cx="24" cy="38" r="4.5" fill="#67e8f9" />
        <circle className="svg-orb-float" cx="108" cy="38" r="4.5" fill="#67e8f9" />
        <ellipse cx="66" cy="52" rx="26" ry="30" fill="url(#octoGhost)" stroke="#cffafe" strokeWidth="2" />
        <circle className="svg-boss-core" cx="66" cy="35" r="5.5" fill="#fde047" stroke="#0891b2" strokeWidth="1.5" />
        <ellipse cx="55" cy="55" rx="5" ry="3.5" fill="#fef08a" />
        <ellipse cx="77" cy="55" rx="5" ry="3.5" fill="#fef08a" />
        <path className="svg-boss-jaw" d="M58 69 Q66 77 74 69" stroke="#e0f2fe" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (isPirate && biome === 'island') {
    // Agni-Makara — Volcanic Sea-Turtle Chimera Creature
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 132 122" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="lavaShell" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="55%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#450a0a" />
          </radialGradient>
        </defs>
        <ellipse cx="66" cy="110" rx="38" ry="7" fill="rgba(249,115,22,0.38)" />
        <circle className="svg-boss-halo" cx="66" cy="58" r="44" stroke="#fb923c" strokeWidth="2" strokeDasharray="7 5" opacity="0.65" />
        <path className="svg-dragon-fire" d="M46 32 C54 10, 66 4, 66 20 C72 6, 84 12, 86 32 Z" fill="#fb923c" opacity="0.92" />
        <path className="svg-wing-l" d="M30 62 C10 56, 8 78, 28 82 Z" fill="#9a3412" stroke="#fdba74" strokeWidth="1.6" />
        <path className="svg-wing-r" d="M102 62 C122 56, 124 78, 104 82 Z" fill="#9a3412" stroke="#fdba74" strokeWidth="1.6" />
        <path d="M24 62 C24 24, 108 24, 108 62 Z" fill="url(#lavaShell)" stroke="#fef08a" strokeWidth="2.2" />
        <circle className="svg-boss-core" cx="66" cy="46" r="6" fill="#fde047" />
        <circle cx="66" cy="74" r="20" fill="#7c2d12" stroke="#fdba74" strokeWidth="2" />
        <circle cx="57" cy="70" r="3.4" fill="#fde047" />
        <circle cx="75" cy="70" r="3.4" fill="#fde047" />
        <path className="svg-boss-jaw" d="M56 82 L61 88 L66 82 L71 88 L76 82" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'cave') {
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 130 120" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="batWing" x1="10" y1="20" x2="120" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9d7fd1" />
            <stop offset="100%" stopColor="#1e172c" />
          </linearGradient>
          <radialGradient id="batBody" cx="42%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#65538f" />
            <stop offset="100%" stopColor="#1c1529" />
          </radialGradient>
        </defs>
        <ellipse cx="65" cy="108" rx="34" ry="7" fill="rgba(0,0,0,0.45)" />
        <circle className="svg-boss-sonar" cx="65" cy="56" r="38" stroke="#e879f9" strokeWidth="2" opacity="0.6" />
        <circle className="svg-boss-halo" cx="65" cy="56" r="42" stroke={haloColor} strokeWidth="1.6" strokeDasharray="6 6" opacity="0.55" />
        <path className="svg-wing-l" d="M52 54 C20 10, 4 24, 5 60 C17 53, 24 63, 33 56 C40 64, 46 60, 52 66 Z" fill="url(#batWing)" stroke="#c4b5fd" strokeWidth="1.5" />
        <path className="svg-wing-r" d="M78 54 C110 10, 126 24, 125 60 C113 53, 106 63, 97 56 C90 64, 84 60, 78 66 Z" fill="url(#batWing)" stroke="#c4b5fd" strokeWidth="1.5" />
        <path d="M48 34 L38 10 L58 26 Z" fill="#4c3b70" stroke="#c4b5fd" strokeWidth="1.4" />
        <path d="M82 34 L92 10 L72 26 Z" fill="#4c3b70" stroke="#c4b5fd" strokeWidth="1.4" />
        <ellipse cx="65" cy="56" rx="22" ry="26" fill="url(#batBody)" stroke="#a78bfa" strokeWidth="2" />
        <circle className="svg-boss-core" cx="65" cy="39" r="3.5" fill="#e879f9" />
        <ellipse cx="56" cy="50" rx="5.2" ry="3.6" fill="#f0abfc" />
        <ellipse cx="74" cy="50" rx="5.2" ry="3.6" fill="#f0abfc" />
        <circle cx="56" cy="50" r="1.7" fill="#fff" />
        <circle cx="74" cy="50" r="1.7" fill="#fff" />
        <path className="svg-boss-jaw" d="M54 64 L58 73 L62 65 L68 65 L72 73 L76 64" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (biome === 'falls') {
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 130 124" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="eleSkin" cx="40%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#94eef7" />
            <stop offset="55%" stopColor="#3c96ad" />
            <stop offset="100%" stopColor="#164659" />
          </radialGradient>
        </defs>
        <ellipse cx="65" cy="112" rx="38" ry="7.5" fill="rgba(0,0,0,0.42)" />
        <circle className="svg-boss-halo" cx="65" cy="52" r="44" stroke={haloColor} strokeWidth="2" strokeDasharray="8 5" opacity="0.58" />
        <ellipse className="svg-wing-l" cx="25" cy="55" rx="19" ry="26" fill="#328299" stroke="#a6edf2" strokeWidth="2" />
        <ellipse className="svg-wing-r" cx="105" cy="55" rx="19" ry="26" fill="#328299" stroke="#a6edf2" strokeWidth="2" />
        <circle cx="65" cy="52" r="28" fill="url(#eleSkin)" stroke="#c7f8ff" strokeWidth="2" />
        <path d="M44 34 L65 20 L86 34 L79 44 L51 44 Z" fill="#f5c346" stroke="#8a5e18" strokeWidth="1.5" />
        <circle className="svg-boss-core" cx="65" cy="32" r="4" fill="#38bdf8" stroke="#fff" strokeWidth="1" />
        <path d="M44 62 C30 72, 26 86, 36 93 C41 85, 45 76, 51 67 Z" fill="#fffbe8" stroke="#c9b47b" strokeWidth="1.5" />
        <path d="M86 62 C100 72, 104 86, 94 93 C89 85, 85 76, 79 67 Z" fill="#fffbe8" stroke="#c9b47b" strokeWidth="1.5" />
        <path className="svg-boss-jaw" d="M58 60 C58 84, 66 98, 79 92 C83 89, 82 81, 75 82 C70 83, 69 72, 72 60 Z" fill="#39859c" stroke="#b6f3fa" strokeWidth="1.6" />
        <g className="svg-water-jet">
          <path d="M81 86 Q95 76 105 90" stroke="#7dd3fc" strokeWidth="3" strokeLinecap="round" />
          <circle cx="107" cy="94" r="3" fill="#e0f2fe" />
          <circle cx="98" cy="96" r="2.2" fill="#38bdf8" />
        </g>
        <circle cx="52" cy="50" r="3.5" fill="#fff176" />
        <circle cx="78" cy="50" r="3.5" fill="#fff176" />
        <circle cx="52" cy="50" r="1.6" fill="#182b33" />
        <circle cx="78" cy="50" r="1.6" fill="#182b33" />
      </svg>
    );
  }
  if (biome === 'ocean') {
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 130 120" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="makaraScale" cx="40%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#6cf5d5" />
            <stop offset="55%" stopColor="#269e8e" />
            <stop offset="100%" stopColor="#0f4252" />
          </radialGradient>
        </defs>
        <ellipse cx="65" cy="108" rx="38" ry="7" fill="rgba(14,165,233,0.38)" />
        <circle className="svg-boss-halo" cx="65" cy="60" r="44" stroke={haloColor} strokeWidth="2.2" strokeDasharray="8 5" opacity="0.65" />
        <path className="svg-wing-l" d="M32 58 C12 42, 8 64, 24 72 Z" fill="#1d7a8c" stroke="#99f6e4" strokeWidth="1.5" />
        <path className="svg-wing-r" d="M98 58 C118 42, 122 64, 106 72 Z" fill="#1d7a8c" stroke="#99f6e4" strokeWidth="1.5" />
        <path d="M36 30 L45 14 L54 27 L65 10 L76 27 L85 14 L94 30 Z" fill="#2aa3a0" stroke="#9ffae8" strokeWidth="1.4" />
        <ellipse cx="65" cy="60" rx="34" ry="27" fill="url(#makaraScale)" stroke="#98f5ea" strokeWidth="2" />
        <circle className="svg-boss-core" cx="65" cy="36" r="4" fill="#38bdf8" stroke="#fff" strokeWidth="1" />
        <path className="svg-boss-jaw" d="M34 65 Q65 90 96 65" fill="#103d4d" stroke="#7de8db" strokeWidth="2" />
        <path className="svg-boss-jaw" d="M42 68 L46 77 L52 70 L58 79 L65 71 L72 79 L78 70 L84 77 L88 68" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <ellipse cx="49" cy="47" rx="5" ry="3.5" fill="#ffe66d" />
        <ellipse cx="81" cy="47" rx="5" ry="3.5" fill="#ffe66d" />
        <rect x="48" y="44" width="2" height="6" fill="#0d2630" />
        <rect x="80" y="44" width="2" height="6" fill="#0d2630" />
      </svg>
    );
  }
  if (biome === 'cave-water') {
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 130 120" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="shellGrad" cx="40%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#8ff5e8" />
            <stop offset="55%" stopColor="#359da1" />
            <stop offset="100%" stopColor="#134559" />
          </radialGradient>
        </defs>
        <ellipse cx="65" cy="108" rx="36" ry="7" fill="rgba(20,184,166,0.38)" />
        <circle className="svg-boss-halo" cx="65" cy="62" r="43" stroke={haloColor} strokeWidth="2" strokeDasharray="5 6" opacity="0.62" />
        <circle className="svg-chrono-ring-rev" cx="65" cy="62" r="35" stroke="#a7f3d0" strokeWidth="1.5" strokeDasharray="3 8" opacity="0.7" />
        <path d="M20 65 C20 26, 110 26, 110 65 Z" fill="url(#shellGrad)" stroke="#c7fff8" strokeWidth="2.2" />
        <path className="svg-boss-core" d="M44 45 L65 34 L86 45 L80 62 L50 62 Z" stroke="#fff099" strokeWidth="2.2" fill="#21728a" />
        <circle className="svg-orb-float" cx="22" cy="36" r="4.5" fill="#67e8f9" stroke="#fff" strokeWidth="1" />
        <circle className="svg-orb-float" cx="108" cy="36" r="4.5" fill="#67e8f9" stroke="#fff" strokeWidth="1" />
        <circle cx="65" cy="76" r="19" fill="#329aa3" stroke="#b6f7f2" strokeWidth="2" />
        <circle cx="57" cy="73" r="3.4" fill="#fff078" />
        <circle cx="73" cy="73" r="3.4" fill="#fff078" />
        <circle cx="57" cy="73" r="1.5" fill="#102c36" />
        <circle cx="73" cy="73" r="1.5" fill="#102c36" />
        <path className="svg-boss-jaw" d="M56 84 Q65 91 74 84" stroke="#d5fffb" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (biome === 'island') {
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 130 120" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="sunPlume" cx="50%" cy="55%" r="55%">
            <stop offset="0%" stopColor="#fff7a8" />
            <stop offset="60%" stopColor="#f29132" />
            <stop offset="100%" stopColor="#99281f" />
          </radialGradient>
        </defs>
        <ellipse cx="65" cy="108" rx="36" ry="7" fill="rgba(249,115,22,0.38)" />
        <circle className="svg-boss-halo" cx="65" cy="56" r="45" stroke={haloColor} strokeWidth="2" strokeDasharray="7 5" opacity="0.65" />
        <g className="svg-plume-fan">
          <path d="M12 74 C10 20, 120 20, 118 74 C96 66, 34 66, 12 74 Z" fill="url(#sunPlume)" stroke="#ffe58c" strokeWidth="2" />
          <circle cx="32" cy="48" r="5.5" fill="#2ad4c9" stroke="#fff3a8" strokeWidth="1.5" />
          <circle cx="65" cy="30" r="6" fill="#2ad4c9" stroke="#fff3a8" strokeWidth="1.5" />
          <circle cx="98" cy="48" r="5.5" fill="#2ad4c9" stroke="#fff3a8" strokeWidth="1.5" />
        </g>
        <path className="svg-dragon-fire" d="M55 34 L65 18 L75 34 Z" fill="#fde047" />
        <ellipse cx="65" cy="74" rx="18" ry="23" fill="#266d7a" stroke="#ffdf7d" strokeWidth="2" />
        <circle cx="65" cy="54" r="13" fill="#2e8b96" stroke="#ffdf7d" strokeWidth="1.8" />
        <path className="svg-boss-jaw" d="M61 57 L65 67 L69 57 Z" fill="#ffd059" />
        <circle cx="60" cy="52" r="2.4" fill="#fff6b8" />
        <circle cx="70" cy="52" r="2.4" fill="#fff6b8" />
      </svg>
    );
  }
  if (biome === 'citadel') {
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 136 128" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="dragonBody" cx="40%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#ff6b42" />
            <stop offset="50%" stopColor="#a82229" />
            <stop offset="100%" stopColor="#3d0b1a" />
          </radialGradient>
          <linearGradient id="dragonWing" x1="10" y1="20" x2="125" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffb354" />
            <stop offset="100%" stopColor="#69121b" />
          </linearGradient>
        </defs>
        <ellipse cx="68" cy="114" rx="44" ry="8" fill="rgba(220,38,38,0.42)" />
        <circle className="svg-boss-halo" cx="68" cy="58" r="46" stroke="#fb7185" strokeWidth="2.2" strokeDasharray="9 5" opacity="0.68" />
        <path className="svg-wing-l" d="M52 54 C14 10, 2 24, 6 64 C22 54, 34 62, 50 66 Z" fill="url(#dragonWing)" stroke="#ffd275" strokeWidth="1.6" />
        <path className="svg-wing-r" d="M84 54 C122 10, 134 24, 130 64 C114 54, 102 62, 86 66 Z" fill="url(#dragonWing)" stroke="#ffd275" strokeWidth="1.6" />
        <path d="M46 33 L32 10 L56 26 Z" fill="#ffd166" stroke="#854512" strokeWidth="1.4" />
        <path d="M90 33 L104 10 L80 26 Z" fill="#ffd166" stroke="#854512" strokeWidth="1.4" />
        <path d="M54 27 L61 11 L68 23 L75 11 L82 27 Z" fill="#ffe17d" />
        <ellipse cx="68" cy="58" rx="25" ry="27" fill="url(#dragonBody)" stroke="#ffc966" strokeWidth="2" />
        <ellipse cx="68" cy="70" rx="16" ry="11" fill="#ffc46b" opacity="0.22" />
        <path d="M51 47 L62 51 L53 54 Z" fill="#fff266" />
        <path d="M85 47 L74 51 L83 54 Z" fill="#fff266" />
        <path className="svg-dragon-fire" d="M58 78 C54 96, 62 106, 68 112 C74 106, 82 96, 78 78 Q68 88 58 78 Z" fill="#fb923c" opacity="0.9" />
        <path className="svg-dragon-fire" d="M62 79 C61 90, 65 98, 68 103 C71 98, 75 90, 74 79 Z" fill="#fef08a" />
        <path className="svg-boss-jaw" d="M54 71 L58 80 L63 72 L73 72 L78 80 L82 71" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <circle className="svg-boss-core" cx="68" cy="60" r="5" fill="#fde047" stroke="#f97316" strokeWidth="1.4" />
      </svg>
    );
  }
  // Default 'forest': Banraksh — Animated Bengal Tiger Guardian
  return (
    <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 130 120" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="tigerFur" cx="40%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#ffc96b" />
          <stop offset="55%" stopColor="#eb7d2d" />
          <stop offset="100%" stopColor="#943910" />
        </radialGradient>
      </defs>
      <ellipse cx="65" cy="108" rx="38" ry="7" fill="rgba(0,0,0,0.42)" />
      <circle className="svg-boss-halo" cx="65" cy="58" r="43" stroke={haloColor} strokeWidth="2" strokeDasharray="6 5" opacity="0.58" />
      <g className="svg-boss-claw-l">
        <path d="M16 58 L28 48 M12 66 L26 57 M14 74 L28 67" stroke="#fef08a" strokeWidth="3.2" strokeLinecap="round" />
      </g>
      <g className="svg-boss-claw-r">
        <path d="M114 58 L102 48 M118 66 L104 57 M116 74 L102 67" stroke="#fef08a" strokeWidth="3.2" strokeLinecap="round" />
      </g>
      <circle cx="36" cy="30" r="11" fill="#e07428" stroke="#45210d" strokeWidth="2" />
      <circle cx="94" cy="30" r="11" fill="#e07428" stroke="#45210d" strokeWidth="2" />
      <circle cx="65" cy="58" r="32" fill="url(#tigerFur)" stroke="#4f250c" strokeWidth="2.2" />
      <path d="M65 26 L61 39 L65 37 L69 39 Z" fill="#2d1709" />
      <circle className="svg-boss-core" cx="65" cy="44" r="3.2" fill="#4ade80" />
      <path d="M36 52 L48 56 L38 61 Z" fill="#2d1709" />
      <path d="M94 52 L82 56 L92 61 Z" fill="#2d1709" />
      <ellipse cx="65" cy="70" rx="16" ry="12" fill="#fff2de" />
      <path d="M59 64 L71 64 L65 71 Z" fill="#b84237" />
      <path d="M40 68 L28 65 M40 72 L29 74 M90 68 L102 65 M90 72 L101 74" stroke="#3b1d0c" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
      <ellipse cx="52" cy="51" rx="4.5" ry="3.5" fill="#ffe66d" />
      <ellipse cx="78" cy="51" rx="4.5" ry="3.5" fill="#ffe66d" />
      <circle cx="52" cy="51" r="1.8" fill="#1a110a" />
      <circle cx="78" cy="51" r="1.8" fill="#1a110a" />
      <path className="svg-boss-jaw" d="M57 74 L60 83 L63 75 M67 75 L70 83 L73 74" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </svg>
  );
}


export function ArenaIconSvg({ kind = 'sword', size = 32, className = '' }) {
  if (kind === 'eclipse-quest') {
    return (
      <svg className={`arena-svg arena-icon-svg ${className}`} width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="22" fill="#311042" stroke="#f59e0b" strokeWidth="2.5" />
        <circle cx="32" cy="32" r="14" fill="#090717" stroke="#f43f5e" strokeWidth="1.8" />
        <path d="M16 48 L48 16" stroke="#fde047" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="32" cy="32" r="4.2" fill="#c084fc" />
      </svg>
    );
  }
  if (kind === 'atlas') {
    return (
      <svg className={`arena-svg arena-icon-svg ${className}`} width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect x="10" y="14" width="44" height="36" rx="6" fill="#e7d4a8" stroke="#7c4a1a" strokeWidth="2.5" />
        <path d="M18 40 C26 24, 38 42, 46 22" stroke="#b91c1c" strokeWidth="2.5" strokeDasharray="4 3" fill="none" />
        <circle cx="18" cy="40" r="3" fill="#15803d" />
        <circle cx="46" cy="22" r="3.4" fill="#b91c1c" />
      </svg>
    );
  }
  if (kind === 'pirate-quest') {
    return (
      <svg className={`arena-svg arena-icon-svg ${className}`} width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="24" fill="#0ea5e9" opacity="0.18" />
        <path d="M14 50 L48 16 M50 50 L16 16" stroke="#e2e8f0" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="32" cy="30" r="12" fill="#0f172a" stroke="#fbbf24" strokeWidth="2.2" />
        <circle cx="27.5" cy="29" r="2.3" fill="#38bdf8" />
        <circle cx="36.5" cy="29" r="2.3" fill="#f43f5e" />
        <path d="M27 36 L30 39 L34 39 L37 36" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === 'sun-crown') {
    return (
      <svg className={`arena-svg arena-icon-svg ${className}`} width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="sunCrownGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff7b2" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="24" fill="url(#sunCrownGlow)" opacity="0.22" />
        <path d="M12 43 L16 20 L25 30 L32 11 L39 30 L48 20 L52 43 Z" fill="url(#sunCrownGlow)" stroke="#fde68a" strokeWidth="2" strokeLinejoin="round" />
        <rect x="12" y="43" width="40" height="7" rx="3" fill="#d97706" stroke="#fef3c7" strokeWidth="1.5" />
        <circle cx="32" cy="27" r="4" fill="#38bdf8" stroke="#fff" strokeWidth="1.4" />
        <circle cx="20" cy="34" r="2.6" fill="#fb7185" />
        <circle cx="44" cy="34" r="2.6" fill="#34d399" />
      </svg>
    );
  }
  if (kind === 'queen-quest') {
    return (
      <svg className={`arena-svg arena-icon-svg ${className}`} width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="queenCrownG" x1="12" y1="14" x2="52" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="60%" stopColor="#e59a28" />
            <stop offset="100%" stopColor="#9d174d" />
          </linearGradient>
        </defs>
        <circle cx="32" cy="32" r="24" fill="#f43f5e" opacity="0.16" />
        <path d="M14 42 L18 22 L27 31 L32 14 L37 31 L46 22 L50 42 Z" fill="url(#queenCrownG)" stroke="#fde68a" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M22 46 Q32 54 42 46" stroke="#fb7185" strokeWidth="3" strokeLinecap="round" fill="none" />
        <circle cx="32" cy="29" r="3.6" fill="#34d399" stroke="#fff" strokeWidth="1.2" />
      </svg>
    );
  }
  if (kind === 'chest') {
    return (
      <svg className={`arena-svg arena-icon-svg ${className}`} width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect x="10" y="24" width="44" height="28" rx="6" fill="#7c421a" stroke="#f5c346" strokeWidth="2.4" />
        <path d="M10 30 Q32 16 54 30" fill="#a85b24" stroke="#f5c346" strokeWidth="2" />
        <rect x="27" y="27" width="10" height="12" rx="3" fill="#fde047" stroke="#92400e" strokeWidth="1.4" />
        <circle cx="32" cy="33" r="2.2" fill="#dc2626" />
      </svg>
    );
  }
  if (kind === 'compass') {
    return (
      <svg className={`arena-svg arena-icon-svg ${className}`} width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="23" fill="#1e3a2f" stroke="#eab308" strokeWidth="2.8" />
        <polygon points="32,12 37,32 32,29 27,32" fill="#ef4444" />
        <polygon points="32,52 37,32 32,35 27,32" fill="#e2e8f0" />
        <circle cx="32" cy="32" r="3.2" fill="#fde047" />
      </svg>
    );
  }
  return (
    <svg className={`arena-svg arena-icon-svg ${className}`} width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d="M18 14 L32 8 L46 14 V31 C46 43 32 54 32 54 C32 54 18 43 18 31 Z" fill="#234e3b" stroke="#facc15" strokeWidth="2.4" />
      <path d="M32 16 L36 37 L32 42 L28 37 Z" fill="#e0f2fe" />
      <rect x="25" y="34" width="14" height="3.5" rx="1.5" fill="#fbbf24" />
    </svg>
  );
}
