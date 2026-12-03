import React, { memo } from 'react';

const BIOME_MONSTER_PALETTES = {
  forest: { light: '#86efac', mid: '#15803d', dark: '#052e16', accent: '#f472b6', glow: 'rgba(34,197,94,0.36)', eye: '#fef08a' },
  monsoon: { light: '#99f6e4', mid: '#0d9488', dark: '#042f2e', accent: '#38bdf8', glow: 'rgba(13,148,136,0.40)', eye: '#fde047' },
  desert: { light: '#fde68a', mid: '#d97706', dark: '#451a03', accent: '#f97316', glow: 'rgba(245,158,11,0.38)', eye: '#fef08a' },
  frost: { light: '#cffafe', mid: '#0284c7', dark: '#082f49', accent: '#67e8f9', glow: 'rgba(34,211,238,0.38)', eye: '#e0f2fe' },
  dwarf: { light: '#fdba74', mid: '#c2410c', dark: '#270b04', accent: '#fde047', glow: 'rgba(249,115,22,0.40)', eye: '#fef08a' },
  citadel: { light: '#fda4af', mid: '#b91c1c', dark: '#3b0712', accent: '#fbbf24', glow: 'rgba(244,63,94,0.38)', eye: '#fef08a' },
  ocean: { light: '#7dd3fc', mid: '#0369a1', dark: '#082f49', accent: '#2dd4bf', glow: 'rgba(2,132,199,0.40)', eye: '#fde047' },
  'cave-water': { light: '#a5f3fc', mid: '#0e7490', dark: '#0c4a6e', accent: '#2dd4bf', glow: 'rgba(14,165,233,0.38)', eye: '#fde047' },
  cave: { light: '#d8b4fe', mid: '#6d28d9', dark: '#1e0a3c', accent: '#f0abfc', glow: 'rgba(168,85,247,0.40)', eye: '#f5d0fe' },
  falls: { light: '#bae6fd', mid: '#0369a1', dark: '#082f49', accent: '#7dd3fc', glow: 'rgba(56,189,248,0.38)', eye: '#fde047' },
  island: { light: '#fef08a', mid: '#dc2626', dark: '#450a0a', accent: '#2dd4bf', glow: 'rgba(249,115,22,0.40)', eye: '#fef9c3' },
  eclipse: { light: '#e9d5ff', mid: '#7e22ce', dark: '#090418', accent: '#fbbf24', glow: 'rgba(192,132,252,0.42)', eye: '#f43f5e' },
};

const CANONICAL_FINAL_ASURS = ['bandhanasur', 'kalidhwaj', 'vanrakshasur', 'himasur', 'kaalveer', 'samudrasur', 'shunyasur', 'vrikshasur', 'pretasur', 'bhasmasur', 'narakasur'];

function resolveArchetypeFromBossName(lowerName, stageIndex) {
  if (/pishach/.test(lowerName)) return 0;
  if (/makdi|bichhoo|karkat/.test(lowerName)) return 1;
  if (/tantrik/.test(lowerName)) return 2;
  if (/garuda|matsya/.test(lowerName)) return 3;
  if (/daitya|rakshas/.test(lowerName)) return 4;
  if (/dwarpal|senapati/.test(lowerName)) return 5;
  if (typeof stageIndex === 'number' && !Number.isNaN(stageIndex)) return ((stageIndex % 6) + 6) % 6;
  return null;
}

function stableSlug(text = '') {
  return String(text || 'boss').toLowerCase().replace(/[^a-z0-9]/g, '') || 'boss';
}

