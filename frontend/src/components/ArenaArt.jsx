import React from 'react';

export function KingHeroSvg({ className = '', size = 76 }) {
  return (
    <svg className={`arena-svg arena-king-svg ${className}`} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="kingCape" x1="15" y1="45" x2="55" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d84f36" />
          <stop offset="100%" stopColor="#821e19" />
        </linearGradient>
        <linearGradient id="kingArmor" x1="35" y1="52" x2="85" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#35684c" />
          <stop offset="100%" stopColor="#1b3a29" />
        </linearGradient>
        <linearGradient id="kingGold" x1="30" y1="15" x2="85" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffe58f" />
          <stop offset="50%" stopColor="#ebb13e" />
          <stop offset="100%" stopColor="#b07319" />
        </linearGradient>
        <linearGradient id="kingBlade" x1="88" y1="16" x2="108" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#cbe8f6" />
          <stop offset="100%" stopColor="#72a7c4" />
        </linearGradient>
      </defs>
      {/* Flowing royal cape */}
      <path className="svg-cape" d="M36 56 C16 70, 14 96, 22 108 L52 104 L48 56 Z" fill="url(#kingCape)" />
      {/* Torso & armor */}
      <path d="M38 56 C38 48, 82 48, 82 56 L86 98 C86 105, 34 105, 34 98 Z" fill="url(#kingArmor)" stroke="#f0c76e" strokeWidth="2" />
      <path d="M46 62 L60 74 L74 62" stroke="url(#kingGold)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <circle cx="60" cy="76" r="5" fill="url(#kingGold)" />
      {/* Belt */}
      <rect x="37" y="84" width="46" height="6" rx="3" fill="url(#kingGold)" />
      {/* Head & beard */}
      <circle cx="60" cy="40" r="17" fill="#f2bc8d" stroke="#8f5b38" strokeWidth="1.5" />
      <path d="M45 43 C47 55, 73 55, 75 43 C70 49, 50 49, 45 43 Z" fill="#3a251d" />
      {/* Eyes */}
      <circle cx="53.5" cy="37" r="2.2" fill="#231814" />
      <circle cx="66.5" cy="37" r="2.2" fill="#231814" />
      <circle cx="54.2" cy="36.2" r="0.8" fill="#fff" />
      <circle cx="67.2" cy="36.2" r="0.8" fill="#fff" />
      {/* Royal Crown */}
      <path d="M42 29 L45 14 L54 22 L60 10 L66 22 L75 14 L78 29 Z" fill="url(#kingGold)" stroke="#8a5a12" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="60" cy="21" r="2.6" fill="#df4b38" />
      {/* Sword in right hand */}
      <g className="svg-weapon">
        <path d="M94 18 L101 12 L99 68 L91 68 Z" fill="url(#kingBlade)" stroke="#55829c" strokeWidth="1.2" />
        <rect x="85" y="66" width="20" height="5" rx="2.5" fill="url(#kingGold)" />
        <rect x="92.5" y="71" width="5" height="12" rx="2" fill="#5e3922" />
      </g>
    </svg>
  );
}

export function QueenSvg({ className = '', size = 76 }) {
  return (
    <svg className={`arena-svg arena-queen-svg ${className}`} width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="queenDress" x1="35" y1="52" x2="85" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d64a74" />
          <stop offset="55%" stopColor="#9d2852" />
          <stop offset="100%" stopColor="#5e1736" />
        </linearGradient>
        <linearGradient id="queenGold" x1="35" y1="12" x2="85" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff0a6" />
          <stop offset="100%" stopColor="#d49328" />
        </linearGradient>
      </defs>
      {/* Flowing royal dupatta */}
      <path className="svg-cape" d="M36 52 C18 64, 18 95, 28 106 L44 98 L44 54 Z" fill="#f7b955" opacity="0.88" />
      {/* Gown / Saree */}
      <path d="M41 55 C41 48, 79 48, 79 55 L90 106 C70 111, 50 111, 30 106 Z" fill="url(#queenDress)" stroke="url(#queenGold)" strokeWidth="2" />
      <path d="M44 57 L74 98" stroke="url(#queenGold)" strokeWidth="3" opacity="0.85" />
      {/* Hair */}
      <ellipse cx="60" cy="39" rx="20" ry="20" fill="#2c1d1a" />
      {/* Face */}
      <circle cx="60" cy="40" r="15.5" fill="#f5c59c" />
      <circle cx="54" cy="39" r="2" fill="#231814" />
      <circle cx="66" cy="39" r="2" fill="#231814" />
      <circle cx="60" cy="34" r="1.4" fill="#d63b4e" />
      <path d="M55 46 Q60 50 65 46" stroke="#b6534b" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      {/* Royal Tiara */}
      <path d="M44 28 L49 16 L55 23 L60 11 L65 23 L71 16 L76 28 Z" fill="url(#queenGold)" stroke="#8e5e14" strokeWidth="1.2" />
      <circle cx="60" cy="21" r="2.3" fill="#2cc295" />
      {/* Earrings */}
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
            <stop offset="0%" stopColor="#ffd770" />
            <stop offset="100%" stopColor="#c4661d" />
          </linearGradient>
        </defs>
        <path className="svg-wing-l" d="M45 50 C20 18, 6 26, 8 44 C18 48, 30 55, 45 58 Z" fill="url(#garudaWing)" stroke="#7c3a11" strokeWidth="1.5" />
        <path className="svg-wing-r" d="M55 50 C80 18, 94 26, 92 44 C82 48, 70 55, 55 58 Z" fill="url(#garudaWing)" stroke="#7c3a11" strokeWidth="1.5" />
        <ellipse cx="50" cy="57" rx="14" ry="20" fill="#a8481d" stroke="#ffd873" strokeWidth="1.8" />
        <circle cx="50" cy="36" r="12" fill="#fff6d6" stroke="#b67224" strokeWidth="1.5" />
        <path d="M47 38 L55 41 L47 45 Z" fill="#f29b22" />
        <circle cx="46" cy="34" r="2" fill="#1d1814" />
        <circle cx="54" cy="34" r="2" fill="#1d1814" />
      </svg>
    );
  }
  if (id === 'dolphin') {
    return (
      <svg className={`arena-svg ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="nilaBody" x1="15" y1="25" x2="85" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7ff0ff" />
            <stop offset="100%" stopColor="#1b7496" />
          </linearGradient>
        </defs>
        <path d="M18 66 C18 35, 55 20, 78 40 C87 48, 92 50, 92 55 C82 57, 75 56, 70 59 C62 68, 42 74, 24 72 L12 83 L17 70 Z" fill="url(#nilaBody)" stroke="#d2fbff" strokeWidth="1.6" />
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
          <linearGradient id="suryaFire" x1="15" y1="15" x2="85" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fff088" />
            <stop offset="50%" stopColor="#f78b2d" />
            <stop offset="100%" stopColor="#c42b2b" />
          </linearGradient>
        </defs>
        <path className="svg-wing-l" d="M48 56 C20 28, 10 38, 15 58 C26 60, 38 62, 48 64 Z" fill="url(#suryaFire)" />
        <path className="svg-wing-r" d="M52 56 C80 28, 90 38, 85 58 C74 60, 62 62, 52 64 Z" fill="url(#suryaFire)" />
        <path d="M50 22 L44 10 L50 15 L56 10 Z" fill="#ffe169" />
        <ellipse cx="50" cy="54" rx="13" ry="18" fill="url(#suryaFire)" stroke="#ffe89c" strokeWidth="1.5" />
        <circle cx="50" cy="36" r="10.5" fill="#ffbe44" />
        <circle cx="46" cy="35" r="2" fill="#2c120d" />
        <circle cx="54" cy="35" r="2" fill="#2c120d" />
        <path d="M48 39 L50 44 L52 39 Z" fill="#fff099" />
      </svg>
    );
  }
  // Default: Vanya Spirit Wolf
  return (
    <svg className={`arena-svg ${className}`} width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="vanyaFur" x1="20" y1="20" x2="80" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d9f7e1" />
          <stop offset="100%" stopColor="#43875f" />
        </linearGradient>
      </defs>
      <path d="M26 38 L22 14 L42 29 Z" fill="#4f946b" stroke="#c8f2d4" strokeWidth="1.5" />
      <path d="M74 38 L78 14 L58 29 Z" fill="#4f946b" stroke="#c8f2d4" strokeWidth="1.5" />
      <circle cx="50" cy="52" r="24" fill="url(#vanyaFur)" stroke="#2c6344" strokeWidth="2" />
      <path d="M35 55 L50 72 L65 55 L50 62 Z" fill="#ffffffcc" />
      <ellipse cx="40" cy="47" rx="3.4" ry="4" fill="#173826" />
      <ellipse cx="60" cy="47" rx="3.4" ry="4" fill="#173826" />
      <circle cx="40.5" cy="45.8" r="1.3" fill="#9effc4" />
      <circle cx="60.5" cy="45.8" r="1.3" fill="#9effc4" />
      <path d="M46 58 L54 58 L50 63 Z" fill="#1c3b29" />
    </svg>
  );
}

export function BossMonsterSvg({ biome = 'forest', className = '', size = 86 }) {
  if (biome === 'cave') {
    // Shilak Raksh — Shadow Cave Bat-Demon
    return (
      <svg className={`arena-svg arena-boss-svg ${className}`} width={size} height={size} viewBox="0 0 130 120" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="batWing" x1="10" y1="20" x2="120" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6c598c" />
            <stop offset="100%" stopColor="#231c33" />
          </linearGradient>
        </defs>
        <path className="svg-wing-l" d="M52 54 C24 14, 6 26, 6 58 C18 52, 24 62, 33 56 C40 64, 46 60, 52 66 Z" fill="url(#batWing)" stroke="#9b8bc2" strokeWidth="1.5" />
        <path className="svg-wing-r" d="M78 54 C106 14, 124 26, 124 58 C112 52, 106 62, 97 56 C90 64, 84 60, 78 66 Z" fill="url(#batWing)" stroke="#9b8bc2" strokeWidth="1.5" />
        <path d="M48 34 L40 12 L58 26 Z" fill="#3a2f52" stroke="#9b8bc2" strokeWidth="1.4" />
        <path d="M82 34 L90 12 L72 26 Z" fill="#3a2f52" stroke="#9b8bc2" strokeWidth="1.4" />
        <ellipse cx="65" cy="56" rx="22" ry="26" fill="#2e2640" stroke="#8575ad" strokeWidth="2" />
        <ellipse cx="56" cy="50" rx="4.5" ry="3.2" fill="#e964ff" />
        <ellipse cx="74" cy="50" rx="4.5" ry="3.2" fill="#e964ff" />
        <circle cx="56" cy="50" r="1.4" fill="#fff" />
        <circle cx="74" cy="50" r="1.4" fill="#fff" />
        <path d="M54 64 L58 72 L62 65 L68 65 L72 72 L76 64" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (biome === 'falls') {
    // Megh-Kapi — Armored Waterfall Elephant Titan
    return (
      <svg className={`arena-svg arena-boss-svg ${className}`} width={size} height={size} viewBox="0 0 130 120" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="eleSkin" x1="25" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6ec3cc" />
            <stop offset="100%" stopColor="#265f75" />
          </linearGradient>
        </defs>
        <ellipse cx="26" cy="55" rx="18" ry="25" fill="#378196" stroke="#a6edf2" strokeWidth="2" />
        <ellipse cx="104" cy="55" rx="18" ry="25" fill="#378196" stroke="#a6edf2" strokeWidth="2" />
        <circle cx="65" cy="52" r="28" fill="url(#eleSkin)" stroke="#c7f8ff" strokeWidth="2" />
        {/* Golden crown plate */}
        <path d="M44 34 L65 22 L86 34 L79 44 L51 44 Z" fill="#f0bf52" stroke="#8a5e18" strokeWidth="1.5" />
        {/* Tusks */}
        <path d="M44 62 C30 72, 26 86, 36 93 C41 85, 45 76, 51 67 Z" fill="#fffbe8" stroke="#c9b47b" strokeWidth="1.5" />
        <path d="M86 62 C100 72, 104 86, 94 93 C89 85, 85 76, 79 67 Z" fill="#fffbe8" stroke="#c9b47b" strokeWidth="1.5" />
        {/* Trunk */}
        <path d="M58 60 C58 84, 66 98, 79 92 C83 89, 82 81, 75 82 C70 83, 69 72, 72 60 Z" fill="#39859c" stroke="#b6f3fa" strokeWidth="1.6" />
        <circle cx="52" cy="50" r="3.4" fill="#fff176" />
        <circle cx="78" cy="50" r="3.4" fill="#fff176" />
        <circle cx="52" cy="50" r="1.5" fill="#182b33" />
        <circle cx="78" cy="50" r="1.5" fill="#182b33" />
      </svg>
    );
  }
  if (biome === 'ocean') {
    // Makara — Sapphire Sea Leviathan
    return (
      <svg className={`arena-svg arena-boss-svg ${className}`} width={size} height={size} viewBox="0 0 130 120" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="makaraScale" x1="20" y1="20" x2="110" y2="100" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#46d4b5" />
            <stop offset="100%" stopColor="#165a6e" />
          </linearGradient>
        </defs>
        <path d="M36 30 L45 14 L54 27 L65 10 L76 27 L85 14 L94 30 Z" fill="#2aa3a0" stroke="#9ffae8" strokeWidth="1.4" />
        <ellipse cx="65" cy="60" rx="34" ry="27" fill="url(#makaraScale)" stroke="#98f5ea" strokeWidth="2" />
        <path d="M34 65 Q65 88 96 65" fill="#103d4d" stroke="#7de8db" strokeWidth="2" />
        <path d="M42 68 L46 76 L52 70 L58 78 L65 71 L72 78 L78 70 L84 76 L88 68" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" />
        <ellipse cx="49" cy="47" rx="5" ry="3.5" fill="#ffe66d" />
        <ellipse cx="81" cy="47" rx="5" ry="3.5" fill="#ffe66d" />
        <rect x="48" y="44" width="2" height="6" fill="#0d2630" />
        <rect x="80" y="44" width="2" height="6" fill="#0d2630" />
      </svg>
    );
  }
  if (biome === 'cave-water') {
    // Jal-Sarp — Rune-Carved Sunken Shell Guardian
    return (
      <svg className={`arena-svg arena-boss-svg ${className}`} width={size} height={size} viewBox="0 0 130 120" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="shellGrad" x1="25" y1="20" x2="105" y2="95" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6be3d4" />
            <stop offset="100%" stopColor="#1c5c75" />
          </linearGradient>
        </defs>
        <path d="M22 65 C22 30, 108 30, 108 65 Z" fill="url(#shellGrad)" stroke="#c7fff8" strokeWidth="2.2" />
        <path d="M44 45 L65 36 L86 45 L80 62 L50 62 Z" stroke="#fff099" strokeWidth="2" fill="#21728a" />
        <circle cx="65" cy="76" r="19" fill="#329aa3" stroke="#b6f7f2" strokeWidth="2" />
        <circle cx="57" cy="73" r="3.2" fill="#fff078" />
        <circle cx="73" cy="73" r="3.2" fill="#fff078" />
        <circle cx="57" cy="73" r="1.4" fill="#102c36" />
        <circle cx="73" cy="73" r="1.4" fill="#102c36" />
        <path d="M56 84 Q65 89 74 84" stroke="#d5fffb" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (biome === 'island') {
    // Agninaag — Solar Fire-Peacock Crest-Beast
    return (
      <svg className={`arena-svg arena-boss-svg ${className}`} width={size} height={size} viewBox="0 0 130 120" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="sunPlume" cx="50%" cy="55%" r="55%">
            <stop offset="0%" stopColor="#fff28a" />
            <stop offset="60%" stopColor="#f29132" />
            <stop offset="100%" stopColor="#a83328" />
          </radialGradient>
        </defs>
        <path d="M16 74 C14 26, 116 26, 114 74 C96 66, 34 66, 16 74 Z" fill="url(#sunPlume)" stroke="#ffe58c" strokeWidth="2" />
        <circle cx="34" cy="48" r="5" fill="#2ad4c9" stroke="#fff3a8" strokeWidth="1.5" />
        <circle cx="65" cy="34" r="5.5" fill="#2ad4c9" stroke="#fff3a8" strokeWidth="1.5" />
        <circle cx="96" cy="48" r="5" fill="#2ad4c9" stroke="#fff3a8" strokeWidth="1.5" />
        <ellipse cx="65" cy="74" rx="18" ry="23" fill="#266d7a" stroke="#ffdf7d" strokeWidth="2" />
        <circle cx="65" cy="54" r="13" fill="#2e8b96" stroke="#ffdf7d" strokeWidth="1.8" />
        <path d="M62 57 L65 65 L68 57 Z" fill="#ffd059" />
        <circle cx="60" cy="52" r="2.2" fill="#fff6b8" />
        <circle cx="70" cy="52" r="2.2" fill="#fff6b8" />
      </svg>
    );
  }
  if (biome === 'citadel') {
    // Mahashesh — Seven-Crowned Sky Dragon Final Boss
    return (
      <svg className={`arena-svg arena-boss-svg ${className}`} width={size} height={size} viewBox="0 0 136 124" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="dragonBody" x1="25" y1="15" x2="110" y2="105" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f05a36" />
            <stop offset="55%" stopColor="#9c2329" />
            <stop offset="100%" stopColor="#4f1224" />
          </linearGradient>
          <linearGradient id="dragonWing" x1="10" y1="20" x2="125" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ff9f43" />
            <stop offset="100%" stopColor="#7a1b24" />
          </linearGradient>
        </defs>
        <path className="svg-wing-l" d="M52 54 C18 12, 5 24, 8 62 C22 54, 34 62, 50 66 Z" fill="url(#dragonWing)" stroke="#ffd275" strokeWidth="1.5" />
        <path className="svg-wing-r" d="M84 54 C118 12, 131 24, 128 62 C114 54, 102 62, 86 66 Z" fill="url(#dragonWing)" stroke="#ffd275" strokeWidth="1.5" />
        {/* Horns & Crown */}
        <path d="M46 33 L32 10 L56 26 Z" fill="#ffd166" stroke="#854512" strokeWidth="1.4" />
        <path d="M90 33 L104 10 L80 26 Z" fill="#ffd166" stroke="#854512" strokeWidth="1.4" />
        <path d="M54 27 L61 11 L68 23 L75 11 L82 27 Z" fill="#ffe17d" />
        {/* Dragon Head & Jaws */}
        <ellipse cx="68" cy="58" rx="25" ry="27" fill="url(#dragonBody)" stroke="#ffc966" strokeWidth="2" />
        <ellipse cx="68" cy="70" rx="16" ry="11" fill="#ffc46b" opacity="0.22" />
        {/* Glowing Fire Eyes */}
        <path d="M51 47 L62 51 L53 54 Z" fill="#fff266" />
        <path d="M85 47 L74 51 L83 54 Z" fill="#fff266" />
        {/* Fangs & Fire glow */}
        <path d="M54 71 L58 80 L63 72 L73 72 L78 80 L82 71" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <circle cx="68" cy="84" r="5" fill="#ff9f43" opacity="0.7" />
      </svg>
    );
  }
  // Default 'forest': Banraksh — Bengal Forest Tiger Guardian
  return (
    <svg className={`arena-svg arena-boss-svg ${className}`} width={size} height={size} viewBox="0 0 130 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="tigerFur" x1="25" y1="20" x2="105" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffb347" />
          <stop offset="100%" stopColor="#c95b1e" />
        </linearGradient>
      </defs>
      <circle cx="36" cy="30" r="11" fill="#e07428" stroke="#45210d" strokeWidth="2" />
      <circle cx="94" cy="30" r="11" fill="#e07428" stroke="#45210d" strokeWidth="2" />
      <circle cx="65" cy="58" r="32" fill="url(#tigerFur)" stroke="#4f250c" strokeWidth="2.2" />
      {/* Stripes */}
      <path d="M65 26 L61 39 L65 37 L69 39 Z" fill="#2d1709" />
      <path d="M36 52 L48 56 L38 61 Z" fill="#2d1709" />
      <path d="M94 52 L82 56 L92 61 Z" fill="#2d1709" />
      {/* Snout */}
      <ellipse cx="65" cy="70" rx="16" ry="12" fill="#fff2de" />
      <path d="M59 64 L71 64 L65 71 Z" fill="#b84237" />
      {/* Fierce Eyes */}
      <ellipse cx="52" cy="51" rx="4.5" ry="3.5" fill="#ffe66d" />
      <ellipse cx="78" cy="51" rx="4.5" ry="3.5" fill="#ffe66d" />
      <circle cx="52" cy="51" r="1.8" fill="#1a110a" />
      <circle cx="78" cy="51" r="1.8" fill="#1a110a" />
      {/* Fangs */}
      <path d="M57 74 L60 82 L63 75 M67 75 L70 82 L73 74" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}
