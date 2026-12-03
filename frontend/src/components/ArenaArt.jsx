import React, { memo } from 'react';

function _KingHeroSvg({ className = '', size = 76 }) {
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

function _PlayableHeroSvg({ heroId = 'king', className = '', size = 76 }) {
  if (heroId === 'mage') {
    // Aria · Astral Sage (Indigo Celestial Cloak, Crescent Diadem & Floating Star-Crystal Staff)
    return (
      <svg className={`arena-svg arena-hero-svg hero-mage ${className}`} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="mageCloak" x1="25" y1="45" x2="88" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="55%" stopColor="#312e81" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <radialGradient id="mageCrystal" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ecfeff" />
            <stop offset="55%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#0284c7" />
          </radialGradient>
        </defs>
        <ellipse cx="60" cy="109" rx="34" ry="7" fill="rgba(56,189,248,0.28)" />
        <path className="svg-cape" d="M36 52 C14 70, 14 98, 26 108 L64 104 L52 52 Z" fill="#4338ca" opacity="0.88" />
        <path d="M39 54 C42 46, 78 46, 81 54 L88 104 C70 109, 50 109, 32 104 Z" fill="url(#mageCloak)" stroke="#67e8f9" strokeWidth="1.8" />
        <path d="M46 62 L60 77 L74 62" stroke="#fde047" strokeWidth="2.6" fill="none" />
        <polygon points="60,76 66,85 60,94 54,85" fill="url(#mageCrystal)" stroke="#fef08a" strokeWidth="1.2" />
        {/* Hood & Luminous Face */}
        <path d="M38 36 C38 14, 82 14, 82 36 L78 52 L42 52 Z" fill="#1e1b4b" stroke="#818cf8" strokeWidth="1.8" />
        <circle cx="60" cy="39" r="14" fill="#ffe0c4" />
        <path d="M49 34 Q55 31 59 35 M61 35 Q65 31 71 34" stroke="#1e1b4b" strokeWidth="1.4" />
        <circle cx="54" cy="39" r="2.3" fill="#22d3ee" />
        <circle cx="66" cy="39" r="2.3" fill="#22d3ee" />
        {/* Crescent Star Circlet */}
        <path d="M51 24 Q60 15 69 24 Q60 21 51 24 Z" fill="#fde047" />
        {/* Arcane Staff */}
        <g className="svg-weapon">
          <rect x="93" y="34" width="4.5" height="62" rx="2" fill="#94a3b8" stroke="#fde047" strokeWidth="1" />
          <circle className="svg-boss-halo" cx="95.2" cy="24" r="12" stroke="#67e8f9" strokeWidth="1.6" strokeDasharray="4 4" />
          <polygon points="95.2,11 104,24 95.2,37 86.5,24" fill="url(#mageCrystal)" stroke="#ffffff" strokeWidth="1.3" />
        </g>
      </svg>
    );
  }
  if (heroId === 'assassin') {
    // Rudra · Crimson Striker (Shadow Cowl, Flowing Red Scarf & Dual Shadow Katanas)
    return (
      <svg className={`arena-svg arena-hero-svg hero-assassin ${className}`} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="sinArmor" x1="32" y1="48" x2="88" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="55%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="109" rx="34" ry="7" fill="rgba(220,38,38,0.28)" />
        {/* Billowing Crimson Scarf */}
        <path className="svg-cape" d="M40 50 C14 54, 6 76, 16 94 C28 84, 38 72, 48 66 Z" fill="#dc2626" stroke="#fca5a5" strokeWidth="1.2" />
        {/* Dual Curved Blades */}
        <g className="svg-boss-claw-l">
          <path d="M18 30 C12 52, 22 70, 38 76 L41 70 C28 63, 21 48, 24 32 Z" fill="#e2e8f0" stroke="#f87171" strokeWidth="1.4" />
        </g>
        <g className="svg-weapon">
          <path d="M102 22 C110 46, 98 68, 82 76 L79 70 C92 63, 99 45, 95 24 Z" fill="#ffffff" stroke="#ef4444" strokeWidth="1.4" />
        </g>
        {/* Stealth Armor Torso */}
        <path d="M40 54 L80 54 L84 102 L36 102 Z" fill="url(#sinArmor)" stroke="#ef4444" strokeWidth="1.8" />
        <path d="M42 62 L78 86 M78 62 L42 86" stroke="#fbbf24" strokeWidth="2.4" opacity="0.85" />
        <rect x="38" y="84" width="44" height="5" rx="2" fill="#dc2626" />
        {/* Ninja Cowl & Golden Oni Brow-Band */}
        <circle cx="60" cy="38" r="17" fill="#0f172a" stroke="#ef4444" strokeWidth="1.6" />
        <path d="M43 32 H77 L74 26 H46 Z" fill="#fbbf24" />
        <path d="M48 39 L57 42 L49 44 Z M72 39 L63 42 L71 44 Z" fill="#fde047" />
        <path d="M44 45 L76 45 L73 56 L47 56 Z" fill="#b91c1c" />
      </svg>
    );
  }
  if (heroId === 'guardian') {
    // Kavach · Iron Sentinel (Heavy Gold-Steel Bastion Plate, Runic Tower Shield & Sun-Halberd)
    return (
      <svg className={`arena-svg arena-hero-svg hero-guardian ${className}`} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="palSteel" x1="30" y1="30" x2="90" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#451a03" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="109" rx="36" ry="7" fill="rgba(250,204,21,0.28)" />
        {/* Royal Cobalt Plume Helmet */}
        <path className="svg-cape" d="M56 14 C36 6, 26 22, 34 36 L58 26 Z" fill="#2563eb" stroke="#93c5fd" strokeWidth="1.2" />
        {/* Bastion Pauldrons & Plate */}
        <path d="M34 52 L18 62 L28 84 L44 76 Z" fill="#334155" stroke="#fbbf24" strokeWidth="1.8" />
        <path d="M86 52 L102 62 L92 84 L76 76 Z" fill="#334155" stroke="#fbbf24" strokeWidth="1.8" />
        <path d="M38 54 C42 46, 78 46, 82 54 L86 102 L34 102 Z" fill="url(#palSteel)" stroke="#fef08a" strokeWidth="2" />
        {/* Helmet Visor */}
        <path d="M44 30 C44 16, 76 16, 76 30 L74 52 L46 52 Z" fill="#1e293b" stroke="#fbbf24" strokeWidth="2" />
        <rect x="50" y="34" width="20" height="5" rx="2" fill="#38bdf8" />
        {/* Runic Tower Shield */}
        <path className="svg-boss-claw-l" d="M14 54 L36 48 L36 86 C36 98, 25 106, 25 106 C25 106, 14 98, 14 86 Z" fill="#1d4ed8" stroke="#fde047" strokeWidth="2.2" />
        <circle cx="25" cy="73" r="5" fill="#fde047" />
        {/* Golden Halberd */}
        <g className="svg-weapon">
          <rect x="94" y="20" width="4.5" height="78" rx="2" fill="#78350f" />
          <path d="M96 10 L108 26 L96 42 Z" fill="#e0f2fe" stroke="#fbbf24" strokeWidth="1.6" />
        </g>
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

function _CompanionSvg({ id = 'wolf', className = '', size = 56 }) {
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

function _BossMonsterSvg({ biome = 'forest', questId = 'queen-rescue', className = '', size = 86 }) {
  const isPirate = questId === 'pirate-seas';
  const isEclipse = questId === 'eclipse-war';
  const pirateTag = isPirate || isEclipse ? 'pirate-boss' : '';
  const uid = `b-${biome}`;

  if (biome === 'eclipse') {
    // Emperor Vaitar — Winged Astral Eclipse Titan with Jagged Obsidian Crown & Void Wings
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
        {/* Solar-Eclipse Corona */}
        <circle cx="90" cy="68" r="52" fill={`url(#${uid}-corona)`} />
        <circle className="svg-boss-halo" cx="90" cy="68" r="58" stroke="#fbbf24" strokeWidth="2.2" strokeDasharray="10 6" opacity="0.8" />
        <circle className="svg-chrono-ring-rev" cx="90" cy="68" r="47" stroke="#f43f5e" strokeWidth="1.8" strokeDasharray="6 8" opacity="0.78" />
        {/* Layered Bone-Strut Void Wings */}
        <g className="svg-wing-l">
          <path d="M64 70 L18 22 L10 56 L28 60 L14 86 L40 78 L28 104 L64 88 Z" fill={`url(#${uid}-wing)`} stroke="#fde047" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M64 74 L22 30 M64 80 L20 62 M64 84 L32 96" stroke="#fef08a" strokeWidth="1.4" opacity="0.7" />
        </g>
        <g className="svg-wing-r">
          <path d="M116 70 L162 22 L170 56 L152 60 L166 86 L140 78 L152 104 L116 88 Z" fill={`url(#${uid}-wing)`} stroke="#fde047" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M116 74 L158 30 M116 80 L160 62 M116 84 L148 96" stroke="#fef08a" strokeWidth="1.4" opacity="0.7" />
        </g>
        {/* Jagged Obsidian Horns + Tri-Spire Crown */}
        <path d="M62 42 C46 28, 44 12, 54 6 C54 18, 62 28, 72 34 Z" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="1.6" />
        <path d="M118 42 C134 28, 136 12, 126 6 C126 18, 118 28, 108 34 Z" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="1.6" />
        <path d="M70 36 L77 14 L84 27 L90 7 L96 27 L103 14 L110 36 Z" fill="#fbbf24" stroke="#7c2d12" strokeWidth="1.5" strokeLinejoin="round" />
        {/* Armored Torso & Pauldrons */}
        <path d="M52 72 L34 86 L46 112 L62 102 Z" fill="#311042" stroke="#c084fc" strokeWidth="1.6" />
        <path d="M128 72 L146 86 L134 112 L118 102 Z" fill="#311042" stroke="#c084fc" strokeWidth="1.6" />
        <path d="M58 56 C56 36, 124 36, 122 56 L126 116 L90 138 L54 116 Z" fill={`url(#${uid}-body)`} stroke="#fde047" strokeWidth="2.2" />
        <path d="M68 82 L90 96 L112 82 M70 98 L90 112 L110 98" stroke="#fbbf24" strokeWidth="1.8" opacity="0.7" fill="none" />
        {/* Chest Singularity Core */}
        <polygon className="svg-boss-core" points="90,82 99,94 90,106 81,94" fill="#f43f5e" stroke="#fde047" strokeWidth="1.8" />
        {/* Fierce Helm Visor & Glowing Slit Eyes */}
        <path d="M65 50 L84 58 L70 64 Z" fill="#fef08a" />
        <path d="M115 50 L96 58 L110 64 Z" fill="#fef08a" />
        <circle cx="74" cy="56" r="2.2" fill="#dc2626" />
        <circle cx="106" cy="56" r="2.2" fill="#dc2626" />
        {/* Fanged Maw */}
        <path d="M72 68 Q90 76 108 68 L104 82 Q90 88 76 82 Z" fill="#090514" stroke="#f43f5e" strokeWidth="1.4" />
        <path className="svg-boss-jaw" d="M75 69 L79 79 L84 71 L90 81 L96 71 L101 79 L105 69" stroke="#fef9c3" strokeWidth="2.1" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'desert') {
    // Vritra-Samrat — Coiled Horned Sandstorm Basilisk-Wyrm with Scythe Claws & Venom Fangs
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-scale`} cx="45%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="48%" stopColor="#d97706" />
            <stop offset="85%" stopColor="#7c2d12" />
            <stop offset="100%" stopColor="#3b1506" />
          </radialGradient>
          <linearGradient id={`${uid}-hood`} x1="30" y1="25" x2="150" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="55%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#451a03" />
          </linearGradient>
        </defs>
        <ellipse cx="90" cy="150" rx="60" ry="8" fill="rgba(217,119,6,0.38)" />
        <circle className="svg-boss-halo" cx="90" cy="76" r="56" stroke="#f59e0b" strokeWidth="2" strokeDasharray="8 6" opacity="0.65" />
        {/* Coiled Desert Serpent Tail */}
        <path d="M36 128 C20 120, 26 96, 52 102 C66 105, 114 105, 134 102 C156 99, 162 126, 138 134 C112 142, 62 142, 36 128 Z" fill={`url(#${uid}-hood)`} stroke="#fde68a" strokeWidth="2" />
        <path d="M52 124 Q90 134 128 124" stroke="#78350f" strokeWidth="3" strokeDasharray="7 5" fill="none" />
        {/* Scythe Fore-Claws */}
        <g className="svg-boss-claw-l">
          <path d="M48 76 L20 48 L12 72 L30 74 L18 92 L46 88 Z" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
        <g className="svg-boss-claw-r">
          <path d="M132 76 L160 48 L168 72 L150 74 L162 92 L134 88 Z" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.6" strokeLinejoin="round" />
        </g>
        {/* Flared Cobra / Wyrm Hood Crest */}
        <path d="M46 86 C32 54, 48 24, 90 18 C132 24, 148 54, 134 86 L116 112 L64 112 Z" fill={`url(#${uid}-hood)`} stroke="#fef08a" strokeWidth="2" />
        <path d="M62 28 L52 8 L74 22 L90 6 L106 22 L128 8 L118 28 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
        {/* Armored Skull Plates */}
        <path d="M58 54 C60 32, 120 32, 122 54 L116 96 L90 112 L64 96 Z" fill={`url(#${uid}-scale)`} stroke="#fef3c7" strokeWidth="2" />
        <path d="M64 46 L86 58 M116 46 L94 58" stroke="#451a03" strokeWidth="3.2" strokeLinecap="round" />
        <polygon className="svg-boss-core" points="90,34 97,44 90,54 83,44" fill="#ef4444" stroke="#fde047" strokeWidth="1.6" />
        {/* Slit Viper Eyes */}
        <path d="M66 56 L82 61 L70 67 Z" fill="#fef08a" />
        <path d="M114 56 L98 61 L110 67 Z" fill="#fef08a" />
        <rect x="73" y="57" width="2.4" height="8" rx="1" fill="#451a03" />
        <rect x="104.6" y="57" width="2.4" height="8" rx="1" fill="#451a03" />
        {/* Snarling Jaw & Venom Fangs */}
        <path d="M69 78 Q90 98 111 78 L104 94 Q90 100 76 94 Z" fill="#380f05" stroke="#fbbf24" strokeWidth="1.5" />
        <path className="svg-boss-jaw" d="M72 79 L77 93 L82 81 L90 91 L98 81 L103 93 L108 79" stroke="#fffbeb" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'dwarf') {
    // Loha-Asura — Horned Obsidian Molten-Forge Colossus wielding Great Warhammer
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-iron`} x1="35" y1="22" x2="145" y2="142" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="48%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>
          <radialGradient id={`${uid}-lava`} cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#7c2d12" />
          </radialGradient>
        </defs>
        <ellipse cx="90" cy="152" rx="58" ry="8" fill="rgba(234,88,12,0.36)" />
        <circle className="svg-boss-halo" cx="90" cy="74" r="56" stroke="#fb923c" strokeWidth="2" strokeDasharray="10 5" opacity="0.65" />
        {/* Great Forgelord Hammer & Shield Gauntlet */}
        <g className="svg-boss-claw-l">
          <rect x="16" y="42" width="12" height="72" rx="4" fill="#475569" stroke="#fdba74" strokeWidth="1.4" />
          <path d="M6 26 L38 20 L42 52 L8 48 Z" fill={`url(#${uid}-iron)`} stroke="#fb923c" strokeWidth="2" />
          <line x1="14" y1="34" x2="32" y2="34" stroke="#fde047" strokeWidth="2.5" />
        </g>
        <g className="svg-boss-claw-r">
          <path d="M138 64 L164 52 L170 92 L144 106 L132 88 Z" fill={`url(#${uid}-iron)`} stroke="#fb923c" strokeWidth="1.8" />
          <path d="M144 96 L150 112 L158 98 L166 112 L169 94" stroke="#fde047" strokeWidth="2" fill="none" />
        </g>
        {/* Massive Horned Ironclad Shoulders */}
        <path d="M36 68 L22 34 L52 48 Z" fill="#f97316" stroke="#fef08a" strokeWidth="1.5" />
        <path d="M144 68 L158 34 L128 48 Z" fill="#f97316" stroke="#fef08a" strokeWidth="1.5" />
        <path d="M38 64 C40 48, 140 48, 142 64 L132 128 L90 144 L48 128 Z" fill={`url(#${uid}-iron)`} stroke="#fdba74" strokeWidth="2.2" />
        {/* Molten Cracks across Chest Armor */}
        <path d="M56 84 L74 96 L64 114 M124 84 L106 96 L116 114" stroke="#f97316" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <circle className="svg-boss-core" cx="90" cy="98" r="11" fill={`url(#${uid}-lava)`} stroke="#fef08a" strokeWidth="2" />
        {/* Horned Bull-Mask Helm */}
        <path d="M60 46 C52 24, 34 12, 26 20 C36 28, 44 38, 56 54 Z" fill="#cbd5e1" stroke="#7c2d12" strokeWidth="1.6" />
        <path d="M120 46 C128 24, 146 12, 154 20 C144 28, 136 38, 124 54 Z" fill="#cbd5e1" stroke="#7c2d12" strokeWidth="1.6" />
        <path d="M64 36 L90 22 L116 36 L112 74 L90 84 L68 74 Z" fill="#1e293b" stroke="#fb923c" strokeWidth="2.2" />
        <path d="M72 48 L86 53 L74 58 Z M108 48 L94 53 L106 58 Z" fill="#fde047" />
        <path className="svg-boss-jaw" d="M72 64 L79 74 L85 66 L90 75 L95 66 L101 74 L108 64" stroke="#fb923c" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'frost') {
    // Him-Yaksh — Sovereign Glacial Crown-Wraith with Jagged Crystal Antlers & Ice Scythes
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
        {/* Floating Ice Crystal Wings */}
        <g className="svg-wing-l">
          <polygon points="62,68 18,32 10,64 42,74" fill="#38bdf8" stroke="#ecfeff" strokeWidth="1.5" />
          <polygon points="58,82 14,84 26,112 60,96" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.5" />
        </g>
        <g className="svg-wing-r">
          <polygon points="118,68 162,32 170,64 138,74" fill="#38bdf8" stroke="#ecfeff" strokeWidth="1.5" />
          <polygon points="122,82 166,84 154,112 120,96" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.5" />
        </g>
        {/* Towering Glacial Crown & Antlers */}
        <path d="M62 42 L44 12 L58 26 L62 6 L72 28 Z" fill="#a5f3fc" stroke="#0284c7" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M118 42 L136 12 L122 26 L118 6 L108 28 Z" fill="#a5f3fc" stroke="#0284c7" strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="90,8 99,28 90,38 81,28" fill="#ecfeff" stroke="#0ea5e9" strokeWidth="1.5" />
        {/* Spectral Cloaked Body */}
        <path d="M60 44 C64 30, 116 30, 120 44 L132 132 L110 118 L90 144 L70 118 L48 132 Z" fill={`url(#${uid}-ice)`} stroke="#cffafe" strokeWidth="2.2" />
        <polygon className="svg-boss-core" points="90,82 100,96 90,112 80,96" fill="#ffffff" stroke="#0284c7" strokeWidth="2" />
        {/* Sharp Frost-Demon Mask */}
        <path d="M68 48 L86 56 L72 62 Z M112 48 L94 56 L108 62 Z" fill="#082f49" />
        <circle cx="76" cy="55" r="2.6" fill="#67e8f9" />
        <circle cx="104" cy="55" r="2.6" fill="#67e8f9" />
        <path className="svg-boss-jaw" d="M72 72 L78 83 L84 74 L90 85 L96 74 L102 83 L108 72" stroke="#ecfeff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'city') {
    // Admiral / Senapati Kaelen — Armored Warlord with Dual Curved Sabers & Storm-Cloak
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-cloak`} x1="20" y1="45" x2="160" y2="152" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#b91c1c" />
            <stop offset="65%" stopColor="#450a0a" />
            <stop offset="100%" stopColor="#090d16" />
          </linearGradient>
          <linearGradient id={`${uid}-armor`} x1="45" y1="30" x2="135" y2="128" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="50%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#090d16" />
          </linearGradient>
        </defs>
        <ellipse cx="90" cy="152" rx="58" ry="8" fill="rgba(220,38,38,0.34)" />
        <circle className="svg-boss-halo" cx="90" cy="74" r="56" stroke="#f87171" strokeWidth="2" strokeDasharray="9 5" opacity="0.68" />
        {/* Billowing Warlord Cape */}
        <path className="svg-cape" d="M50 60 L18 140 L58 128 L90 144 L122 128 L162 140 L130 60 Z" fill={`url(#${uid}-cloak)`} stroke="#fca5a5" strokeWidth="1.4" />
        {/* Twin Curved Runic Sabers */}
        <g className="svg-boss-claw-l">
          <path d="M22 24 C10 56, 26 86, 48 96 L52 88 C34 78, 24 54, 30 28 Z" fill="#e2e8f0" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x="42" y="84" width="14" height="5" rx="2" fill="#fbbf24" transform="rotate(-24 42 84)" />
        </g>
        <g className="svg-boss-claw-r">
          <path d="M158 24 C170 56, 154 86, 132 96 L128 88 C146 78, 156 54, 150 28 Z" fill="#e2e8f0" stroke="#38bdf8" strokeWidth="1.5" />
          <rect x="124" y="84" width="14" height="5" rx="2" fill="#fbbf24" transform="rotate(24 138 84)" />
        </g>
        {/* Spiked Commander Pauldrons & Cuirass */}
        <path d="M50 66 L28 54 L40 84 Z" fill="#334155" stroke="#fbbf24" strokeWidth="1.6" />
        <path d="M130 66 L152 54 L140 84 Z" fill="#334155" stroke="#fbbf24" strokeWidth="1.6" />
        <path d="M56 60 L124 60 L118 126 L90 138 L62 126 Z" fill={`url(#${uid}-armor)`} stroke="#fbbf24" strokeWidth="2.2" />
        <path d="M68 72 L90 92 L112 72" stroke="#f87171" strokeWidth="2.5" fill="none" />
        <circle className="svg-boss-core" cx="90" cy="98" r="7" fill="#fbbf24" stroke="#ef4444" strokeWidth="2" />
        {/* Winged Horned Helm */}
        <path d="M64 36 L44 10 L72 28 M116 36 L136 10 L108 28" fill="#fbbf24" stroke="#78350f" strokeWidth="1.4" />
        <path d="M66 36 C68 22, 112 22, 114 36 L112 66 L90 76 L68 66 Z" fill="#0f172a" stroke="#f87171" strokeWidth="2" />
        <path d="M72 47 L87 52 L74 56 Z M108 47 L93 52 L106 56 Z" fill="#ef4444" />
        <path className="svg-boss-jaw" d="M78 63 L90 67 L102 63" stroke="#fca5a5" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'kraken' || (isPirate && biome === 'citadel')) {
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-body`} cx="45%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#1e3a8a" />
            <stop offset="100%" stopColor="#0f172a" />
          </radialGradient>
        </defs>
        <ellipse cx="90" cy="152" rx="62" ry="8" fill="rgba(14,165,233,0.36)" />
        <circle className="svg-boss-halo" cx="90" cy="72" r="56" stroke="#38bdf8" strokeWidth="2.2" strokeDasharray="9 6" opacity="0.7" />
        <g className="svg-kraken-l">
          <path d="M62 88 C30 82, 8 46, 20 20 C28 42, 34 62, 62 72 Z" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1.6" />
          <path d="M62 102 C22 110, 6 134, 24 148 C32 132, 42 120, 68 114 Z" fill="#7e22ce" stroke="#f472b6" strokeWidth="1.5" />
        </g>
        <g className="svg-kraken-r">
          <path d="M118 88 C150 82, 172 46, 160 20 C152 42, 146 62, 118 72 Z" fill="#0284c7" stroke="#7dd3fc" strokeWidth="1.6" />
          <path d="M118 102 C158 110, 174 134, 156 148 C148 132, 138 120, 112 114 Z" fill="#7e22ce" stroke="#f472b6" strokeWidth="1.5" />
        </g>
        <path d="M64 34 L72 14 L82 26 L90 9 L98 26 L108 14 L116 34 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
        <path d="M56 64 C56 26, 124 26, 124 64 L118 108 L90 124 L62 108 Z" fill={`url(#${uid}-body)`} stroke="#7dd3fc" strokeWidth="2.2" />
        <polygon className="svg-boss-core" points="90,38 98,48 90,58 82,48" fill="#f43f5e" stroke="#fde047" strokeWidth="1.6" />
        <path d="M66 64 L84 71 L68 76 Z M114 64 L96 71 L112 76 Z" fill="#fde047" />
        <path className="svg-boss-jaw" d="M74 88 L81 100 L90 90 L99 100 L106 88" stroke="#e0f2fe" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'cave') {
    // Shilak Raksh — Abyssal Gargoyle-Vampire Wyvern with Shredded Leathery Wings & Sonic Crest
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-wing`} x1="12" y1="24" x2="168" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#a855f7" />
            <stop offset="55%" stopColor="#4c1d95" />
            <stop offset="100%" stopColor="#0f0720" />
          </linearGradient>
          <radialGradient id={`${uid}-body`} cx="45%" cy="32%" r="65%">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="60%" stopColor="#2e1065" />
            <stop offset="100%" stopColor="#090514" />
          </radialGradient>
        </defs>
        <ellipse cx="90" cy="150" rx="52" ry="8" fill="rgba(88,28,135,0.45)" />
        <circle className="svg-boss-sonar" cx="90" cy="74" r="52" stroke="#e879f9" strokeWidth="2" opacity="0.6" />
        {/* Jagged Bat-Wyvern Wings */}
        <g className="svg-wing-l">
          <path d="M68 68 L22 18 L10 66 L26 62 L24 88 L46 78 L52 102 L68 90 Z" fill={`url(#${uid}-wing)`} stroke="#d8b4fe" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M66 72 L22 26 M66 78 L18 66 M66 84 L32 88" stroke="#e9d5ff" strokeWidth="1.3" opacity="0.55" />
        </g>
        <g className="svg-wing-r">
          <path d="M112 68 L158 18 L170 66 L154 62 L156 88 L134 78 L128 102 L112 90 Z" fill={`url(#${uid}-wing)`} stroke="#d8b4fe" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M114 72 L158 26 M114 78 L162 66 M114 84 L148 88" stroke="#e9d5ff" strokeWidth="1.3" opacity="0.55" />
        </g>
        {/* Jagged Demon Ears & Center Horn */}
        <path d="M66 44 L44 10 L76 34 Z" fill="#581c87" stroke="#e9d5ff" strokeWidth="1.5" />
        <path d="M114 44 L136 10 L104 34 Z" fill="#581c87" stroke="#e9d5ff" strokeWidth="1.5" />
        <polygon points="90,14 96,36 84,36" fill="#e879f9" stroke="#f5d0fe" strokeWidth="1.3" />
        {/* Gargoyle Torso */}
        <path d="M60 56 C60 32, 120 32, 120 56 L116 116 L90 134 L64 116 Z" fill={`url(#${uid}-body)`} stroke="#c084fc" strokeWidth="2" />
        <path d="M72 86 L90 98 L108 86" stroke="#a855f7" strokeWidth="2.2" fill="none" />
        <polygon className="svg-boss-core" points="90,38 96,47 90,56 84,47" fill="#f0abfc" />
        <path d="M67 56 L84 62 L71 67 Z M113 56 L96 62 L109 67 Z" fill="#f0abfc" />
        <path className="svg-boss-jaw" d="M70 76 L76 90 L82 78 L90 88 L98 78 L104 90 L110 76" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'falls') {
    // Megh-Kapi — War-Armored Waterfall Mammoth Titan with Golden Crown & Tidal Jets
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-skin`} cx="42%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#a5f3fc" />
            <stop offset="52%" stopColor="#0e7490" />
            <stop offset="100%" stopColor="#082f49" />
          </radialGradient>
        </defs>
        <ellipse cx="90" cy="152" rx="60" ry="8" fill="rgba(14,165,233,0.38)" />
        <circle className="svg-boss-halo" cx="90" cy="70" r="56" stroke="#38bdf8" strokeWidth="2" strokeDasharray="8 5" opacity="0.62" />
        {/* Massive Flared Fin-Ears */}
        <path className="svg-wing-l" d="M54 54 C14 30, 8 78, 32 98 C44 96, 54 88, 58 76 Z" fill="#0e7490" stroke="#a5f3fc" strokeWidth="2" />
        <path className="svg-wing-r" d="M126 54 C166 30, 172 78, 148 98 C136 96, 126 88, 122 76 Z" fill="#0e7490" stroke="#a5f3fc" strokeWidth="2" />
        {/* Armored Body & Skull */}
        <path d="M52 54 C54 24, 126 24, 128 54 L124 122 L90 136 L56 122 Z" fill={`url(#${uid}-skin)`} stroke="#bae6fd" strokeWidth="2.2" />
        {/* Battle Helm Plate */}
        <path d="M62 38 L90 18 L118 38 L108 54 L72 54 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="1.8" />
        <circle className="svg-boss-core" cx="90" cy="36" r="5.5" fill="#38bdf8" stroke="#fff" strokeWidth="1.4" />
        {/* Curved War Tusks */}
        <path d="M62 84 C36 92, 24 118, 42 130 C50 116, 56 102, 68 92 Z" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.6" />
        <path d="M118 84 C144 92, 156 118, 138 130 C130 116, 124 102, 112 92 Z" fill="#fefce8" stroke="#ca8a04" strokeWidth="1.6" />
        {/* Muscular Trunk + Tidal Cannon Blast */}
        <path className="svg-boss-jaw" d="M80 74 C78 106, 90 132, 112 124 C120 120, 118 106, 106 108 C98 110, 96 92, 100 74 Z" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.8" />
        <g className="svg-water-jet">
          <path d="M116 114 Q140 96 156 118" stroke="#7dd3fc" strokeWidth="4" strokeLinecap="round" />
          <circle cx="158" cy="124" r="4" fill="#e0f2fe" />
          <circle cx="144" cy="126" r="2.8" fill="#38bdf8" />
        </g>
        <path d="M66 58 L82 63 L70 67 Z M114 58 L98 63 L110 67 Z" fill="#fde047" />
      </svg>
    );
  }

  if (biome === 'ocean') {
    // Makara — Armored Sea-Serpent Leviathan with Fin-Wings & Razor Jaws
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
        {/* Dorsal Fin-Crests & Webbed Sea-Wings */}
        <path className="svg-wing-l" d="M52 72 L12 42 L20 76 L10 92 L50 96 Z" fill="#0d9488" stroke="#99f6e4" strokeWidth="1.6" />
        <path className="svg-wing-r" d="M128 72 L168 42 L160 76 L170 92 L130 96 Z" fill="#0d9488" stroke="#99f6e4" strokeWidth="1.6" />
        <path d="M52 44 L44 16 L66 34 L76 12 L90 32 L104 12 L114 34 L136 16 L128 44 Z" fill="#14b8a6" stroke="#ccfbf1" strokeWidth="1.6" />
        {/* Crocodilian Armored Snout & Jaw */}
        <path d="M44 68 C46 32, 134 32, 136 68 L128 118 L90 134 L52 118 Z" fill={`url(#${uid}-scale)`} stroke="#99f6e4" strokeWidth="2.2" />
        <polygon className="svg-boss-core" points="90,34 97,44 90,54 83,44" fill="#38bdf8" stroke="#fff" strokeWidth="1.4" />
        <path d="M56 54 L82 62 L62 68 Z M124 54 L98 62 L118 68 Z" fill="#fde047" />
        <rect x="67" y="56" width="2.4" height="8" fill="#042f2e" />
        <rect x="110.6" y="56" width="2.4" height="8" fill="#042f2e" />
        <path d="M46 82 Q90 122 134 82 L122 108 Q90 128 58 108 Z" fill="#052e2b" stroke="#5eead4" strokeWidth="1.8" />
        <path className="svg-boss-jaw" d="M52 84 L58 98 L65 86 L73 102 L82 88 L90 103 L98 88 L107 102 L115 86 L122 98 L128 84" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'cave-water') {
    // Jal-Sarp / Subterranean Crystal-Shell Ancient Guardian
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-shell`} cx="45%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#99f6e4" />
            <stop offset="50%" stopColor="#0284c7" />
            <stop offset="100%" stopColor="#0c4a6e" />
          </radialGradient>
        </defs>
        <ellipse cx="90" cy="150" rx="58" ry="8" fill="rgba(20,184,166,0.38)" />
        <circle className="svg-boss-halo" cx="90" cy="76" r="56" stroke="#2dd4bf" strokeWidth="2" strokeDasharray="6 6" opacity="0.62" />
        <circle className="svg-chrono-ring-rev" cx="90" cy="76" r="46" stroke="#a7f3d0" strokeWidth="1.5" strokeDasharray="4 9" opacity="0.7" />
        {/* Crystal Spire Shell */}
        <path d="M24 88 L42 36 L68 54 L90 18 L112 54 L138 36 L156 88 Z" fill={`url(#${uid}-shell)`} stroke="#cffafe" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon className="svg-boss-core" points="90,46 108,64 98,84 82,84 72,64" fill="#0e7490" stroke="#fef08a" strokeWidth="2" />
        <circle className="svg-orb-float" cx="26" cy="48" r="6" fill="#67e8f9" stroke="#fff" strokeWidth="1.2" />
        <circle className="svg-orb-float" cx="154" cy="48" r="6" fill="#67e8f9" stroke="#fff" strokeWidth="1.2" />
        {/* Armored Snapper Head */}
        <path d="M58 84 L122 84 L116 128 L90 140 L64 128 Z" fill="#0f766e" stroke="#99f6e4" strokeWidth="2" />
        <path d="M68 96 L85 101 L72 106 Z M112 96 L95 101 L108 106 Z" fill="#fde047" />
        <path className="svg-boss-jaw" d="M70 116 L78 128 L90 118 L102 128 L110 116" stroke="#ecfeff" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (biome === 'island') {
    // Agninaag — Radiant Solar Phoenix-Seraph with Layered Flame Plumes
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
        {/* Blazing Feathered Tail Fan */}
        <g className="svg-plume-fan">
          <path d="M16 96 C12 24, 168 24, 164 96 L128 84 L90 92 L52 84 Z" fill={`url(#${uid}-plume)`} stroke="#fef08a" strokeWidth="2" />
          <polygon points="46,66 53,54 60,66 53,74" fill="#2dd4bf" stroke="#fef08a" strokeWidth="1.4" />
          <polygon points="90,34 98,48 90,62 82,48" fill="#2dd4bf" stroke="#fef08a" strokeWidth="1.4" />
          <polygon points="134,66 127,54 120,66 127,74" fill="#2dd4bf" stroke="#fef08a" strokeWidth="1.4" />
        </g>
        <path className="svg-dragon-fire" d="M74 42 L90 12 L106 42 Z" fill="#fde047" />
        {/* Regal Armored Sun-Bird Body */}
        <path d="M64 68 C64 46, 116 46, 116 68 L110 126 L90 138 L70 126 Z" fill="#115e59" stroke="#fde047" strokeWidth="2.2" />
        <circle className="svg-boss-core" cx="90" cy="96" r="8" fill="#fb923c" stroke="#fef08a" strokeWidth="1.6" />
        <path d="M70 64 L85 70 L73 74 Z M110 64 L95 70 L107 74 Z" fill="#fef08a" />
        <path className="svg-boss-jaw" d="M82 74 L90 94 L98 74 Z" fill="#fbbf24" stroke="#92400e" strokeWidth="1.3" />
      </svg>
    );
  }

  if (biome === 'citadel') {
    // Mahashesh — Seven-Crowned Crimson Sky Dragon with Layered Wings & Blazing Inferno Breath
    return (
      <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={`${uid}-body`} cx="42%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#fb7185" />
            <stop offset="48%" stopColor="#b91c1c" />
            <stop offset="100%" stopColor="#450a0a" />
          </radialGradient>
          <linearGradient id={`${uid}-wing`} x1="12" y1="18" x2="168" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="50%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#450a0a" />
          </linearGradient>
        </defs>
        <ellipse cx="90" cy="152" rx="64" ry="8" fill="rgba(220,38,38,0.42)" />
        <circle className="svg-boss-halo" cx="90" cy="72" r="58" stroke="#fb7185" strokeWidth="2.2" strokeDasharray="9 5" opacity="0.7" />
        {/* Massive Dragon Wings */}
        <g className="svg-wing-l">
          <path d="M64 68 L14 16 L8 58 L28 56 L18 86 L46 76 L38 102 L64 88 Z" fill={`url(#${uid}-wing)`} stroke="#fde047" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M64 72 L16 24 M64 78 L12 58 M64 84 L26 86" stroke="#fef08a" strokeWidth="1.4" opacity="0.6" />
        </g>
        <g className="svg-wing-r">
          <path d="M116 68 L166 16 L172 58 L152 56 L162 86 L134 76 L142 102 L116 88 Z" fill={`url(#${uid}-wing)`} stroke="#fde047" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M116 72 L164 24 M116 78 L168 58 M116 84 L154 86" stroke="#fef08a" strokeWidth="1.4" opacity="0.6" />
        </g>
        {/* Twin Horns + Seven-Point Crown */}
        <path d="M62 42 L42 8 L72 30 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
        <path d="M118 42 L138 8 L108 30 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
        <path d="M70 36 L78 16 L84 28 L90 10 L96 28 L102 16 L110 36 Z" fill="#fde047" stroke="#92400e" strokeWidth="1.4" />
        {/* Scaled Dragon Chest & Armored Head */}
        <path d="M58 54 C58 30, 122 30, 122 54 L118 118 L90 134 L62 118 Z" fill={`url(#${uid}-body)`} stroke="#fde047" strokeWidth="2.2" />
        <path d="M72 88 H108 M76 102 H104 M82 116 H98" stroke="#fcd34d" strokeWidth="2" opacity="0.55" />
        <path d="M66 54 L84 61 L69 66 Z M114 54 L96 61 L111 66 Z" fill="#fef08a" />
        <path className="svg-dragon-fire" d="M76 92 C70 116, 80 134, 90 144 C100 134, 110 116, 104 92 Q90 104 76 92 Z" fill="#f97316" opacity="0.92" />
        <path className="svg-dragon-fire" d="M82 94 C80 112, 86 124, 90 131 C94 124, 100 112, 98 94 Z" fill="#fef08a" />
        <path className="svg-boss-jaw" d="M72 78 L78 90 L84 80 L96 80 L102 90 L108 78" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <circle className="svg-boss-core" cx="90" cy="70" r="6" fill="#fde047" stroke="#f97316" strokeWidth="1.5" />
      </svg>
    );
  }

  // Default 'forest': Banraksh — Primal Sabre-Fanged Spirit Tiger Beast with Glowing Forest Runes
  return (
    <svg className={`arena-svg arena-boss-svg ${pirateTag} ${className}`} width={size} height={size} viewBox="0 0 180 164" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-fur`} cx="45%" cy="30%" r="68%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="48%" stopColor="#ea580c" />
          <stop offset="100%" stopColor="#7c2d12" />
        </radialGradient>
      </defs>
      <ellipse cx="90" cy="150" rx="58" ry="8" fill="rgba(0,0,0,0.44)" />
      <circle className="svg-boss-halo" cx="90" cy="76" r="56" stroke="#f59e0b" strokeWidth="2" strokeDasharray="7 5" opacity="0.62" />
      {/* Razor Slash Claws */}
      <g className="svg-boss-claw-l">
        <path d="M18 68 L44 54 L26 84 M14 82 L42 68 L22 98 M18 98 L44 82" stroke="#fef08a" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g className="svg-boss-claw-r">
        <path d="M162 68 L136 54 L154 84 M166 82 L138 68 L158 98 M162 98 L136 82" stroke="#fef08a" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* Spiked Mane & Wolf-Tiger Ears */}
      <path d="M44 48 L36 18 L66 36 Z" fill="#ea580c" stroke="#451a03" strokeWidth="2" />
      <path d="M136 48 L144 18 L114 36 Z" fill="#ea580c" stroke="#451a03" strokeWidth="2" />
      <path d="M46 72 L28 60 L40 88 L30 104 L52 108 Z" fill="#9a3412" stroke="#fbbf24" strokeWidth="1.4" />
      <path d="M134 72 L152 60 L140 88 L150 104 L128 108 Z" fill="#9a3412" stroke="#fbbf24" strokeWidth="1.4" />
      {/* Sculpted Tiger Head & Stripes */}
      <path d="M48 64 C48 28, 132 28, 132 64 L126 118 L90 134 L54 118 Z" fill={`url(#${uid}-fur)`} stroke="#451a03" strokeWidth="2.2" />
      <path d="M90 30 L83 48 L90 44 L97 48 Z M52 54 L68 60 L54 66 Z M128 54 L112 60 L126 66 Z" fill="#291206" />
      <polygon className="svg-boss-core" points="90,46 95,54 90,62 85,54" fill="#4ade80" stroke="#ecfdf5" strokeWidth="1.2" />
      {/* Fierce Slanted Eyes */}
      <path d="M62 58 L82 64 L66 70 Z M118 58 L98 64 L114 70 Z" fill="#fef08a" />
      <rect x="70" y="60" width="2.5" height="8" fill="#1c0d04" />
      <rect x="107.5" y="60" width="2.5" height="8" fill="#1c0d04" />
      {/* Snout & Sabre Fangs */}
      <path d="M66 86 Q90 120 114 86 L106 112 Q90 120 74 112 Z" fill="#451006" stroke="#fde68a" strokeWidth="1.5" />
      <path d="M82 78 L98 78 L90 88 Z" fill="#dc2626" />
      <path className="svg-boss-jaw" d="M71 86 L76 105 L82 88 M98 88 L104 105 L109 86" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" fill="none" />
    </svg>
  );
}

function _RealmRelicSvg({ kind = 'sun-prism', size = 68, className = '' }) {
  if (kind === 'aurora-beacon') {
    return (
      <svg className={`arena-svg arena-relic-svg ${className}`} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <circle cx="48" cy="48" r="38" fill="rgba(34,211,238,0.16)" stroke="#67e8f9" strokeWidth="1.8" strokeDasharray="6 5" />
        <path d="M48 14 C60 32, 66 44, 58 60 C54 68, 42 68, 38 60 C30 44, 36 32, 48 14 Z" fill="#22d3ee" stroke="#ecfeff" strokeWidth="2" />
        <path d="M48 26 C55 38, 56 48, 48 56 C40 48, 41 38, 48 26 Z" fill="#fde047" />
        <path d="M28 66 L68 66 L62 80 L34 80 Z" fill="#0e7490" stroke="#a5f3fc" strokeWidth="2" />
      </svg>
    );
  }
  if (kind === 'forge-anvil') {
    return (
      <svg className={`arena-svg arena-relic-svg ${className}`} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <circle cx="48" cy="48" r="38" fill="rgba(249,115,22,0.18)" stroke="#fdba74" strokeWidth="1.8" strokeDasharray="7 5" />
        <path d="M18 42 H78 L68 58 H32 Z" fill="#475569" stroke="#fb923c" strokeWidth="2" />
        <rect x="34" y="58" width="28" height="12" fill="#334155" stroke="#fdba74" strokeWidth="1.6" />
        <path d="M26 70 H70 L74 80 H22 Z" fill="#1e293b" stroke="#fbbf24" strokeWidth="2" />
        <polygon points="48,14 57,28 48,40 39,28" fill="#fb923c" stroke="#fef08a" strokeWidth="2" />
      </svg>
    );
  }
  if (kind === 'city-bell') {
    return (
      <svg className={`arena-svg arena-relic-svg ${className}`} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <circle cx="48" cy="48" r="38" fill="rgba(129,140,248,0.18)" stroke="#a5b4fc" strokeWidth="1.8" strokeDasharray="6 5" />
        <path d="M34 38 C34 20, 62 20, 62 38 L70 66 H26 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="2.2" />
        <rect x="22" y="64" width="52" height="7" rx="3.5" fill="#d97706" stroke="#fef08a" strokeWidth="1.4" />
        <circle cx="48" cy="76" r="5.5" fill="#fde047" stroke="#92400e" strokeWidth="1.6" />
      </svg>
    );
  }
  if (kind === 'eclipse-sundial') {
    return (
      <svg className={`arena-svg arena-relic-svg ${className}`} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
        <circle cx="48" cy="48" r="36" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="2.6" />
        <circle cx="48" cy="48" r="24" stroke="#c084fc" strokeWidth="2" strokeDasharray="5 4" />
        <circle cx="48" cy="48" r="12" fill="#090717" stroke="#f43f5e" strokeWidth="2" />
        <path d="M48 12 V26 M48 70 V84 M12 48 H26 M70 48 H84" stroke="#fde047" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    );
  }
  // Default: Desert Sun-Prism
  return (
    <svg className={`arena-svg arena-relic-svg ${className}`} width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <circle cx="48" cy="48" r="38" fill="rgba(245,158,11,0.18)" stroke="#fcd34d" strokeWidth="1.8" strokeDasharray="8 5" />
      <polygon points="48,12 72,48 48,84 24,48" fill="#fbbf24" stroke="#fffbeb" strokeWidth="2.2" />
      <polygon points="48,22 62,48 48,74 34,48" fill="#0ea5e9" stroke="#e0f2fe" strokeWidth="1.5" />
      <circle cx="48" cy="48" r="5" fill="#ffffff" />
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

export const KingHeroSvg = memo(_KingHeroSvg);
export const PlayableHeroSvg = memo(_PlayableHeroSvg);
export const QueenSvg = memo(_QueenSvg);
export const CompanionSvg = memo(_CompanionSvg);
export const BossMonsterSvg = memo(_BossMonsterSvg);
export const RealmRelicSvg = memo(_RealmRelicSvg);
export const ArenaIconSvg = memo(_ArenaIconSvg);
