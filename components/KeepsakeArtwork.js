"use client";

/**
 * 100% original SVG stationery, seals, ribbons, clothespins, tags, tickets,
 * bouquet, and memory scene illustrations using heritage palette CSS vars.
 */

export function getRecipientInitial(config) {
  const fromName = (config?.recipientName || "").trim().charAt(0);
  if (fromName) return fromName.toUpperCase();
  const fromConfig = (config?.waxInitials || "").trim().charAt(0);
  return (fromConfig || "S").toUpperCase();
}

export function WaxSealSVG({ initial = "N", className = "w-20 h-20" }) {
  const letter = (initial || "N").slice(0, 2).toUpperCase();
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" fill="none">
      <defs>
        <radialGradient id="heritageWax" cx="38%" cy="32%" r="68%">
          <stop offset="0%" stopColor="#C94E5A" />
          <stop offset="55%" stopColor="var(--rose)" />
          <stop offset="100%" stopColor="#5B1120" />
        </radialGradient>
        <filter id="heritageWaxShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#2C0B10" floodOpacity="0.34" />
        </filter>
      </defs>
      <path
        d="M60 7 C71 6, 80 12, 89 15 C98 18, 106 27, 108 37 C110 47, 115 55, 112 66 C109 77, 108 88, 99 95 C90 102, 82 110, 71 111 C60 112, 50 114, 40 109 C30 104, 19 101, 14 91 C9 81, 6 70, 9 59 C12 48, 8 37, 15 28 C22 19, 31 12, 42 10 C50 8, 54 7, 60 7 Z"
        fill="url(#heritageWax)"
        filter="url(#heritageWaxShadow)"
      />
      <circle cx="60" cy="60" r="39" stroke="rgba(255,240,235,0.28)" strokeWidth="2.2" />
      <circle cx="60" cy="60" r="34" stroke="rgba(55,10,14,0.38)" strokeWidth="1.5" />
      <circle cx="60" cy="60" r="31" stroke="rgba(255,220,210,0.2)" strokeWidth="1" strokeDasharray="3 4" />
      <text
        x="60"
        y="69"
        textAnchor="middle"
        fill="#FCEEE9"
        fontSize="30"
        fontFamily="var(--font-script), Georgia, serif"
      >
        {letter}
      </text>
    </svg>
  );
}

export function PostageStampSVG({ label = "2 NOV 2026", className = "w-20 h-24" }) {
  return (
    <svg viewBox="0 0 110 130" className={className} aria-hidden="true" fill="none">
      <rect
        x="4"
        y="4"
        width="102"
        height="122"
        rx="3"
        fill="#FFFDF8"
        stroke="var(--border-paper)"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <rect
        x="11"
        y="11"
        width="88"
        height="108"
        fill="var(--paper-2)"
        stroke="var(--gold)"
        strokeWidth="1.2"
      />
      <circle cx="55" cy="54" r="24" fill="var(--gold)" fillOpacity="0.16" />
      <path
        d="M55 28 L59 46 L76 42 L62 54 L74 68 L57 60 L55 78 L51 60 L34 68 L46 54 L32 42 L49 46 Z"
        fill="var(--rose)"
        fillOpacity="0.85"
      />
      <circle cx="55" cy="54" r="5" fill="#FFFDF8" />
      <circle cx="88" cy="28" r="18" stroke="var(--muted)" strokeOpacity="0.4" strokeWidth="1.1" />
      <path d="M68 25 Q88 21 106 27 M68 32 Q88 28 106 34" stroke="var(--muted)" strokeOpacity="0.4" strokeWidth="1" />
      <text
        x="55"
        y="102"
        textAnchor="middle"
        fill="var(--ink-2)"
        fontSize="7.4"
        fontWeight="600"
        letterSpacing="1"
      >
        {label.slice(0, 16)}
      </text>
    </svg>
  );
}