function _KingHeroSvg({ className = '', size = 76 }) {
  // Arav · Sovereign Blade — Sun-Gold Crowned Sovereign, Flowing Crimson Mantle & Radiant Greatsword
  return (
    <svg className={`arena-svg arena-hero-svg hero-king arena-king-svg ${className}`} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="aravAura" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.34" />
          <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kingCape" x1="12" y1="44" x2="54" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f97316" />
          <stop offset="48%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <linearGradient id="kingArmor" x1="36" y1="48" x2="84" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="52%" stopColor="#047857" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>
        <radialGradient id="kingSkin" cx="42%" cy="32%" r="62%">
          <stop offset="0%" stopColor="#ffe4cc" />
          <stop offset="65%" stopColor="#f0b27a" />
          <stop offset="100%" stopColor="#bd7442" />
        </radialGradient>
        <linearGradient id="kingGold" x1="25" y1="10" x2="85" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="45%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <linearGradient id="kingBlade" x1="90" y1="8" x2="108" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <circle cx="58" cy="56" r="48" fill="url(#aravAura)" />
      <circle className="svg-boss-halo" cx="58" cy="54" r="44" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="6 6" opacity="0.48" />
      <ellipse cx="58" cy="110" rx="34" ry="6.5" fill="rgba(180,83,9,0.28)" />
      {/* Flowing royal crimson cape */}
      <path className="svg-cape" d="M34 54 C10 68, 8 96, 20 108 L52 104 L48 54 Z" fill="url(#kingCape)" stroke="#fbbf24" strokeWidth="1.1" />
      <path className="svg-cape" d="M36 58 C22 72, 20 92, 26 103 L35 101 C30 89, 32 72, 40 60 Z" fill="#fed7aa" opacity="0.28" />
      {/* Winged Sovereign Pauldrons */}
      <path d="M24 58 L38 48 L46 66 L26 68 Z" fill="url(#kingGold)" stroke="#78350f" strokeWidth="1.3" />
      <path d="M90 58 L76 48 L68 66 L88 68 Z" fill="url(#kingGold)" stroke="#78350f" strokeWidth="1.3" />
      {/* Sculpted emerald-gold cuirass */}
      <path d="M37 54 C39 46, 77 46, 79 54 L83 98 C83 105, 33 105, 33 98 Z" fill="url(#kingArmor)" stroke="#fde047" strokeWidth="2" />
      <path d="M44 58 L58 75 L72 58" stroke="url(#kingGold)" strokeWidth="3.6" strokeLinecap="round" fill="none" />
      <polygon points="58,69 65,78 58,87 51,78" fill="#fef08a" stroke="#b45309" strokeWidth="1.2" />
      <circle cx="58" cy="78" r="3" fill="#ef4444" />
      <rect x="36" y="87" width="44" height="6" rx="2.5" fill="url(#kingGold)" />
      {/* Royal Hair, Chiseled Jaw & Determined Eyes */}
      <path d="M39 36 C36 20, 80 20, 77 36 L75 46 L41 46 Z" fill="#291711" />
      <circle cx="58" cy="39" r="15.5" fill="url(#kingSkin)" stroke="#8f5b38" strokeWidth="1.3" />
      <path d="M43 32 C46 21, 70 21, 73 32 C66 28, 50 28, 43 32 Z" fill="#291711" />
      <path d="M47 45 C49 54, 67 54, 69 45 C64 49, 52 49, 47 45 Z" fill="#3a2119" />
      <path d="M48 33 L56 35 M68 33 L60 35" stroke="#291711" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="52" cy="37.5" r="2.2" fill="#0f172a" />
      <circle cx="64" cy="37.5" r="2.2" fill="#0f172a" />
      <circle cx="52.7" cy="36.8" r="0.9" fill="#ffffff" />
      <circle cx="64.7" cy="36.8" r="0.9" fill="#ffffff" />
      {/* Sunburst Diadem Crown */}
      <path d="M41 28 L44 13 L52 21 L58 8 L64 21 L72 13 L75 28 Z" fill="url(#kingGold)" stroke="#78350f" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="58" cy="19" r="2.8" fill="#ef4444" stroke="#fef9c3" strokeWidth="0.9" />
      {/* Suryastra Radiant Greatsword */}
      <g className="svg-weapon">
        <path d="M96 10 L103 20 L100 68 L91 68 L90 20 Z" fill="url(#kingBlade)" stroke="#0369a1" strokeWidth="1.2" strokeLinejoin="round" />
        <line x1="96" y1="16" x2="96" y2="65" stroke="#ffffff" strokeWidth="1.8" />
        <path d="M82 67 L96 63 L110 67 L107 72 L85 72 Z" fill="url(#kingGold)" stroke="#78350f" strokeWidth="1.1" />
        <rect x="93" y="72" width="5.5" height="14" rx="2" fill="#5e3922" />
        <circle cx="95.8" cy="87" r="3.4" fill="url(#kingGold)" />
      </g>
    </svg>
  );
}

function _PlayableHeroSvg({ heroId = 'king', className = '', size = 76 }) {
  if (heroId === 'mage') {
    // Aria · Astral Sage — Flowing Starfield Mantle, Crescent Third-Eye Circlet & Orbiting Prism Staff
    return (
      <svg className={`arena-svg arena-hero-svg hero-mage ${className}`} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="ariaAura" cx="50%" cy="48%" r="52%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.34" />
            <stop offset="65%" stopColor="#6366f1" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="mageCloak" x1="25" y1="45" x2="86" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="55%" stopColor="#3730a3" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
          <radialGradient id="mageCrystal" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="52%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#0284c7" />
          </radialGradient>
        </defs>
        <circle cx="58" cy="56" r="48" fill="url(#ariaAura)" />
        <ellipse cx="58" cy="110" rx="34" ry="6.5" fill="rgba(56,189,248,0.28)" />
        {/* Floating Astral Ribbon */}
        <path className="svg-cape" d="M36 52 C10 66, 12 96, 26 108 L64 104 L52 52 Z" fill="#4f46e5" opacity="0.9" />
        <path className="svg-cape" d="M24 52 Q12 36 28 24 Q20 40 36 48 Z" fill="#38bdf8" opacity="0.58" />
        {/* Celestial Robes */}
        <path d="M38 54 C42 46, 74 46, 78 54 L85 104 C68 109, 48 109, 31 104 Z" fill="url(#mageCloak)" stroke="#67e8f9" strokeWidth="1.8" />
        <path d="M44 62 L58 78 L72 62" stroke="#fde047" strokeWidth="2.4" fill="none" />
        <polygon points="58,76 64,86 58,96 52,86" fill="url(#mageCrystal)" stroke="#fef08a" strokeWidth="1.2" />
        <circle cx="42" cy="88" r="1.4" fill="#fef08a" />
        <circle cx="72" cy="92" r="1.4" fill="#a5f3fc" />
        {/* Silver-Indigo Hair & Hood */}
        <path d="M36 38 C36 14, 80 14, 80 38 L78 55 L38 55 Z" fill="#312e81" stroke="#a5b4fc" strokeWidth="1.6" />
        <path d="M42 26 C38 36, 40 48, 44 54 L48 34 Z M74 26 C78 36, 76 48, 72 54 L68 34 Z" fill="#c7d2fe" />
        <circle cx="58" cy="39" r="14" fill="#ffe4cc" stroke="#c084fc" strokeWidth="1" />
        <path d="M47 34 Q52 31 56 34 M60 34 Q64 31 69 34" stroke="#312e81" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="52" cy="39" r="2.3" fill="#06b6d4" />
        <circle cx="64" cy="39" r="2.3" fill="#06b6d4" />
        <circle cx="52.6" cy="38.2" r="0.9" fill="#ffffff" />
        <circle cx="64.6" cy="38.2" r="0.9" fill="#ffffff" />
        {/* Crescent Star Circlet & Third-Eye Gem */}
        <path d="M48 24 Q58 14 68 24 Q58 20 48 24 Z" fill="#fde047" />
        <circle cx="58" cy="31" r="2" fill="#22d3ee" stroke="#fef08a" strokeWidth="0.9" />
        {/* Floating Chrono-Nova Prism Staff */}
        <g className="svg-weapon">
          <rect x="94" y="34" width="4.5" height="68" rx="2.2" fill="#64748b" stroke="#fde047" strokeWidth="1" />
          <circle className="svg-boss-halo" cx="96.2" cy="23" r="14" stroke="#22d3ee" strokeWidth="1.6" strokeDasharray="4 4" />
          <circle className="svg-chrono-ring-rev" cx="96.2" cy="23" r="10" stroke="#fde047" strokeWidth="1.2" strokeDasharray="3 4" />
          <polygon points="96.2,9 105,23 96.2,37 87.5,23" fill="url(#mageCrystal)" stroke="#ffffff" strokeWidth="1.4" />
        </g>
      </svg>
    );
  }
  if (heroId === 'assassin') {
    // Rudra · Crimson Striker — Sweeping Crimson Scarf, Spiked Oni Hair, & Dual Glowing Blood-Blades
    return (
      <svg className={`arena-svg arena-hero-svg hero-assassin ${className}`} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="rudraAura" cx="50%" cy="48%" r="52%">
            <stop offset="0%" stopColor="#ef4444" stopOpacity="0.34" />
            <stop offset="65%" stopColor="#991b1b" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#991b1b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sinArmor" x1="34" y1="48" x2="86" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="55%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#090d16" />
          </linearGradient>
        </defs>
        <circle cx="58" cy="56" r="48" fill="url(#rudraAura)" />
        <ellipse cx="58" cy="110" rx="34" ry="6.5" fill="rgba(220,38,38,0.28)" />
        {/* Dramatic Flame-Crimson Scarf */}
        <path className="svg-cape" d="M40 50 C10 48, 4 74, 14 96 C26 84, 36 72, 46 66 Z" fill="#dc2626" stroke="#fda4af" strokeWidth="1.2" />
        <path className="svg-cape" d="M36 56 C18 62, 16 78, 22 90 L38 72 Z" fill="#f97316" opacity="0.55" />
        {/* Dual Sweeping Curved Katanas */}
        <g className="svg-boss-claw-l">
          <path d="M18 26 C8 50, 20 72, 38 78 L42 71 C28 63, 20 46, 25 28 Z" fill="#f1f5f9" stroke="#ef4444" strokeWidth="1.6" />
          <path d="M14 38 Q22 52 34 64" stroke="#fca5a5" strokeWidth="1.4" opacity="0.7" fill="none" />
        </g>
        <g className="svg-weapon">
          <path d="M100 18 C112 44, 98 68, 80 78 L77 71 C91 63, 99 44, 94 21 Z" fill="#ffffff" stroke="#ef4444" strokeWidth="1.6" />
          <path d="M105 32 Q98 48 84 64" stroke="#fca5a5" strokeWidth="1.4" opacity="0.7" fill="none" />
        </g>
        {/* Crossed Shinobi Mail & Gold Sash */}
        <path d="M38 54 L78 54 L82 103 L34 103 Z" fill="url(#sinArmor)" stroke="#ef4444" strokeWidth="1.8" />
        <path d="M41 62 L75 86 M75 62 L41 86" stroke="#fbbf24" strokeWidth="2.6" />
        <rect x="36" y="86" width="44" height="5.5" rx="2" fill="#dc2626" stroke="#fbbf24" strokeWidth="0.9" />
        {/* Spiked Hair, Crimson Cowl & Slanted Fierce Hunter Eyes */}
        <path d="M42 28 L34 12 L48 22 L58 8 L68 22 L82 12 L74 28 Z" fill="#1e293b" stroke="#ef4444" strokeWidth="1.1" />
        <circle cx="58" cy="39" r="16" fill="#0f172a" stroke="#ef4444" strokeWidth="1.6" />
        <path d="M42 33 H74 L71 27 H45 Z" fill="#fbbf24" />
        <path d="M46 39 L56 42 L48 45 Z M70 39 L60 42 L68 45 Z" fill="#fef08a" />
        <circle cx="51" cy="41.5" r="1.4" fill="#ef4444" />
        <circle cx="65" cy="41.5" r="1.4" fill="#ef4444" />
        <path d="M43 46 L73 46 L70 57 L46 57 Z" fill="#b91c1c" stroke="#fca5a5" strokeWidth="1" />
      </svg>
    );
  }
  if (heroId === 'guardian') {
    // Kavach · Iron Sentinel — Lion-Crested Cobalt-Gold Paladin, Tower Aegis Shield & Sun-Halberd
    return (
      <svg className={`arena-svg arena-hero-svg hero-guardian ${className}`} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="kavachAura" cx="50%" cy="48%" r="52%">
            <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.32" />
            <stop offset="65%" stopColor="#eab308" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#eab308" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="palSteel" x1="30" y1="30" x2="88" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
        </defs>
        <circle cx="58" cy="56" r="48" fill="url(#kavachAura)" />
        <ellipse cx="58" cy="110" rx="36" ry="6.5" fill="rgba(37,99,235,0.26)" />
        {/* Royal Cobalt Crest Plume */}
        <path className="svg-cape" d="M56 14 C34 4, 24 22, 34 36 L58 26 Z" fill="#2563eb" stroke="#93c5fd" strokeWidth="1.4" />
        <path d="M48 16 C38 14, 32 22, 37 31" stroke="#bfdbfe" strokeWidth="1.3" opacity="0.7" fill="none" />
        {/* Heavy Winged Pauldrons */}
        <path d="M34 52 L16 62 L26 84 L42 76 Z" fill="#1e3a8a" stroke="#fbbf24" strokeWidth="1.8" />
        <path d="M84 52 L102 62 L92 84 L76 76 Z" fill="#1e3a8a" stroke="#fbbf24" strokeWidth="1.8" />
        {/* Imperial Gold-Blue Breastplate */}
        <path d="M37 54 C41 46, 77 46, 81 54 L85 102 L33 102 Z" fill="url(#palSteel)" stroke="#fef08a" strokeWidth="2" />
        <path d="M46 64 L59 80 L72 64" stroke="#1d4ed8" strokeWidth="3.2" fill="none" />
        <circle cx="59" cy="79" r="4.8" fill="#38bdf8" stroke="#fef08a" strokeWidth="1.4" />
        {/* Lion-Helm Visor */}
        <path d="M43 30 C43 16, 75 16, 75 30 L73 53 L45 53 Z" fill="#1e293b" stroke="#fbbf24" strokeWidth="2" />
        <rect x="49" y="34" width="20" height="5.5" rx="2.5" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="0.9" />
        <path d="M50 43 L59 49 L68 43" stroke="#fbbf24" strokeWidth="1.8" fill="none" />
        {/* Giant Etched Aegis Tower Shield */}
        <g className="svg-boss-claw-l">
          <path d="M12 52 L38 44 L38 86 C38 99, 25 108, 25 108 C25 108, 12 99, 12 86 Z" fill="#1d4ed8" stroke="#fde047" strokeWidth="2.4" />
          <path d="M25 54 V98 M17 72 H33" stroke="#60a5fa" strokeWidth="2.2" />
          <circle cx="25" cy="72" r="5" fill="#fde047" stroke="#ffffff" strokeWidth="1" />
        </g>
        {/* Twin-Edged Sun Halberd */}
        <g className="svg-weapon">
          <rect x="94" y="18" width="4.5" height="82" rx="2" fill="#78350f" />
          <path d="M96 8 L110 25 L96 42 Z" fill="#e0f2fe" stroke="#fbbf24" strokeWidth="1.8" />
          <path d="M94 18 L85 26 L94 34 Z" fill="#bae6fd" stroke="#fbbf24" strokeWidth="1.2" />
        </g>
      </svg>
    );
  }
  if (heroId === 'queen') {
    // Rani Seraphina · Warrior Queen — Lotus Crown, Crimson-Gold Battle Saree Mail & Radiant Lotus Rapier
    return (
      <svg className={`arena-svg arena-hero-svg hero-queen ${className}`} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="queenHeroAura" cx="50%" cy="48%" r="52%">
            <stop offset="0%" stopColor="#fb7185" stopOpacity="0.34" />
            <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="queenHeroGown" x1="34" y1="50" x2="86" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f43f5e" />
            <stop offset="55%" stopColor="#be185d" />
            <stop offset="100%" stopColor="#500724" />
          </linearGradient>
        </defs>
        <circle cx="58" cy="56" r="48" fill="url(#queenHeroAura)" />
        <ellipse cx="58" cy="110" rx="34" ry="6.5" fill="rgba(190,24,93,0.28)" />
        {/* Silk Golden Dupatta */}
        <path className="svg-cape" d="M35 50 C12 62, 10 92, 22 106 L48 99 L44 52 Z" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.2" opacity="0.95" />
        {/* Battle-Armored Lotus Bodice & Skirt */}
        <path d="M38 54 C42 46, 74 46, 78 54 L87 104 C69 109, 47 109, 29 104 Z" fill="url(#queenHeroGown)" stroke="#fde047" strokeWidth="1.9" />
        <path d="M44 57 L74 96" stroke="#fde047" strokeWidth="3.2" opacity="0.92" />
        <polygon points="58,64 64,73 58,82 52,73" fill="#34d399" stroke="#fef9c3" strokeWidth="1.3" />
        {/* Dark Braided Hair & Luminous Crowned Face */}
        <ellipse cx="58" cy="39" rx="19.5" ry="19.5" fill="#231412" />
        <circle cx="58" cy="40" r="14.5" fill="#ffe2c8" stroke="#f59e0b" strokeWidth="1" />
        <path d="M48 35 Q53 33 56 36 M60 36 Q63 33 68 35" stroke="#231412" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="52.5" cy="39" r="2.1" fill="#1e1411" />
        <circle cx="63.5" cy="39" r="2.1" fill="#1e1411" />
        <circle cx="53.1" cy="38.2" r="0.8" fill="#ffffff" />
        <circle cx="64.1" cy="38.2" r="0.8" fill="#ffffff" />
        <circle cx="58" cy="33.5" r="1.5" fill="#e11d48" />
        {/* Lotus Royal Crown */}
        <path d="M42 28 L47 15 L53 22 L58 9 L63 22 L69 15 L74 28 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="1.3" strokeLinejoin="round" />
        <circle cx="58" cy="19.5" r="2.6" fill="#10b981" stroke="#ffffff" strokeWidth="0.9" />
        {/* Radiant Lotus Scepter Rapier */}
        <g className="svg-weapon">
          <path d="M96 14 L101 24 L98 70 L93 70 L92 24 Z" fill="#fef9c3" stroke="#d97706" strokeWidth="1.3" />
          <circle cx="95.5" cy="69" r="6" fill="#f43f5e" stroke="#fde047" strokeWidth="1.5" />
          <rect x="93.5" y="74" width="4" height="12" rx="1.8" fill="#78350f" />
        </g>
      </svg>
    );
  }
  if (heroId === 'ranger') {
    // Vanraj · Forest Warden — Woodland Emerald Hood, Quiver & Strung Golden Aranya Longbow
    return (
      <svg className={`arena-svg arena-hero-svg hero-ranger ${className}`} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="vanrajAura" cx="50%" cy="48%" r="52%">
            <stop offset="0%" stopColor="#22c55e" stopOpacity="0.32" />
            <stop offset="65%" stopColor="#15803d" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#15803d" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="rangerCloak" x1="25" y1="44" x2="86" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#16a34a" />
            <stop offset="55%" stopColor="#166534" />
            <stop offset="100%" stopColor="#052e16" />
          </linearGradient>
        </defs>
        <circle cx="56" cy="56" r="48" fill="url(#vanrajAura)" />
        <ellipse cx="56" cy="110" rx="34" ry="6.5" fill="rgba(21,128,61,0.26)" />
        {/* Quiver with Fletched Arrows */}
        <rect x="26" y="34" width="8" height="30" rx="3" transform="rotate(-18 26 34)" fill="#78350f" stroke="#fde047" strokeWidth="1.1" />
        <path d="M22 24 L27 32 M27 22 L31 30 M32 24 L34 32" stroke="#4ade80" strokeWidth="2.4" strokeLinecap="round" />
        {/* Flowing Leaf Mantle */}
        <path className="svg-cape" d="M35 50 C14 66, 14 96, 26 106 L52 100 L48 52 Z" fill="#15803d" stroke="#86efac" strokeWidth="1.2" />
        {/* Forest Tunic & Leather Harness */}
        <path d="M37 54 C41 46, 75 46, 79 54 L83 102 C66 107, 46 107, 33 102 Z" fill="url(#rangerCloak)" stroke="#86efac" strokeWidth="1.7" />
        <path d="M40 58 L76 92 M76 58 L40 92" stroke="#d97706" strokeWidth="3.2" />
        <circle cx="58" cy="75" r="4.5" fill="#fde047" stroke="#14532d" strokeWidth="1.3" />
        {/* Emerald Hood + Feather & Hunter Face */}
        <path d="M37 38 C38 14, 78 14, 79 38 L76 54 L40 54 Z" fill="#14532d" stroke="#4ade80" strokeWidth="1.7" />
        <path d="M68 20 L86 8 L76 26 Z" fill="#facc15" stroke="#15803d" strokeWidth="1" />
        <circle cx="58" cy="39" r="14" fill="#f6c79c" stroke="#14532d" strokeWidth="1.2" />
        <path d="M47 34 L56 37 M69 34 L60 37" stroke="#052e16" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="52.5" cy="39" r="2.1" fill="#064e3b" />
        <circle cx="63.5" cy="39" r="2.1" fill="#064e3b" />
        {/* Glowing Aranya Longbow & Spirit Arrow */}
        <g className="svg-weapon">
          <path d="M88 18 C108 38, 108 76, 88 96" stroke="#fde047" strokeWidth="4" strokeLinecap="round" fill="none" />
          <line x1="88" y1="20" x2="88" y2="94" stroke="#bbf7d0" strokeWidth="1.4" />
          <line x1="76" y1="57" x2="112" y2="57" stroke="#4ade80" strokeWidth="2.6" strokeLinecap="round" />
          <polygon points="116,57 107,52 107,62" fill="#fde047" />
        </g>
      </svg>
    );
  }
  if (heroId === 'princess') {
    // Rajkumari Ananya · Crown Princess — Lavender-Pink Star Tiara, Crescent Hair & Twin Moon-Petal Blades
    return (
      <svg className={`arena-svg arena-hero-svg hero-princess ${className}`} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="ananyaAura" cx="50%" cy="48%" r="52%">
            <stop offset="0%" stopColor="#ec4899" stopOpacity="0.32" />
            <stop offset="65%" stopColor="#a855f7" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="ananyaDress" x1="34" y1="48" x2="84" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ec4899" />
            <stop offset="55%" stopColor="#9333ea" />
            <stop offset="100%" stopColor="#4c1d95" />
          </linearGradient>
        </defs>
        <circle cx="58" cy="56" r="48" fill="url(#ananyaAura)" />
        <ellipse cx="58" cy="110" rx="34" ry="6.5" fill="rgba(168,85,247,0.28)" />
        {/* Floating Twin Celestial Moon-Fans / Blades */}
        <g className="svg-boss-claw-l">
          <path d="M16 42 C10 58, 18 76, 36 80 L34 66 C26 60, 24 50, 26 42 Z" fill="#fef08a" stroke="#ec4899" strokeWidth="1.6" />
        </g>
        <g className="svg-weapon">
          <path d="M100 36 C108 54, 100 74, 82 78 L84 64 C92 58, 94 48, 91 38 Z" fill="#ffffff" stroke="#a855f7" strokeWidth="1.7" />
        </g>
        {/* Lotus Sash & Princess Battle Skirt */}
        <path className="svg-cape" d="M36 52 C18 68, 16 96, 28 106 L54 100 L48 54 Z" fill="#f472b6" opacity="0.72" />
        <path d="M38 54 C42 46, 74 46, 78 54 L86 104 C68 109, 48 109, 30 104 Z" fill="url(#ananyaDress)" stroke="#f9a8d4" strokeWidth="1.8" />
        <path d="M46 62 L58 76 L70 62" stroke="#fef08a" strokeWidth="2.4" fill="none" />
        <circle cx="58" cy="78" r="4.5" fill="#fbcfe8" stroke="#fef08a" strokeWidth="1.4" />
        {/* Long Silvery-Violet Braids + Radiant Face + Crescent Tiara */}
        <path d="M37 38 C36 16, 80 16, 79 38 L82 64 L72 60 L72 48 L44 48 L44 60 L34 64 Z" fill="#311042" stroke="#e879f9" strokeWidth="1.2" />
        <circle cx="58" cy="39" r="14" fill="#ffe6d1" stroke="#f472b6" strokeWidth="1" />
        <circle cx="52.5" cy="39" r="2.2" fill="#7e22ce" />
        <circle cx="63.5" cy="39" r="2.2" fill="#7e22ce" />
        <circle cx="53.1" cy="38.2" r="0.85" fill="#ffffff" />
        <circle cx="64.1" cy="38.2" r="0.85" fill="#ffffff" />
        <path d="M54 45 Q58 48 62 45" stroke="#db2777" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <path d="M46 25 Q58 14 70 25 L64 27 Q58 21 52 27 Z" fill="#fde047" stroke="#be185d" strokeWidth="1" />
        <circle cx="58" cy="18" r="2.5" fill="#f472b6" stroke="#ffffff" strokeWidth="0.9" />
      </svg>
    );
  }
  return <KingHeroSvg className={className} size={size} />;
}

function _QueenSvg({ className = '', size = 76 }) {
  return (
    <svg className={`arena-svg arena-queen-svg ${className}`} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="queenDress" x1="35" y1="52" x2="85" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="55%" stopColor="#be185d" />
          <stop offset="100%" stopColor="#500724" />
        </linearGradient>
        <linearGradient id="queenGold" x1="35" y1="12" x2="85" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#a86e18" />
        </linearGradient>
        <radialGradient id="queenSkin" cx="42%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#ffe4cc" />
          <stop offset="70%" stopColor="#f2bc8f" />
          <stop offset="100%" stopColor="#cc8b60" />
        </radialGradient>
      </defs>
      <ellipse cx="60" cy="109" rx="32" ry="6.5" fill="rgba(190,24,93,0.28)" />
      <path className="svg-cape" d="M36 52 C18 64, 18 95, 28 106 L44 98 L44 54 Z" fill="#fbbf24" opacity="0.92" />
      <path d="M41 55 C41 48, 79 48, 79 55 L90 106 C70 111, 50 111, 30 106 Z" fill="url(#queenDress)" stroke="url(#queenGold)" strokeWidth="2" />
      <path d="M44 57 L74 98" stroke="url(#queenGold)" strokeWidth="3.2" opacity="0.9" />
      <ellipse cx="60" cy="39" rx="20.5" ry="20.5" fill="#231614" />
      <circle cx="60" cy="40" r="15.5" fill="url(#queenSkin)" />
      <circle cx="54" cy="39" r="2" fill="#1e1411" />
      <circle cx="66" cy="39" r="2" fill="#1e1411" />
      <circle cx="54.6" cy="38.2" r="0.8" fill="#fff" />
      <circle cx="66.6" cy="38.2" r="0.8" fill="#fff" />
      <circle cx="60" cy="34" r="1.5" fill="#e11d48" />
      <path d="M55 46 Q60 50 65 46" stroke="#b6534b" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M44 28 L49 16 L55 23 L60 11 L65 23 L71 16 L76 28 Z" fill="url(#queenGold)" stroke="#8e5e14" strokeWidth="1.2" />
      <circle cx="60" cy="21" r="2.5" fill="#10b981" />
    </svg>
  );
}

function _CompanionSvg({ id = 'wolf', className = '', size = 56 }) {
  if (id === 'garuda') {
    // Garuda · Sky Vanguard — Golden Sun-Halo Sky Eagle with Layered Feathers & Sharp Hooked Beak
    return (
      <svg className={`arena-svg ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="garudaWing" x1="6" y1="16" x2="94" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#9a3412" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="46" r="38" fill="rgba(251,191,36,0.16)" stroke="#fcd34d" strokeWidth="1.4" strokeDasharray="5 4" />
        <ellipse cx="50" cy="88" rx="22" ry="4.5" fill="rgba(180,83,9,0.28)" />
        {/* Twin Layered Primary Wings */}
        <g className="svg-wing-l">
          <path d="M44 50 L12 18 L6 36 L20 42 L8 54 L28 56 L45 60 Z" fill="url(#garudaWing)" stroke="#7c2d12" strokeWidth="1.3" strokeLinejoin="round" />
        </g>
        <g className="svg-wing-r">
          <path d="M56 50 L88 18 L94 36 L80 42 L92 54 L72 56 L55 60 Z" fill="url(#garudaWing)" stroke="#7c2d12" strokeWidth="1.3" strokeLinejoin="round" />
        </g>
        {/* Tail Feathers & Armored Chest */}
        <path d="M40 72 L50 88 L60 72 Z" fill="#b45309" stroke="#fde047" strokeWidth="1.2" />
        <path d="M36 52 C38 42, 62 42, 64 52 L58 76 L50 80 L42 76 Z" fill="#9a3412" stroke="#fde047" strokeWidth="1.8" />
        <path d="M44 54 L50 64 L56 54" stroke="#fde047" strokeWidth="2.2" fill="none" />
        {/* Sharp Crested Eagle Head */}
        <path d="M40 34 L34 22 L45 26 L50 14 L55 26 L66 22 L60 34 Z" fill="#fef08a" stroke="#b45309" strokeWidth="1.2" />
        <circle cx="50" cy="36" r="11.5" fill="#fffbeb" stroke="#d97706" strokeWidth="1.6" />
        <path d="M44 33 L48 35 M56 33 L52 35" stroke="#451a03" strokeWidth="1.8" />
        <circle cx="45.5" cy="35" r="2" fill="#dc2626" />
        <circle cx="54.5" cy="35" r="2" fill="#dc2626" />
        <path d="M47 38 L55 41 L50 47 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1" />
      </svg>
    );
  }
  if (id === 'dolphin') {
    // Nila · Tide Healer — Dynamic Arching Hydro-Dolphin over Cresting Wave & Healing Pearls
    return (
      <svg className={`arena-svg ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="nilaBody" x1="12" y1="20" x2="88" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#cffafe" />
            <stop offset="48%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
        </defs>
        <path d="M12 78 Q30 66 48 76 Q66 86 88 72 L92 84 Q50 96 10 86 Z" fill="#38bdf8" opacity="0.32" />
        <path d="M18 68 C16 32, 54 16, 78 36 C87 44, 92 48, 91 54 C80 56, 74 54, 68 58 C60 68, 40 74, 24 72 L10 84 L16 70 Z" fill="url(#nilaBody)" stroke="#e0f2fe" strokeWidth="1.8" />
        <path d="M44 27 L52 11 L59 29 Z" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.3" />
        <path d="M42 54 L36 70 L50 64 Z" fill="#0369a1" stroke="#bae6fd" strokeWidth="1.2" />
        <path d="M32 42 C48 31, 65 34, 75 43" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" opacity="0.58" />
        <circle cx="73" cy="43" r="2.5" fill="#0f172a" />
        <circle cx="73.8" cy="42.2" r="0.9" fill="#ffffff" />
        {/* Floating Healing Water Orbs */}
        <circle className="svg-orb-float" cx="25" cy="24" r="4.5" fill="#67e8f9" stroke="#ffffff" strokeWidth="1" />
        <circle className="svg-orb-float" cx="84" cy="22" r="3.5" fill="#34d399" stroke="#ffffff" strokeWidth="1" />
        <path d="M23 24 H27 M25 22 V26" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }
  if (id === 'phoenix') {
    // Agni · Ember Phoenix — Radiant Firebird with Twin Magma Plumes, Crown Crest & Flame Ring
    return (
      <svg className={`arena-svg ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="suryaFire" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="42%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#991b1b" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="46" r="38" fill="rgba(249,115,22,0.16)" stroke="#fb923c" strokeWidth="1.4" strokeDasharray="6 4" />
        <path d="M36 68 C26 84, 34 94, 46 88 L50 74 L54 88 C66 94, 74 84, 64 68 Z" fill="#dc2626" stroke="#fde047" strokeWidth="1.2" />
        <g className="svg-wing-l">
          <path d="M46 52 C14 20, 4 36, 12 60 C26 58, 36 62, 46 66 Z" fill="url(#suryaFire)" stroke="#fef08a" strokeWidth="1.3" />
        </g>
        <g className="svg-wing-r">
          <path d="M54 52 C86 20, 96 36, 88 60 C74 58, 64 62, 54 66 Z" fill="url(#suryaFire)" stroke="#fef08a" strokeWidth="1.3" />
        </g>
        <path d="M42 26 L44 10 L50 20 L56 10 L58 26 Z" fill="#fde047" />
        <ellipse cx="50" cy="54" rx="13" ry="19" fill="url(#suryaFire)" stroke="#fef08a" strokeWidth="1.6" />
        <circle cx="50" cy="35" r="10.5" fill="#fb923c" stroke="#fef9c3" strokeWidth="1.4" />
        <circle cx="46" cy="34" r="2.1" fill="#450a0a" />
        <circle cx="54" cy="34" r="2.1" fill="#450a0a" />
        <circle cx="46.5" cy="33.3" r="0.8" fill="#fef08a" />
        <circle cx="54.5" cy="33.3" r="0.8" fill="#fef08a" />
        <path d="M47 39 L50 45 L53 39 Z" fill="#fef08a" />
      </svg>
    );
  }
  if (id === 'vajra') {
    // Vajra · Thunder Guardian — Raijin Storm-Tiger with 4 Floating Lightning Drums & Jagged Bolt Horns
    return (
      <svg className={`arena-svg ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="vajraBolt" x1="20" y1="16" x2="80" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="48%" stopColor="#9333ea" />
            <stop offset="100%" stopColor="#3b0764" />
          </linearGradient>
        </defs>
        {/* Raijin Storm Ring + 4 Thunder Drums */}
        <path d="M18 66 C14 34, 32 14, 50 14 C68 14, 86 34, 82 66" stroke="#fde047" strokeWidth="2.4" strokeDasharray="6 4" fill="none" />
        <circle cx="20" cy="36" r="6" fill="#7e22ce" stroke="#fde047" strokeWidth="1.6" />
        <circle cx="80" cy="36" r="6" fill="#7e22ce" stroke="#fde047" strokeWidth="1.6" />
        <circle cx="32" cy="18" r="5.5" fill="#7e22ce" stroke="#fde047" strokeWidth="1.6" />
        <circle cx="68" cy="18" r="5.5" fill="#7e22ce" stroke="#fde047" strokeWidth="1.6" />
        {/* Sharp Thunder-Cat Mask & Spiked Mane */}
        <path d="M26 42 L18 16 L40 32 Z M74 42 L82 16 L60 32 Z" fill="#facc15" stroke="#581c87" strokeWidth="1.5" />
        <path d="M26 52 C28 32, 72 32, 74 52 L66 80 L50 88 L34 80 Z" fill="url(#vajraBolt)" stroke="#fef08a" strokeWidth="1.8" />
        <polygon points="52,32 45,46 52,46 47,60 58,44 51,44" fill="#ffffff" />
        <path d="M35 49 L45 53 L37 57 Z M65 49 L55 53 L63 57 Z" fill="#fef08a" />
        <path d="M40 69 L45 76 L50 70 L55 76 L60 69" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (id === 'surya') {
    // Surya · Astral Dawn Dragon — Solar Eclipse Halo Winged Celestial Dragon for Map 7 Void Realm
    return (
      <svg className={`arena-svg ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="suryaSolarCore" cx="50%" cy="42%" r="60%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="48%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#311042" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="48" r="38" fill="rgba(168,85,247,0.18)" stroke="#facc15" strokeWidth="1.6" strokeDasharray="6 4" />
        <g className="svg-wing-l"><path d="M44 50 L10 18 L18 42 L8 58 L38 62 Z" fill="url(#suryaSolarCore)" stroke="#fde047" strokeWidth="1.4" strokeLinejoin="round" /></g>
        <g className="svg-wing-r"><path d="M56 50 L90 18 L82 42 L92 58 L62 62 Z" fill="url(#suryaSolarCore)" stroke="#fde047" strokeWidth="1.4" strokeLinejoin="round" /></g>
        <path d="M36 30 L28 10 L44 22 L50 8 L56 22 L72 10 L64 30 Z" fill="#facc15" stroke="#581c87" strokeWidth="1.3" strokeLinejoin="round" />
        <path d="M32 52 C32 30, 68 30, 68 52 L60 80 L50 88 L40 80 Z" fill="url(#suryaSolarCore)" stroke="#fef08a" strokeWidth="1.8" />
        <circle className="svg-boss-core" cx="50" cy="58" r="7" fill="#fde047" stroke="#ffffff" strokeWidth="1.4" />
        <circle cx="42" cy="43" r="2.4" fill="#fef08a" />
        <circle cx="58" cy="43" r="2.4" fill="#fef08a" />
      </svg>
    );
  }
  if (id === 'leviathan') {
    // Sagara · Ocean Spirit — Sinuous S-Coiled Sea Dragon with Coral Crown & Abyssal Pearl
    return (
      <svg className={`arena-svg ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="sagaraScale" x1="16" y1="16" x2="84" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#99f6e4" />
            <stop offset="50%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>
        </defs>
        <ellipse cx="50" cy="88" rx="28" ry="5" fill="rgba(14,165,233,0.3)" />
        {/* Sinuous Dragon Coil Body */}
        <path d="M74 80 C88 70, 84 50, 64 52 C48 54, 42 74, 24 70 C10 66, 12 46, 30 46" stroke="url(#sagaraScale)" strokeWidth="12" strokeLinecap="round" fill="none" />
        <path d="M74 80 C88 70, 84 50, 64 52 C48 54, 42 74, 24 70" stroke="#cffafe" strokeWidth="2.2" strokeDasharray="6 5" fill="none" />
        {/* Dragon Fin & Coral Horns */}
        <path d="M38 26 L26 10 L44 20 M56 26 L68 10 L50 20" stroke="#fde047" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M30 42 C32 24, 62 24, 64 42 L56 54 L38 54 Z" fill="url(#sagaraScale)" stroke="#e0f2fe" strokeWidth="1.8" />
        <circle cx="41" cy="39" r="2.4" fill="#fef08a" />
        <circle cx="55" cy="39" r="2.4" fill="#fef08a" />
        <path d="M38 48 L48 52 L58 48" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* Luminous Abyssal Pearl */}
        <circle className="svg-boss-core" cx="22" cy="38" r="7" fill="#67e8f9" stroke="#ffffff" strokeWidth="1.6" />
      </svg>
    );
  }
  // Vanya · Forest Spirit Wolf — Sculpted Noble Woodland Wolf with Antler-Leaf Mane & Emerald Aura
  return (
    <svg className={`arena-svg ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="vanyaFur" x1="20" y1="16" x2="80" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#dcfce7" />
          <stop offset="48%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#14532d" />
        </linearGradient>
      </defs>
      <circle cx="50" cy="50" r="37" fill="rgba(34,197,94,0.14)" stroke="#4ade80" strokeWidth="1.3" strokeDasharray="5 4" />
      <ellipse cx="50" cy="87" rx="24" ry="5" fill="rgba(21,128,61,0.28)" />
      {/* Leaf-Tipped Tall Wolf Ears + Antler Sprouts */}
      <path d="M27 42 L18 12 L43 30 Z" fill="#15803d" stroke="#bbf7d0" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M73 42 L82 12 L57 30 Z" fill="#15803d" stroke="#bbf7d0" strokeWidth="1.6" strokeLinejoin="round" />
      {/* Sculpted Fluffy Wolf Mane & Angular Snout */}
      <path d="M22 54 L14 64 L32 68 L36 82 L50 88 L64 82 L68 68 L86 64 L78 54 C74 34, 26 34, 22 54 Z" fill="url(#vanyaFur)" stroke="#052e16" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M36 58 L50 80 L64 58 L50 64 Z" fill="#f0fdf4" opacity="0.92" />
      <polygon className="svg-boss-core" points="50,34 54,42 50,50 46,42" fill="#fde047" stroke="#14532d" strokeWidth="1" />
      <path d="M35 45 L44 49 L37 52 Z M65 45 L56 49 L63 52 Z" fill="#fef08a" />
      <circle cx="40.5" cy="48.5" r="1.5" fill="#052e16" />
      <circle cx="59.5" cy="48.5" r="1.5" fill="#052e16" />
      <path d="M46 61 H54 L50 67 Z" fill="#052e16" />
      <circle className="svg-orb-float" cx="20" cy="30" r="3.5" fill="#86efac" />
      <circle className="svg-orb-float" cx="80" cy="30" r="3.5" fill="#fde047" />
    </svg>
  );
}

function _BossMonsterSvg({ biome = 'forest', questId = 'queen-rescue', stageIndex = null, bossName = '', className = '', size = 86 }) {
  const pal = BIOME_MONSTER_PALETTES[biome] || BIOME_MONSTER_PALETTES.forest;
  const parsedStage = typeof stageIndex === 'number' && !Number.isNaN(stageIndex) ? stageIndex : null;
  const lowerName = String(bossName || '').toLowerCase();
  const matchedFinal = CANONICAL_FINAL_ASURS.find((key) => lowerName.includes(key));
  const isFinalAsur = Boolean(matchedFinal) || parsedStage === 6;
  const archetype = isFinalAsur ? null : resolveArchetypeFromBossName(lowerName, parsedStage);
  const uid = `b-${biome}-${matchedFinal || stableSlug(bossName) || (archetype ?? 'f')}`;

  // Mid-stage bosses (Stages 1-6) use deterministic name-locked archetype + biome-weather palette
  if (!isFinalAsur && archetype !== null) {

    if (archetype === 0) {
      // Stage 1 Archetype: Clawed Pishach Stalker
      return (
        <svg className={`arena-svg arena-boss-svg arch-stalker ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-fur`} cx="45%" cy="30%" r="68%">
              <stop offset="0%" stopColor={pal.light} />
              <stop offset="50%" stopColor={pal.mid} />
              <stop offset="100%" stopColor={pal.dark} />
            </radialGradient>
          </defs>
          <ellipse cx="90" cy="150" rx="58" ry="8" fill={pal.glow} />
          <circle className="svg-boss-halo" cx="90" cy="76" r="54" stroke={pal.accent} strokeWidth="1.8" strokeDasharray="7 5" opacity="0.58" />
          <g className="svg-boss-claw-l">
            <path d="M16 66 L44 54 L24 84 M14 82 L42 68 L22 98" stroke={pal.light} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g className="svg-boss-claw-r">
            <path d="M164 66 L136 54 L156 84 M166 82 L138 68 L158 98" stroke={pal.light} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <path d="M44 48 L34 16 L66 36 Z M136 48 L146 16 L114 36 Z" fill={pal.mid} stroke={pal.dark} strokeWidth="2" />
          <path d="M48 64 C48 28, 132 28, 132 64 L126 118 L90 134 L54 118 Z" fill={`url(#${uid}-fur)`} stroke={pal.light} strokeWidth="2" />
          <polygon className="svg-boss-core" points="90,42 96,52 90,62 84,52" fill={pal.accent} />
          <path d="M62 58 L82 64 L66 70 Z M118 58 L98 64 L114 70 Z" fill={pal.eye} />
          <path d="M66 86 Q90 118 114 86 L106 112 Q90 120 74 112 Z" fill={pal.dark} stroke={pal.accent} strokeWidth="1.5" />
          <path className="svg-boss-jaw" d="M71 86 L77 104 L83 88 M97 88 L103 104 L109 86" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" fill="none" />
        </svg>
      );
    }

    if (archetype === 1) {
      // Stage 2 Archetype: Multi-Limbed Arachnid / Scorpion Makdi Construct
      return (
        <svg className={`arena-svg arena-boss-svg arch-arachnid ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-carapace`} cx="45%" cy="32%" r="68%">
              <stop offset="0%" stopColor={pal.light} />
              <stop offset="50%" stopColor={pal.mid} />
              <stop offset="100%" stopColor={pal.dark} />
            </radialGradient>
          </defs>
          <ellipse cx="90" cy="150" rx="64" ry="8" fill={pal.glow} />
          {/* Overhead Whipping Venom Stinger */}
          <path d="M90 66 C94 26, 136 16, 128 40 C122 36, 114 38, 108 48" stroke={pal.mid} strokeWidth="11" strokeLinecap="round" fill="none" />
          <polygon points="124,42 138,24 142,46" fill={pal.accent} stroke="#ffffff" strokeWidth="1.2" />
          {/* 6 Articulated Spider Legs */}
          <path d="M56 80 L22 52 L10 86 M52 94 L16 88 L12 122 M58 108 L26 118 L24 146" stroke={pal.mid} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M124 80 L158 52 L170 86 M128 94 L164 88 L168 122 M122 108 L154 118 L156 146" stroke={pal.mid} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Chitinous Carapace */}
          <ellipse cx="90" cy="92" rx="38" ry="34" fill={`url(#${uid}-carapace)`} stroke={pal.light} strokeWidth="2.2" />
          <polygon className="svg-boss-core" points="90,62 98,74 90,86 82,74" fill={pal.accent} />
          {/* Multi-Eye Spider Cluster */}
          <circle cx="72" cy="86" r="5" fill={pal.eye} />
          <circle cx="108" cy="86" r="5" fill={pal.eye} />
          <circle cx="84" cy="92" r="3.4" fill="#ef4444" />
          <circle cx="96" cy="92" r="3.4" fill="#ef4444" />
          {/* Curved Pinchers */}
          <path className="svg-boss-jaw" d="M68 112 L58 134 L76 122 M112 112 L122 134 L104 122" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    }

    if (archetype === 2) {
      // Stage 3 Archetype: Cursed Bone-Warlock / Tantrik Spellcaster
      return (
        <svg className={`arena-svg arena-boss-svg arch-warlock ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-robe`} x1="40" y1="30" x2="140" y2="146" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={pal.mid} />
              <stop offset="55%" stopColor={pal.dark} />
              <stop offset="100%" stopColor="#050814" />
            </linearGradient>
          </defs>
          <ellipse cx="90" cy="152" rx="54" ry="7" fill={pal.glow} />
          <circle className="svg-boss-sonar" cx="90" cy="68" r="52" stroke={pal.accent} strokeWidth="1.8" opacity="0.58" />
          {/* Orbiting Cursed Skulls/Orbs */}
          <circle className="svg-orb-float" cx="28" cy="62" r="9" fill={pal.dark} stroke={pal.accent} strokeWidth="2" />
          <circle className="svg-orb-float" cx="152" cy="62" r="9" fill={pal.dark} stroke={pal.accent} strokeWidth="2" />
          {/* Tall Horned Hooded Cowl & Floating Mantle */}
          <path d="M52 54 L42 136 L74 124 L90 142 L106 124 L138 136 L128 54 C126 22, 54 22, 52 54 Z" fill={`url(#${uid}-robe)`} stroke={pal.light} strokeWidth="2" />
          {/* Skeletal Skull Mask Inside Hood */}
          <path d="M68 42 C70 28, 110 28, 112 42 L108 72 L90 80 L72 72 Z" fill="#f8fafc" stroke={pal.dark} strokeWidth="2" />
          <path d="M72 48 L86 55 L74 60 Z M108 48 L94 55 L106 60 Z" fill={pal.dark} />
          <circle cx="79" cy="54" r="2.6" fill={pal.accent} />
          <circle cx="101" cy="54" r="2.6" fill={pal.accent} />
          <path d="M78 68 V76 M84 68 V78 M90 68 V78 M96 68 V78 M102 68 V76" stroke={pal.dark} strokeWidth="2.2" />
          {/* Rune Cursed Staff */}
          <rect x="140" y="34" width="5" height="98" rx="2.5" fill="#94a3b8" stroke={pal.accent} strokeWidth="1.2" />
          <polygon className="svg-boss-core" points="142.5,14 152,28 142.5,42 133,28" fill={pal.accent} stroke="#ffffff" strokeWidth="1.6" />
        </svg>
      );
    }

    if (archetype === 3) {
      // Stage 4 Archetype: Gargoyle / Winged Sky Wyvern Hunter
      return (
        <svg className={`arena-svg arena-boss-svg arch-wyvern ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${uid}-wyv`} x1="12" y1="20" x2="168" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={pal.light} />
              <stop offset="50%" stopColor={pal.mid} />
              <stop offset="100%" stopColor={pal.dark} />
            </linearGradient>
          </defs>
          <ellipse cx="90" cy="150" rx="56" ry="8" fill={pal.glow} />
          <g className="svg-wing-l">
            <path d="M66 68 L18 16 L8 64 L26 60 L22 90 L48 78 L66 92 Z" fill={`url(#${uid}-wyv)`} stroke={pal.light} strokeWidth="1.6" strokeLinejoin="round" />
          </g>
          <g className="svg-wing-r">
            <path d="M114 68 L162 16 L172 64 L154 60 L158 90 L132 78 L114 92 Z" fill={`url(#${uid}-wyv)`} stroke={pal.light} strokeWidth="1.6" strokeLinejoin="round" />
          </g>
          <path d="M64 42 L42 10 L76 34 Z M116 42 L138 10 L104 34 Z" fill={pal.dark} stroke={pal.accent} strokeWidth="1.5" />
          <path d="M60 56 C60 32, 120 32, 120 56 L114 118 L90 134 L66 118 Z" fill={`url(#${uid}-wyv)`} stroke={pal.light} strokeWidth="2" />
          <polygon className="svg-boss-core" points="90,38 97,48 90,58 83,48" fill={pal.accent} />
          <path d="M67 56 L84 62 L71 67 Z M113 56 L96 62 L109 67 Z" fill={pal.eye} />
          <path className="svg-boss-jaw" d="M70 76 L76 90 L82 78 L90 88 L98 78 L104 90 L110 76" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </svg>
      );
    }

    if (archetype === 4) {
      // Stage 5 Archetype: Hulking War-Tusked Yaksha / Obsidian Brute
      return (
        <svg className={`arena-svg arena-boss-svg arch-brute ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id={`${uid}-brute`} cx="45%" cy="32%" r="66%">
              <stop offset="0%" stopColor={pal.light} />
              <stop offset="52%" stopColor={pal.mid} />
              <stop offset="100%" stopColor={pal.dark} />
            </radialGradient>
          </defs>
          <ellipse cx="90" cy="152" rx="62" ry="8" fill={pal.glow} />
          {/* Spiked Pauldrons */}
          <path d="M36 66 L18 32 L54 48 Z M144 66 L162 32 L126 48 Z" fill={pal.accent} stroke={pal.dark} strokeWidth="1.6" />
          <path d="M38 62 C40 44, 140 44, 142 62 L132 130 L90 144 L48 130 Z" fill={`url(#${uid}-brute)`} stroke={pal.light} strokeWidth="2.2" />
          {/* Curved War Tusks */}
          <path d="M58 88 C36 96, 26 118, 42 130 C52 118, 56 104, 66 96 Z" fill="#fefce8" stroke={pal.dark} strokeWidth="1.6" />
          <path d="M122 88 C144 96, 154 118, 138 130 C128 118, 124 104, 114 96 Z" fill="#fefce8" stroke={pal.dark} strokeWidth="1.6" />
          {/* Heavy Horned Bull Helm */}
          <path d="M62 42 L34 14 L56 48 M118 42 L146 14 L124 48" fill="#e2e8f0" stroke={pal.dark} strokeWidth="1.6" />
          <circle className="svg-boss-core" cx="90" cy="100" r="10" fill={pal.accent} stroke="#ffffff" strokeWidth="1.8" />
          <path d="M68 56 L84 62 L72 68 Z M112 56 L96 62 L108 68 Z" fill={pal.eye} />
          <path className="svg-boss-jaw" d="M72 78 L80 88 L90 80 L100 88 L108 78" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </svg>
      );
    }

    // Stage 6 Archetype: Armored Senapati Commander with Dual Runic Sabers
    return (
      <svg className={`arena-svg arena-boss-svg arch-senapati ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-arm`} x1="40" y1="25" x2="140" y2="140" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={pal.light} />
            <stop offset="48%" stopColor={pal.mid} />
            <stop offset="100%" stopColor={pal.dark} />
          </linearGradient>
        </defs>
        <ellipse cx="90" cy="152" rx="60" ry="8" fill={pal.glow} />
        <circle className="svg-boss-halo" cx="90" cy="74" r="56" stroke={pal.accent} strokeWidth="2" strokeDasharray="9 5" opacity="0.65" />
        <g className="svg-boss-claw-l">
          <path d="M22 22 C8 56, 26 86, 48 96 L52 88 C34 78, 24 54, 30 26 Z" fill="#f8fafc" stroke={pal.accent} strokeWidth="1.8" />
        </g>
        <g className="svg-boss-claw-r">
          <path d="M158 22 C172 56, 154 86, 132 96 L128 88 C146 78, 156 54, 150 26 Z" fill="#f8fafc" stroke={pal.accent} strokeWidth="1.8" />
        </g>
        <path d="M56 58 L124 58 L118 128 L90 140 L62 128 Z" fill={`url(#${uid}-arm)`} stroke={pal.accent} strokeWidth="2.2" />
        <path d="M64 36 L44 10 L72 28 M116 36 L136 10 L108 28" fill={pal.accent} stroke={pal.dark} strokeWidth="1.4" />
        <path d="M66 36 C68 22, 112 22, 114 36 L112 68 L90 78 L68 68 Z" fill={pal.dark} stroke={pal.light} strokeWidth="2" />
        <path d="M72 48 L87 54 L74 58 Z M108 48 L93 54 L106 58 Z" fill={pal.eye} />
        <circle className="svg-boss-core" cx="90" cy="96" r="7.5" fill={pal.accent} stroke="#ffffff" strokeWidth="1.8" />
      </svg>
    );
  }

  // Stage 7 Final Map Bosses — 7 Dedicated Mythic Asur Final Boss Designs
  const isPirate = questId === 'pirate-seas';
  const isEclipse = questId === 'eclipse-war';
  const pirateTag = isPirate || isEclipse ? 'pirate-boss' : '';

  if (biome === 'eclipse') {
    // Map 7: Shunyasur (शून्यासुर) — Cosmic Black-Hole Eclipse Titan
    return (
      <svg className={`arena-svg arena-boss-svg astral-boss ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-body`} cx="45%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#d8b4fe" />
            <stop offset="38%" stopColor="#6d28d9" />
            <stop offset="78%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#070514" />
          </radialGradient>
          <linearGradient id={`${uid}-wing`} x1="12" y1="20" x2="168" y2="124" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="42%" stopColor="#be185d" />
            <stop offset="100%" stopColor="#1e0936" />
          </linearGradient>
          <radialGradient id={`${uid}-corona`} cx="50%" cy="42%" r="50%">
            <stop offset="55%" stopColor="#03020a" />
            <stop offset="85%" stopColor="#fbbf24" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#f43f5e" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="90" cy="152" rx="64" ry="9" fill="rgba(168,85,247,0.38)" />
        <circle cx="90" cy="68" r="52" fill={`url(#${uid}-corona)`} />
        <circle className="svg-boss-halo" cx="90" cy="68" r="58" stroke="#fbbf24" strokeWidth="2.2" strokeDasharray="10 6" opacity="0.8" />
        <circle className="svg-chrono-ring-rev" cx="90" cy="68" r="47" stroke="#f43f5e" strokeWidth="1.8" strokeDasharray="6 8" opacity="0.78" />
        <g className="svg-wing-l">
          <path d="M64 70 L18 22 L10 56 L28 60 L14 86 L40 78 L28 104 L64 88 Z" fill={`url(#${uid}-wing)`} stroke="#fde047" strokeWidth="1.5" strokeLinejoin="round" />
        </g>
        <g className="svg-wing-r">
          <path d="M116 70 L162 22 L170 56 L152 60 L166 86 L140 78 L152 104 L116 88 Z" fill={`url(#${uid}-wing)`} stroke="#fde047" strokeWidth="1.5" strokeLinejoin="round" />
        </g>
        <path d="M62 42 C46 28, 44 12, 54 6 C54 18, 62 28, 72 34 Z M118 42 C134 28, 136 12, 126 6 C126 18, 118 28, 108 34 Z" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="1.6" />
        <path d="M70 36 L77 14 L84 27 L90 7 L96 27 L103 14 L110 36 Z" fill="#fbbf24" stroke="#7c2d12" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M58 56 C56 36, 124 36, 122 56 L126 116 L90 138 L54 116 Z" fill={`url(#${uid}-body)`} stroke="#fde047" strokeWidth="2.2" />
        <polygon className="svg-boss-core" points="90,82 99,94 90,106 81,94" fill="#f43f5e" stroke="#fde047" strokeWidth="1.8" />
        <path d="M65 50 L84 58 L70 64 Z M115 50 L96 58 L110 64 Z" fill="#fef08a" />
        <path className="svg-boss-jaw" d="M75 69 L79 79 L84 71 L90 81 L96 71 L101 79 L105 69" stroke="#fef9c3" strokeWidth="2.1" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'desert') {
    // Map 2: Pretasur (प्रेतासुर) — Sand-Pharaoh Cobra Asur
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-scale`} cx="45%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="48%" stopColor="#d97706" />
            <stop offset="85%" stopColor="#7c2d12" />
            <stop offset="100%" stopColor="#3b1506" />
          </radialGradient>
        </defs>
        <ellipse cx="90" cy="150" rx="60" ry="8" fill="rgba(217,119,6,0.38)" />
        <circle className="svg-boss-halo" cx="90" cy="76" r="56" stroke="#f59e0b" strokeWidth="2" strokeDasharray="8 6" opacity="0.65" />
        <path d="M36 128 C20 120, 26 96, 52 102 C66 105, 114 105, 134 102 C156 99, 162 126, 138 134 C112 142, 62 142, 36 128 Z" fill="#b45309" stroke="#fde68a" strokeWidth="2" />
        <g className="svg-boss-claw-l"><path d="M48 76 L20 48 L12 72 L30 74 L18 92 L46 88 Z" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.6" strokeLinejoin="round" /></g>
        <g className="svg-boss-claw-r"><path d="M132 76 L160 48 L168 72 L150 74 L162 92 L134 88 Z" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.6" strokeLinejoin="round" /></g>
        <path d="M46 86 C32 54, 48 24, 90 18 C132 24, 148 54, 134 86 L116 112 L64 112 Z" fill="#92400e" stroke="#fef08a" strokeWidth="2" />
        <path d="M62 28 L52 8 L74 22 L90 6 L106 22 L128 8 L118 28 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
        <path d="M58 54 C60 32, 120 32, 122 54 L116 96 L90 112 L64 96 Z" fill={`url(#${uid}-scale)`} stroke="#fef3c7" strokeWidth="2" />
        <polygon className="svg-boss-core" points="90,34 97,44 90,54 83,44" fill="#ef4444" stroke="#fde047" strokeWidth="1.6" />
        <path d="M66 56 L82 61 L70 67 Z M114 56 L98 61 L110 67 Z" fill="#fef08a" />
        <path className="svg-boss-jaw" d="M72 79 L77 93 L82 81 L90 91 L98 81 L103 93 L108 79" stroke="#fffbeb" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'dwarf' || biome === 'citadel') {
    // Map 4 Final: Bhasmasur (भस्मासुर) — Molten Forge Vulcan Asur
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-lava`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#7c2d12" />
          </radialGradient>
        </defs>
        <ellipse cx="90" cy="152" rx="60" ry="8" fill="rgba(234,88,12,0.38)" />
        <circle className="svg-boss-halo" cx="90" cy="74" r="56" stroke="#fb923c" strokeWidth="2" strokeDasharray="10 5" opacity="0.65" />
        <g className="svg-boss-claw-l">
          <rect x="16" y="42" width="12" height="72" rx="4" fill="#475569" stroke="#fdba74" strokeWidth="1.4" />
          <path d="M6 26 L38 20 L42 52 L8 48 Z" fill="#1e293b" stroke="#fb923c" strokeWidth="2" />
        </g>
        <g className="svg-boss-claw-r">
          <path d="M138 64 L164 52 L170 92 L144 106 L132 88 Z" fill="#1e293b" stroke="#fb923c" strokeWidth="1.8" />
        </g>
        <path d="M36 68 L22 34 L52 48 Z M144 68 L158 34 L128 48 Z" fill="#f97316" stroke="#fef08a" strokeWidth="1.5" />
        <path d="M38 64 C40 48, 140 48, 142 64 L132 128 L90 144 L48 128 Z" fill="#1e293b" stroke="#fdba74" strokeWidth="2.2" />
        <circle className="svg-boss-core" cx="90" cy="98" r="12" fill={`url(#${uid}-lava)`} stroke="#fef08a" strokeWidth="2" />
        <path d="M60 46 C52 24, 34 12, 26 20 C36 28, 44 38, 56 54 Z M120 46 C128 24, 146 12, 154 20 C144 28, 136 38, 124 54 Z" fill="#cbd5e1" stroke="#7c2d12" strokeWidth="1.6" />
        <path d="M64 36 L90 22 L116 36 L112 74 L90 84 L68 74 Z" fill="#0f172a" stroke="#fb923c" strokeWidth="2.2" />
        <path d="M72 48 L86 53 L74 58 Z M108 48 L94 53 L106 58 Z" fill="#fde047" />
        <path className="svg-boss-jaw" d="M72 64 L79 74 L85 66 L90 75 L95 66 L101 74 L108 64" stroke="#fb923c" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'frost') {
    // Map 3: Himasur (हिमासुर) — Sovereign Glacial Crown-Wraith
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-ice`} cx="45%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#f0fdfa" />
            <stop offset="45%" stopColor="#22d3ee" />
            <stop offset="85%" stopColor="#0369a1" />
            <stop offset="100%" stopColor="#082f49" />
          </radialGradient>
        </defs>
        <ellipse cx="90" cy="152" rx="56" ry="8" fill="rgba(34,211,238,0.36)" />
        <circle className="svg-boss-sonar" cx="90" cy="72" r="54" stroke="#67e8f9" strokeWidth="2" opacity="0.6" />
        <g className="svg-wing-l"><polygon points="62,68 18,32 10,64 42,74" fill="#38bdf8" stroke="#ecfeff" strokeWidth="1.5" /></g>
        <g className="svg-wing-r"><polygon points="118,68 162,32 170,64 138,74" fill="#38bdf8" stroke="#ecfeff" strokeWidth="1.5" /></g>
        <path d="M62 42 L44 12 L58 26 L62 6 L72 28 Z M118 42 L136 12 L122 26 L118 6 L108 28 Z" fill="#a5f3fc" stroke="#0284c7" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M60 44 C64 30, 116 30, 120 44 L132 132 L110 118 L90 144 L70 118 L48 132 Z" fill={`url(#${uid}-ice)`} stroke="#cffafe" strokeWidth="2.2" />
        <polygon className="svg-boss-core" points="90,82 100,96 90,112 80,96" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
        <circle cx="76" cy="55" r="2.8" fill="#67e8f9" />
        <circle cx="104" cy="55" r="2.8" fill="#67e8f9" />
        <path className="svg-boss-jaw" d="M72 72 L78 83 L84 74 L90 85 L96 74 L102 83 L108 72" stroke="#ecfeff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  // Map 6 & Ocean: Samudrasur (समुद्रासुर) — Abyssal Leviathan Asur
  if (matchedFinal === 'samudrasur' || biome === 'ocean' || biome === 'cave-water' || biome === 'kraken') {
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-scale`} cx="42%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="52%" stopColor="#0f766e" />
            <stop offset="100%" stopColor="#042f2e" />
          </radialGradient>
        </defs>
        <ellipse cx="90" cy="150" rx="60" ry="8" fill="rgba(16,185,129,0.36)" />
        <circle className="svg-boss-halo" cx="90" cy="74" r="56" stroke="#2dd4bf" strokeWidth="2.2" strokeDasharray="8 6" opacity="0.65" />
        <path className="svg-kraken-l" d="M62 88 C30 82, 8 46, 20 20 C28 42, 34 62, 62 72 Z" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1.6" />
        <path className="svg-kraken-r" d="M118 88 C150 82, 172 46, 160 20 C152 42, 146 62, 118 72 Z" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1.6" />
        <path d="M52 44 L44 16 L66 34 L76 12 L90 32 L104 12 L114 34 L136 16 L128 44 Z" fill="#14b8a6" stroke="#ccfbf1" strokeWidth="1.6" />
        <path d="M44 68 C46 32, 134 32, 136 68 L128 118 L90 134 L52 118 Z" fill={`url(#${uid}-scale)`} stroke="#99f6e4" strokeWidth="2.2" />
        <polygon className="svg-boss-core" points="90,34 97,44 90,54 83,44" fill="#38bdf8" stroke="#fff" strokeWidth="1.4" />
        <path d="M56 54 L82 62 L62 68 Z M124 54 L98 62 L118 68 Z" fill="#fde047" />
        <path className="svg-boss-jaw" d="M52 84 L58 98 L65 86 L73 102 L82 88 L90 103 L98 88 L107 102 L115 86 L122 98 L128 84" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'island') {
    // Map 6: Narakasur (नरकासुर) — Three-Crowned Celestial Flame Asur
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-plume`} cx="50%" cy="55%" r="58%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="48%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#991b1b" />
          </radialGradient>
        </defs>
        <ellipse cx="90" cy="150" rx="56" ry="8" fill="rgba(249,115,22,0.38)" />
        <circle className="svg-boss-halo" cx="90" cy="74" r="56" stroke="#f59e0b" strokeWidth="2" strokeDasharray="8 5" opacity="0.68" />
        <g className="svg-plume-fan">
          <path d="M16 96 C12 24, 168 24, 164 96 L128 84 L90 92 L52 84 Z" fill={`url(#${uid}-plume)`} stroke="#fef08a" strokeWidth="2" />
        </g>
        <path d="M62 42 L42 8 L72 30 Z M118 42 L138 8 L108 30 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
        <path d="M64 68 C64 46, 116 46, 116 68 L110 126 L90 138 L70 126 Z" fill="#7f1d1d" stroke="#fde047" strokeWidth="2.2" />
        <circle className="svg-boss-core" cx="90" cy="96" r="8" fill="#fb923c" stroke="#fef08a" strokeWidth="1.6" />
        <path d="M70 64 L85 70 L73 74 Z M110 64 L95 70 L107 74 Z" fill="#fef08a" />
        <path className="svg-boss-jaw" d="M82 78 L90 94 L98 78 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="1.3" />
      </svg>
    );
  }

  // Map 3 Monsoon Forest Monster: Vanrakshasur (वनराक्षसासुर) — Mud-Root & Rain-Storm Titan destroying villages
  if (matchedFinal === 'vanrakshasur' || biome === 'monsoon') {
    return (
      <svg className={`arena-svg arena-boss-svg arch-final-vanrakshasur ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-mud`} cx="45%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#99f6e4" />
            <stop offset="45%" stopColor="#0f766e" />
            <stop offset="100%" stopColor="#042f2e" />
          </radialGradient>
        </defs>
        <ellipse cx="90" cy="150" rx="64" ry="8" fill="rgba(13,148,136,0.44)" />
        <circle className="svg-boss-halo" cx="90" cy="74" r="58" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="8 5" opacity="0.72" />
        {/* Storm-Timber Horns & Root Club Claws */}
        <path d="M56 42 L22 10 L42 28 L34 6 L66 36 Z M124 42 L158 10 L138 28 L146 6 L114 36 Z" fill="#134e4a" stroke="#5eead4" strokeWidth="1.6" strokeLinejoin="round" />
        <g className="svg-boss-claw-l"><path d="M16 66 L44 54 L22 86 M12 82 L40 68 L20 100" stroke="#38bdf8" strokeWidth="3.8" strokeLinecap="round" /></g>
        <g className="svg-boss-claw-r"><path d="M164 66 L136 54 L158 86 M168 82 L140 68 L160 100" stroke="#38bdf8" strokeWidth="3.8" strokeLinecap="round" /></g>
        <path d="M44 62 C46 28, 134 28, 136 62 L130 120 L90 138 L50 120 Z" fill={`url(#${uid}-mud)`} stroke="#5eead4" strokeWidth="2.2" />
        {/* Lightning & Monsoon Sap Core */}
        <polygon className="svg-boss-core" points="90,42 98,54 90,66 82,54" fill="#fde047" stroke="#0f766e" strokeWidth="1.5" />
        <path d="M62 58 L82 64 L66 70 Z M118 58 L98 64 L114 70 Z" fill="#fef08a" />
        <path className="svg-boss-jaw" d="M68 86 L76 106 L84 88 L90 102 L96 88 L104 106 L112 86" stroke="#ccfbf1" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  // Map 1 Final & Fallback Spring Forest Asur: Bandhanasur (बंधनासुर) — Blossom-Chain Keeper
  return (
    <svg className={`arena-svg arena-boss-svg arch-final-bandhanasur ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-bark`} cx="45%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#86efac" />
          <stop offset="42%" stopColor="#166534" />
          <stop offset="100%" stopColor="#291509" />
        </radialGradient>
      </defs>
      <ellipse cx="90" cy="150" rx="60" ry="8" fill="rgba(22,101,52,0.42)" />
      <circle className="svg-boss-halo" cx="90" cy="76" r="56" stroke="#f472b6" strokeWidth="2" strokeDasharray="7 5" opacity="0.68" />
      <path d="M56 44 L24 12 L42 26 L34 6 L66 36 Z M124 44 L156 12 L138 26 L146 6 L114 36 Z" fill="#451a03" stroke="#4ade80" strokeWidth="1.6" strokeLinejoin="round" />
      <g className="svg-boss-claw-l"><path d="M16 68 L44 54 L26 84 M14 82 L42 68 L22 98" stroke="#f472b6" strokeWidth="3.6" strokeLinecap="round" /></g>
      <g className="svg-boss-claw-r"><path d="M164 68 L136 54 L154 84 M166 82 L138 68 L158 98" stroke="#f472b6" strokeWidth="3.6" strokeLinecap="round" /></g>
      <path d="M48 64 C48 28, 132 28, 132 64 L126 118 L90 134 L54 118 Z" fill={`url(#${uid}-bark)`} stroke="#4ade80" strokeWidth="2.2" />
      <polygon className="svg-boss-core" points="90,44 97,54 90,64 83,54" fill="#f472b6" stroke="#fef08a" strokeWidth="1.4" />
      <path d="M62 58 L82 64 L66 70 Z M118 58 L98 64 L114 70 Z" fill="#fef08a" />
      <path d="M66 86 Q90 120 114 86 L106 112 Q90 120 74 112 Z" fill="#142d1a" stroke="#f472b6" strokeWidth="1.5" />
      <path className="svg-boss-jaw" d="M71 86 L76 105 L82 88 M98 88 L104 105 L109 86" stroke="#fde047" strokeWidth="2.8" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function _DaughterRescueSvg({ size = 86, className = '' }) {
  // Kidnapped Daughter Princess Ananya Freed by King Arav & Queen Seraphina — Shattered Glacial Chains & Embracing Trio
  return (
    <svg className={`arena-svg arena-daughter-rescue-svg ${className}`} width={size} height={size} viewBox="0 0 140 120" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="daughterAura" cx="50%" cy="46%" r="54%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.48" />
          <stop offset="55%" stopColor="#f472b6" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="70" cy="58" r="54" fill="url(#daughterAura)" />
      {/* Shattered Glacial Prison Chains */}
      <path d="M16 42 L34 52 M22 68 L36 64 M124 42 L106 52 M118 68 L104 64" stroke="#38bdf8" strokeWidth="3" strokeDasharray="5 4" strokeLinecap="round" />
      <polygon points="18,22 25,30 18,38 11,30" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.2" />
      <polygon points="122,22 129,30 122,38 115,30" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.2" />
      {/* Father Arav (Left) */}
      <path d="M24 58 C24 50, 50 50, 50 58 L52 102 L22 102 Z" fill="#059669" stroke="#fbbf24" strokeWidth="1.6" />
      <circle cx="37" cy="40" r="12" fill="#f3bd8d" stroke="#92400e" strokeWidth="1.1" />
      <path d="M26 30 L31 20 L37 26 L43 20 L48 30 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="1" />
      {/* Mother Seraphina (Right) */}
      <path d="M90 58 C90 50, 116 50, 116 58 L118 102 L88 102 Z" fill="#be185d" stroke="#fde047" strokeWidth="1.6" />
      <circle cx="103" cy="40" r="12" fill="#ffe1c4" stroke="#b45309" strokeWidth="1.1" />
      <path d="M93 30 L98 19 L103 26 L108 19 L113 30 Z" fill="#fde047" stroke="#92400e" strokeWidth="1" />
      {/* Rescued Daughter Ananya (Center Foreground w/ Shining Heart & Moon-Blades) */}
      <path d="M52 62 C54 54, 86 54, 88 62 L94 106 C78 111, 62 111, 46 106 Z" fill="#9333ea" stroke="#f9a8d4" strokeWidth="2" />
      <circle cx="70" cy="44" r="13.5" fill="#ffe6d1" stroke="#ec4899" strokeWidth="1.4" />
      <path d="M59 32 Q70 21 81 32 L76 34 Q70 27 64 34 Z" fill="#fde047" stroke="#be185d" strokeWidth="1" />
      <circle cx="65" cy="44" r="2" fill="#6d28d9" />
      <circle cx="75" cy="44" r="2" fill="#6d28d9" />
      <path d="M66 49 Q70 53 74 49" stroke="#db2777" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      {/* Embracing Arms & Floating Pink Heart Crest */}
      <path d="M48 70 Q58 76 62 72 M92 70 Q82 76 78 72" stroke="#fde68a" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      <path d="M70 12 C66 5, 56 8, 59 16 C61 21, 70 26, 70 26 C70 26, 79 21, 81 16 C84 8, 74 5, 70 12 Z" fill="#f43f5e" stroke="#fef08a" strokeWidth="1.2" />
    </svg>
  );
}

function _RoyalMarriageSvg({ size = 86, className = '' }) {
  // King Arav Marries Queen Seraphina — Golden Floral Mandap Arch, Shahi Varmala Garlands & Petals
  return (
    <svg className={`arena-svg arena-royal-marriage-svg ${className}`} width={size} height={size} viewBox="0 0 140 120" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="weddingGlow" cx="50%" cy="48%" r="55%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.55" />
          <stop offset="58%" stopColor="#f43f5e" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="70" cy="60" r="56" fill="url(#weddingGlow)" />
      {/* Golden Temple Wedding Mandap Arch */}
      <path d="M18 106 V42 C18 14, 122 14, 122 42 V106" stroke="#f59e0b" strokeWidth="4" fill="none" />
      <path d="M24 38 Q70 14 116 38" stroke="#fb7185" strokeWidth="4.5" strokeDasharray="5 4" strokeLinecap="round" fill="none" />
      <circle cx="70" cy="18" r="5" fill="#fde047" stroke="#b45309" strokeWidth="1.2" />
      {/* Groom King Arav (Left) */}
      <path d="M28 56 C28 48, 56 48, 56 56 L58 104 L26 104 Z" fill="#047857" stroke="#fbbf24" strokeWidth="1.8" />
      <circle cx="42" cy="40" r="12" fill="#f0b27a" stroke="#78350f" strokeWidth="1.2" />
      <path d="M31 29 L36 18 L42 25 L48 18 L53 29 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="1" />
      {/* Bride Queen Seraphina (Right) */}
      <path d="M84 56 C84 48, 112 48, 112 56 L116 104 L80 104 Z" fill="#be185d" stroke="#fde047" strokeWidth="1.8" />
      <circle cx="98" cy="40" r="12" fill="#ffe4cc" stroke="#92400e" strokeWidth="1.2" />
      <path d="M88 29 L93 17 L98 25 L103 17 L108 29 Z" fill="#fde047" stroke="#92400e" strokeWidth="1" />
      {/* Shahi Varmala Rose-Marigold Garlands & Heart Join */}
      <path d="M54 64 Q70 84 86 64" stroke="#f97316" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <path d="M54 64 Q70 76 86 64" stroke="#fef08a" strokeWidth="2.4" strokeDasharray="3 3" strokeLinecap="round" fill="none" />
      <circle cx="70" cy="52" r="6" fill="#f43f5e" stroke="#fef08a" strokeWidth="1.3" />
      {/* Falling Petals */}
      <ellipse cx="36" cy="24" rx="3" ry="1.6" fill="#fb7185" transform="rotate(-25 36 24)" />
      <ellipse cx="106" cy="26" rx="3" ry="1.6" fill="#fde047" transform="rotate(20 106 26)" />
      <ellipse cx="70" cy="96" rx="3.4" ry="1.8" fill="#fb7185" />
    </svg>
  );
}

function _RealmRelicSvg({ kind = 'sun-prism', size = 68, className = '' }) {
  if (kind === 'royal-queen') {
    // Map 1 Reward: Golden Lotus Crown & Queen's Varmala Seal
    return (
      <svg className={`arena-svg arena-relic-svg ${className}`} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <circle cx="48" cy="48" r="38" fill="rgba(244,63,94,0.16)" stroke="#fb7185" strokeWidth="1.8" strokeDasharray="6 5" />
        <path d="M20 58 L26 26 L38 40 L48 18 L58 40 L70 26 L76 58 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="2.2" strokeLinejoin="round" />
        <rect x="20" y="58" width="56" height="10" rx="4" fill="#be185d" stroke="#fef08a" strokeWidth="1.8" />
        <polygon points="48,30 55,41 48,52 41,41" fill="#34d399" stroke="#ffffff" strokeWidth="1.4" />
        <path d="M28 76 Q48 86 68 76" stroke="#f97316" strokeWidth="4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (kind === 'emerald-bow') {
    // Map 3 Reward: Aranya Emerald Bow & Sanctuary Orb (Saving Van-Gram Villagers)
    return (
      <svg className={`arena-svg arena-relic-svg ${className}`} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <circle cx="48" cy="48" r="38" fill="rgba(34,197,94,0.16)" stroke="#4ade80" strokeWidth="1.8" strokeDasharray="6 5" />
        <path d="M36 16 C68 32, 68 64, 36 80" stroke="#fde047" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        <line x1="36" y1="18" x2="36" y2="78" stroke="#bbf7d0" strokeWidth="1.8" />
        <line x1="20" y1="48" x2="78" y2="48" stroke="#22c55e" strokeWidth="3.2" strokeLinecap="round" />
        <polygon points="82,48 70,42 70,54" fill="#fde047" />
        <circle cx="48" cy="48" r="7" fill="#10b981" stroke="#ffffff" strokeWidth="1.6" />
      </svg>
    );
  }
  if (kind === 'princess-rescue') {
    return <_DaughterRescueSvg size={size} className={className} />;
  }
  if (kind === 'rival-crown') {
    // Map 5 Reward: Twin Crowns Oath-Breaker Medallion (Friend Turned Rival)
    return (
      <svg className={`arena-svg arena-relic-svg ${className}`} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <circle cx="48" cy="48" r="38" fill="rgba(249,115,22,0.18)" stroke="#f97316" strokeWidth="1.8" strokeDasharray="7 5" />
        <path d="M18 58 L24 30 L36 44 L44 26 L44 62 H18 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="1.8" />
        <path d="M78 58 L72 30 L60 44 L52 26 L52 62 H78 Z" fill="#7e22ce" stroke="#f0abfc" strokeWidth="1.8" />
        <polygon points="50,18 44,44 51,44 45,74 58,40 50,40" fill="#fde047" stroke="#ffffff" strokeWidth="1.2" />
      </svg>
    );
  }
  if (kind === 'valoria-heart') {
    // Map 6 Reward: Heart of Valoria Crimson Gem & Ocean Trident
    return (
      <svg className={`arena-svg arena-relic-svg ${className}`} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <circle cx="48" cy="48" r="38" fill="rgba(14,165,233,0.18)" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="6 5" />
        <path d="M48 76 C48 76, 20 58, 20 38 C20 26, 32 20, 42 26 C45 28, 48 33, 48 33 C48 33, 51 28, 54 26 C64 20, 76 26, 76 38 C76 58, 48 76, 48 76 Z" fill="#e11d48" stroke="#fef08a" strokeWidth="2.4" />
        <polygon points="48,36 55,47 48,58 41,47" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.4" />
      </svg>
    );
  }
  if (kind === 'eclipse-sundial') {
    // Map 7 Reward: Restored Seven-Star Solar Dawn Sundial
    return (
      <svg className={`arena-svg arena-relic-svg ${className}`} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <circle cx="48" cy="48" r="36" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="2.6" />
        <circle cx="48" cy="48" r="24" stroke="#c084fc" strokeWidth="2" strokeDasharray="5 4" />
        <circle cx="48" cy="48" r="12" fill="#090717" stroke="#f43f5e" strokeWidth="2" />
        <path d="M48 12 V26 M48 70 V84 M12 48 H26 M70 48 H84" stroke="#fde047" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    );
  }
  // Map 2 Default: Qasira Blazing Sunblade & Sunstone
  return (
    <svg className={`arena-svg arena-relic-svg ${className}`} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <circle cx="48" cy="48" r="38" fill="rgba(245,158,11,0.18)" stroke="#fcd34d" strokeWidth="1.8" strokeDasharray="8 5" />
      <path d="M48 10 L56 24 L53 64 H43 L40 24 Z" fill="#fef08a" stroke="#d97706" strokeWidth="2" />
      <rect x="30" y="62" width="36" height="7" rx="3" fill="#b45309" stroke="#fef3c7" strokeWidth="1.4" />
      <rect x="45" y="69" width="6" height="14" rx="2" fill="#78350f" />
      <circle cx="48" cy="44" r="6" fill="#0ea5e9" stroke="#ffffff" strokeWidth="1.5" />
    </svg>
  );
}

function _ArenaIconSvg({ kind = 'sword', size = 32, className = '' }) {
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
        <circle cx="32" cy="29" r="3.6" fill="#34d399" stroke="#fff" strokeWidth="1.2" />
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

export const KingHeroSvg = memo(_KingHeroSvg);
export const PlayableHeroSvg = memo(_PlayableHeroSvg);
export const QueenSvg = memo(_QueenSvg);
export const DaughterRescueSvg = memo(_DaughterRescueSvg);
export const RoyalMarriageSvg = memo(_RoyalMarriageSvg);
export const CompanionSvg = memo(_CompanionSvg);
export const BossMonsterSvg = memo(_BossMonsterSvg);
export const RealmRelicSvg = memo(_RealmRelicSvg);
export const ArenaIconSvg = memo(_ArenaIconSvg);