export function RibbonBowSVG({ className = "w-24 h-16" }) {
  return (
    <svg viewBox="0 0 140 96" className={className} aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="heritageRibbon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#C84E5A" />
          <stop offset="55%" stopColor="var(--rose)" />
          <stop offset="100%" stopColor="#5D101E" />
        </linearGradient>
      </defs>
      <path d="M64 48 L34 86 L46 84 L52 92 L69 52 Z" fill="url(#heritageRibbon)" opacity="0.92" />
      <path d="M76 48 L106 86 L94 84 L88 92 L71 52 Z" fill="url(#heritageRibbon)" opacity="0.92" />
      <path
        d="M66 44 C42 18, 12 22, 16 44 C19 61, 46 58, 66 48 Z"
        fill="url(#heritageRibbon)"
        stroke="rgba(255,235,230,0.35)"
        strokeWidth="1.2"
      />
      <path
        d="M74 44 C98 18, 128 22, 124 44 C121 61, 94 58, 74 48 Z"
        fill="url(#heritageRibbon)"
        stroke="rgba(255,235,230,0.35)"
        strokeWidth="1.2"
      />
      <rect x="61" y="36" width="18" height="18" rx="6" fill="var(--rose)" stroke="rgba(255,240,235,0.45)" strokeWidth="1.4" />
    </svg>
  );
}

export function PaperclipSVG({ className = "w-7 h-12" }) {
  return (
    <svg viewBox="0 0 36 68" className={className} aria-hidden="true" fill="none">
      <path
        d="M12 18 V48 C12 56 24 56 24 48 V14 C24 6 9 6 9 14 V44 C9 50 19 50 19 44 V20"
        stroke="var(--gold)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ClothespinSVG({ className = "w-5 h-10" }) {
  return (
    <svg viewBox="0 0 28 56" className={className} aria-hidden="true" fill="none">
      <rect x="6" y="4" width="16" height="48" rx="3" fill="#D2A779" stroke="#9F7449" strokeWidth="1.5" />
      <line x1="14" y1="6" x2="14" y2="50" stroke="#8C6239" strokeWidth="1.2" />
      <rect x="5" y="25" width="18" height="5" rx="1.5" fill="#B8B0A4" stroke="#7A736A" strokeWidth="1" />
    </svg>
  );
}

export function WashiTapeSVG({ variant = "gold", className = "w-20 h-6" }) {
  const fill = variant === "rose" ? "var(--rose)" : variant === "sage" ? "var(--sage)" : "var(--gold)";
  return (
    <svg viewBox="0 0 120 32" className={className} aria-hidden="true" fill="none">
      <path
        d="M4 2 L116 4 L112 12 L117 20 L114 29 L3 27 L7 18 L2 10 Z"
        fill={fill}
        fillOpacity="0.38"
      />
      <path
        d="M14 8 L26 24 M36 8 L48 24 M58 8 L70 24 M80 8 L92 24 M102 8 L110 18"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function FountainNibSVG({ className = "w-7 h-7" }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
      <path
        d="M24 6 L34 24 L29 38 L19 38 L14 24 Z"
        fill="var(--gold)"
        fillOpacity="0.24"
        stroke="var(--gold)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <line x1="24" y1="6" x2="24" y2="25" stroke="var(--ink)" strokeWidth="1.5" />
      <circle cx="24" cy="26" r="2.3" fill="var(--rose)" />
      <rect x="17" y="38" width="14" height="4" rx="1.5" fill="var(--ink-2)" fillOpacity="0.7" />
    </svg>
  );
}

export function BouquetSVG({ className = "w-28 h-28" }) {
  return (
    <svg viewBox="0 0 140 140" className={className} aria-hidden="true" fill="none">
      <path d="M46 72 L94 72 L76 128 L64 128 Z" fill="var(--paper-2)" stroke="var(--border-paper)" strokeWidth="1.8" />
      <path d="M52 72 L70 96 L88 72" fill="#E3D2B6" opacity="0.8" />
      <path d="M70 72 L52 38 M70 72 L70 28 M70 72 L90 42" stroke="var(--sage)" strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="42" cy="56" rx="12" ry="6" transform="rotate(-35 42 56)" fill="var(--sage)" fillOpacity="0.65" />
      <ellipse cx="98" cy="56" rx="12" ry="6" transform="rotate(35 98 56)" fill="var(--sage)" fillOpacity="0.65" />
      <circle cx="50" cy="40" r="13" fill="var(--rose)" fillOpacity="0.88" />
      <circle cx="50" cy="40" r="5" fill="#FCE9C5" />
      <circle cx="71" cy="30" r="15" fill="var(--gold)" fillOpacity="0.9" />
      <circle cx="71" cy="30" r="6" fill="#FFFDF8" />
      <circle cx="91" cy="43" r="12" fill="var(--rose)" fillOpacity="0.78" />
      <circle cx="91" cy="43" r="4.5" fill="#FCE9C5" />
      <rect x="61" y="92" width="18" height="6" rx="3" fill="var(--rose)" />
      <path d="M68 97 L58 112 M72 97 L82 112" stroke="var(--rose)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function PolaroidIllustrationSVG({ type = "sunset" }) {
  if (type === "coffee") {
    return (
      <svg viewBox="0 0 280 220" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="cafeBg2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F2E2CE" />
            <stop offset="100%" stopColor="#DFC2A3" />
          </linearGradient>
        </defs>
        <rect width="280" height="220" fill="url(#cafeBg2)" />
        <rect x="24" y="18" width="232" height="122" rx="8" fill="#FFF8EE" fillOpacity="0.65" stroke="#B69878" strokeWidth="2" />
        <line x1="140" y1="18" x2="140" y2="140" stroke="#B69878" strokeWidth="2" />
        <path d="M55 36 L48 64 M86 30 L78 68 M185 38 L178 68 M218 44 L212 76" stroke="#9BB5BC" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
        <ellipse cx="140" cy="184" rx="95" ry="18" fill="#C9A882" fillOpacity="0.45" />
        <rect x="86" y="138" width="44" height="38" rx="8" fill="#8E1F33" />
        <path d="M130 146 C140 146, 140 166, 130 166" fill="none" stroke="#8E1F33" strokeWidth="4" />
        <rect x="152" y="142" width="42" height="34" rx="8" fill="#5C7159" />
        <path d="M194 149 C203 149, 203 166, 194 166" fill="none" stroke="#5C7159" strokeWidth="4" />
        <path d="M104 130 Q98 118 108 108 M116 130 Q122 116 113 105" stroke="#FFFDF8" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <path d="M170 134 Q164 122 174 112" stroke="#FFFDF8" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (type === "stars") {
    return (
      <svg viewBox="0 0 280 220" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="nightSky2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1A223D" />
            <stop offset="100%" stopColor="#323F66" />
          </linearGradient>
        </defs>
        <rect width="280" height="220" fill="url(#nightSky2)" />
        <circle cx="212" cy="54" r="22" fill="#F6DFA9" />
        <circle cx="222" cy="48" r="19" fill="#1F2848" />
        <circle cx="48" cy="42" r="2" fill="#FFF3D6" />
        <circle cx="88" cy="68" r="1.6" fill="#FFF3D6" />
        <circle cx="128" cy="34" r="2.2" fill="#E3B86B" />
        <circle cx="164" cy="78" r="1.5" fill="#FFF3D6" />
        <circle cx="62" cy="96" r="1.4" fill="#FFF3D6" />
        <circle cx="242" cy="94" r="1.8" fill="#E3B86B" />
        <path d="M0 164 L48 164 L48 142 L94 142 L94 170 L165 170 L165 135 L220 135 L220 162 L280 162 L280 220 L0 220 Z" fill="#12162A" />
        <path d="M18 134 Q140 158 262 128" fill="none" stroke="#E3B86B" strokeWidth="1.4" strokeOpacity="0.65" />
        <circle cx="52" cy="142" r="3.5" fill="#FFD98E" />
        <circle cx="104" cy="147" r="3.5" fill="#FFD98E" />
        <circle cx="158" cy="147" r="3.5" fill="#FFD98E" />
        <circle cx="214" cy="139" r="3.5" fill="#FFD98E" />
      </svg>
    );
  }

  if (type === "garden") {
    return (
      <svg viewBox="0 0 280 220" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="gardenBg2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EFF5E7" />
            <stop offset="100%" stopColor="#DCE8CE" />
          </linearGradient>
        </defs>
        <rect width="280" height="220" fill="url(#gardenBg2)" />
        <circle cx="220" cy="48" r="26" fill="#F8D27C" fillOpacity="0.65" />
        <path d="M108 148 L172 148 L162 196 L118 196 Z" fill="#C26444" />
        <rect x="102" y="138" width="76" height="14" rx="4" fill="#D57554" />
        <path d="M140 138 L140 80 M140 138 L112 94 M140 138 L168 92" stroke="#4D6E4E" strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="120" cy="116" rx="14" ry="7" transform="rotate(-28 120 116)" fill="#6C8F6A" />
        <ellipse cx="160" cy="116" rx="14" ry="7" transform="rotate(28 160 116)" fill="#6C8F6A" />
        <circle cx="140" cy="74" r="18" fill="#E89A2D" />
        <circle cx="140" cy="74" r="11" fill="#F7BE49" />
        <circle cx="108" cy="90" r="14" fill="#E5892A" />
        <circle cx="108" cy="90" r="8" fill="#F6B948" />
        <circle cx="172" cy="88" r="15" fill="#E5892A" />
        <circle cx="172" cy="88" r="9" fill="#F6B948" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 280 220" className="w-full h-full" aria-hidden="true">
      <defs>
        <linearGradient id="sunsetSky2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F9DEC2" />
          <stop offset="55%" stopColor="#F2A77D" />
          <stop offset="100%" stopColor="#D76E67" />
        </linearGradient>
      </defs>
      <rect width="280" height="148" fill="url(#sunsetSky2)" />
      <circle cx="140" cy="112" r="34" fill="#FFE8A3" />
      <path d="M0 140 Q65 112 135 138 T280 132 L280 148 L0 148 Z" fill="#6F4C5B" fillOpacity="0.72" />
      <rect y="148" width="280" height="72" fill="#4E4259" />
      <ellipse cx="140" cy="164" rx="44" ry="5" fill="#F9C98A" fillOpacity="0.6" />
      <ellipse cx="140" cy="178" rx="28" ry="3.5" fill="#F9C98A" fillOpacity="0.45" />
      <ellipse cx="140" cy="191" rx="16" ry="2.5" fill="#F9C98A" fillOpacity="0.35" />
    </svg>
  );
}

export function CornerFiligreeSVG({ className = "w-14 h-14" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" fill="none">
      <path
        d="M6 54 V16 C6 10 10 6 16 6 H54"
        stroke="var(--gold)"
        strokeWidth="1.4"
        strokeOpacity="0.65"
      />
      <path
        d="M12 46 V18 C12 14 14 12 18 12 H46"
        stroke="var(--gold)"
        strokeWidth="0.9"
        strokeOpacity="0.45"
      />
      <circle cx="15" cy="15" r="2.2" fill="var(--rose)" fillOpacity="0.65" />
      <path d="M22 6 Q26 14 18 22" stroke="var(--gold)" strokeWidth="1" strokeOpacity="0.55" />
    </svg>
  );
}

export function DrapeRibbonSVG({ className = "w-full h-6" }) {
  return (
    <svg viewBox="0 0 400 28" preserveAspectRatio="none" className={className} aria-hidden="true" fill="none">
      <path
        d="M0 6 Q200 24 400 6"
        stroke="var(--rose)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
      <path
        d="M0 6 Q200 24 400 6"
        stroke="rgba(255,235,230,0.35)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function WaxSealHalfSVG({ side = "left", className = "w-10 h-20" }) {
  return (
    <svg viewBox="0 0 60 120" className={className} aria-hidden="true" fill="none">
      <defs>
        <radialGradient id="halfWaxGrad" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#C94E5A" />
          <stop offset="65%" stopColor="var(--rose)" />
          <stop offset="100%" stopColor="#5B1120" />
        </radialGradient>
      </defs>
      {side === "left" ? (
        <path
          d="M60 7 L54 28 L60 48 L52 72 L60 95 L56 112 C46 112, 34 111, 24 104 C14 96, 8 82, 9 64 C10 46, 12 31, 22 20 C32 10, 46 7, 60 7 Z"
          fill="url(#halfWaxGrad)"
        />
      ) : (
        <path
          d="M0 7 C14 7, 28 10, 38 20 C48 31, 50 46, 51 64 C52 82, 46 96, 36 104 C26 111, 14 112, 4 112 L0 95 L8 72 L0 48 L6 28 L0 7 Z"
          fill="url(#halfWaxGrad)"
        />
      )}
    </svg>
  );
}
