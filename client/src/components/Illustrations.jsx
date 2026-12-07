import { useId } from 'react';
import { Link } from 'react-router-dom';

export function CatHead({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 40 40"
      role="img"
      aria-label="Namma Kere cat"
    >
      <path
        d="M11 15 8 4l10 5h4l10-5-3 11c2 3 3 6 3 10 0 9-6 14-15 14S2 34 2 25c0-4 1-7 3-10Z"
        fill="currentColor"
      />
      <circle cx="15" cy="21" r="1.6" fill="#fff8e7" />
      <circle cx="25" cy="21" r="1.6" fill="#fff8e7" />
      <path
        d="M17 28c1.8 1.7 4.2 1.7 6 0"
        fill="none"
        stroke="#fff8e7"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ to = '/' }) {
  return (
    <Link className="brand" to={to} aria-label="Namma Kere home">
      <span className="brand__mark">
        <CatHead />
      </span>
      <span className="brand__text">
        <strong>namma kere</strong>
        <small>Bengaluru lake watch</small>
      </span>
    </Link>
  );
}

export function Cloud({ className = '', style }) {
  return (
    <svg
      className={`cloud-svg ${className}`}
      style={style}
      viewBox="0 0 220 100"
      aria-hidden="true"
    >
      <path
        d="M54 88C31 88 12 71 12 50c0-18 14-33 32-35C48 5 66 0 82 6c15 6 25 20 27 36 17 1 30 14 30 31 0 20-16 35-36 35H54Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function LeafBranch({ className = '', flip = false }) {
  const leaves = [
    [40, 226, -36, 27, 11, '#5f9745'],
    [66, 206, 30, 24, 10, '#7fb25c'],
    [98, 184, -28, 26, 11, '#4f7f3a'],
    [132, 160, 32, 23, 10, '#7fb25c'],
    [166, 136, -22, 27, 11, '#5f9745'],
    [202, 112, 28, 22, 10, '#a7c97a'],
    [236, 89, -18, 25, 10, '#4f7f3a'],
    [270, 66, 24, 21, 9, '#7fb25c'],
    [300, 46, -12, 23, 10, '#5f9745'],
  ];

  return (
    <svg
      className={`leaf-branch ${className}`}
      viewBox="0 0 340 260"
      aria-hidden="true"
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
    >
      <path
        d="M6 252C82 208 150 158 326 18"
        fill="none"
        stroke="#3f6630"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {leaves.map(([x, y, rotate, rx, ry, fill], index) => (
        <ellipse
          key={index}
          cx={x}
          cy={y}
          rx={rx}
          ry={ry}
          fill={fill}
          transform={`rotate(${rotate} ${x} ${y})`}
        />
      ))}
      <g fill="#f4c44f">
        <circle cx="112" cy="214" r="4" />
        <circle cx="214" cy="134" r="3.5" />
        <circle cx="286" cy="70" r="3" />
      </g>
    </svg>
  );
}

export function Bird({ className = '' }) {
  return (
    <svg
      className={`bird ${className}`}
      viewBox="0 0 32 14"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <path d="M1 11c4-7 8-7 12 0 4-7 8-7 12 0" />
    </svg>
  );
}

export function StoneWall({ className = '', height = 140 }) {
  const rawId = useId();
  const id = `stone-${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <svg
      className={`stone-wall ${className}`}
      viewBox={`0 0 1200 ${height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <pattern id={id} width="180" height="72" patternUnits="userSpaceOnUse">
          <rect width="180" height="72" fill="#b4b1a8" />
          <rect x="3" y="3" width="174" height="29" rx="4" fill="#d4d1c6" />
          <rect x="3" y="36" width="84" height="32" rx="4" fill="#c9c6bb" />
          <rect x="93" y="36" width="84" height="32" rx="4" fill="#c4c1b6" />
          <path
            d="M0 34h180M90 36v32M0 70h180"
            stroke="#a5a299"
            strokeWidth="2"
          />
          <path
            d="M22 14c10-3 14 2 24 0M108 47c9-3 15 2 23-1M40 60c7-2 12 1 18 0"
            stroke="#bbb8ae"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        </pattern>
      </defs>
      <rect width="1200" height={height} fill={`url(#${id})`} />
      <g fill="#5f8a45">
        <path d="M20 4c-2-7 3-10 6-4 2-8 8-7 7 1 4-4 8 0 4 5l-9 5Z" />
        <path d="M392 3c-2-6 3-9 5-3 2-7 8-6 7 1 4-4 7 0 3 5l-8 4Z" />
        <path d="M820 4c-2-7 3-10 6-4 2-8 8-7 7 1 4-4 8 0 4 5l-9 5Z" />
        <path d="M1120 2c-2-6 3-9 5-3 2-7 8-6 7 1 4-4 7 0 3 5l-8 4Z" />
      </g>
    </svg>
  );
}

export function Cat({ pose = 'sit', className = '', eyes = false, style }) {
  if (pose === 'peek') {
    return (
      <svg
        className={`cat cat--peek ${className}`}
        style={style}
        viewBox="0 0 150 100"
        aria-hidden="true"
      >
        <g fill="currentColor">
          <path d="M47 34 40 7l20 14h30L110 7l-7 27c8 8 12 19 12 31v26H35V65c0-12 4-23 12-31Z" />
          <ellipse cx="43" cy="89" rx="14" ry="9" />
          <ellipse cx="107" cy="89" rx="14" ry="9" />
        </g>
        {eyes && (
          <g fill="#fff8e7">
            <ellipse cx="63" cy="55" rx="3" ry="4" />
            <ellipse cx="87" cy="55" rx="3" ry="4" />
          </g>
        )}
      </svg>
    );
  }

  if (pose === 'sleep') {
    return (
      <svg
        className={`cat cat--sleep ${className}`}
        style={style}
        viewBox="0 0 150 90"
        aria-hidden="true"
      >
        <g fill="currentColor">
          <ellipse cx="70" cy="66" rx="53" ry="20" />
          <path d="M104 23 97 5l17 12h22L150 5l-3 21c7 7 10 15 8 23-9 6-24 2-29-8-4-9-9-14-22-18Z" />
          <path d="M10 66c-9-2-12-12-6-18 4-4 9-1 8 4-1 6 4 9 11 7l41-5c5 0 5 8 0 9l-54 3Z" />
        </g>
        {eyes && (
          <g fill="#fff8e7">
            <path d="M119 38c1 2 4 2 5 0" fill="none" stroke="#fff8e7" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
      </svg>
    );
  }

  return (
    <svg
      className={`cat cat--sit ${className}`}
      style={style}
      viewBox="0 0 120 140"
      aria-hidden="true"
    >
      <g fill="currentColor">
        <path d="M44 19 37 3l18 10h10L83 3l-7 16" />
        <ellipse cx="60" cy="33" rx="27" ry="24" />
        <path d="M37 48c-9 17-11 39-4 57 7 17 47 17 54 0 7-18 5-40-4-57-8 8-38 8-46 0Z" />
        <path d="M89 104c19 1 28-15 21-28-3-6-10-5-9 2 2 12-5 18-17 18Z" />
      </g>
      {eyes && (
        <g fill="#fff8e7">
          <ellipse cx="50" cy="32" rx="2.5" ry="3.5" />
          <ellipse cx="70" cy="32" rx="2.5" ry="3.5" />
        </g>
      )}
    </svg>
  );
}

const LAKE_PALETTES = [
  {
    skyTop: '#c7ecfb',
    skyBottom: '#f4fcff',
    sun: '#f6c453',
    hill: '#8bb46a',
    hillDark: '#557f43',
    water: '#72b8b9',
    waterDeep: '#377f87',
  },
  {
    skyTop: '#d8f1fa',
    skyBottom: '#fffaf0',
    sun: '#f0ae55',
    hill: '#7fab61',
    hillDark: '#4a7440',
    water: '#6eafb5',
    waterDeep: '#2f7481',
  },
  {
    skyTop: '#cdebf8',
    skyBottom: '#f8fdf2',
    sun: '#f4c95d',
    hill: '#96bc6d',
    hillDark: '#5b8548',
    water: '#7fc0b5',
    waterDeep: '#3b837f',
  },
];

export function LakeArt({ seed = 'lake', className = '', cat = false }) {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9]/g, '');
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  const palette = LAKE_PALETTES[Math.abs(hash) % LAKE_PALETTES.length];
  const sunX = 330 + (Math.abs(hash) % 90);
  const sunY = 52 + (Math.abs(hash) % 26);
  const hillOffset = (Math.abs(hash) % 40) - 20;

  return (
    <svg
      className={`lake-art-svg ${className}`}
      viewBox="0 0 480 280"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.skyTop} />
          <stop offset="100%" stopColor={palette.skyBottom} />
        </linearGradient>
        <linearGradient id={`water-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.water} />
          <stop offset="100%" stopColor={palette.waterDeep} />
        </linearGradient>
      </defs>
      <rect width="480" height="280" fill={`url(#sky-${id})`} />
      <circle cx={sunX} cy={sunY} r="34" fill={palette.sun} opacity="0.9" />
      <g fill="#ffffff" opacity="0.78">
        <path d="M40 96c-14 0-25-10-25-23 0-12 9-22 21-23 3-10 13-17 24-17 13 0 23 8 26 20 11 0 19 9 19 20 0 13-11 23-24 23H40Z" />
        <path d="M348 88c-10 0-18-7-18-17 0-9 7-16 16-17 2-7 9-12 17-12 9 0 16 6 18 14 8 0 14 6 14 15 0 9-7 17-17 17h-30Z" opacity="0.8" />
      </g>
      <path
        d={`M0 190 Q 90 ${148 + hillOffset} 190 178 T 400 166 T 480 172 V 220 H0Z`}
        fill={palette.hill}
      />
      <path
        d={`M0 204 Q 120 ${180 - hillOffset} 260 202 T 480 196 V 232 H0Z`}
        fill={palette.hillDark}
      />
      <rect y="196" width="480" height="84" fill={`url(#water-${id})`} />
      <g stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" fill="none">
        <path d="M0 222c34-7 52 7 86 0s52 7 86 0 52 7 86 0 52 7 86 0 52 7 136 0" />
        <path d="M0 246c28-6 48 6 76 0s48 6 76 0 48 6 76 0 48 6 76 0 48 6 76 0 48 6 76 0" />
        <path d="M0 266c34-5 52 5 86 0s52 5 86 0 52 5 86 0 52 5 86 0 52 5 136 0" />
      </g>
      <path d="M0 204c58-8 102 4 154 0s92 3 132 0 88 4 124 0 54 2 70 1v8H0Z" fill="#3f6630" opacity="0.55" />
      <g stroke="#3f6630" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M34 224v-44M48 224v-32M22 224v-26" />
        <path d="M446 226v-38M460 226v-27M432 226v-30" />
      </g>
      <g fill="#557f43">
        <ellipse cx="38" cy="180" rx="8" ry="4" transform="rotate(-22 38 180)" />
        <ellipse cx="50" cy="193" rx="7" ry="3.5" transform="rotate(25 50 193)" />
        <ellipse cx="458" cy="188" rx="7" ry="3.5" transform="rotate(-20 458 188)" />
        <ellipse cx="434" cy="198" rx="6" ry="3" transform="rotate(30 434 198)" />
      </g>
      <g fill="#f4c44f">
        <circle cx="66" cy="206" r="4" />
        <circle cx="454" cy="212" r="3" />
      </g>
      {cat && (
        <g transform="translate(352 140) scale(0.42)" fill="#17181c">
          <path d="M44 19 37 3l18 10h10L83 3l-7 16" />
          <ellipse cx="60" cy="33" rx="27" ry="24" />
          <path d="M37 48c-9 17-11 39-4 57 7 17 47 17 54 0 7-18 5-40-4-57-8 8-38 8-46 0Z" />
          <path d="M89 104c19 1 28-15 21-28-3-6-10-5-9 2 2 12-5 18-17 18Z" />
        </g>
      )}
      <g stroke="#2d3a35" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.5">
        <path d="M206 60c4-5 8-5 12 0 4-5 8-5 12 0" />
        <path d="M166 84c3-4 6-4 9 0 3-4 6-4 9 0" />
      </g>
    </svg>
  );
}

export function CategoryIcon({ category = 'other', size = 24, className = '' }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 32 32',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    className,
  };

  if (category === 'sewage') {
    return (
      <svg {...common}>
        <path d="M3 11h10v8h6a4 4 0 0 1 4 4v6" />
        <path d="M3 8v3M6 8v3" />
        <path d="M9 22c0 2-2 5-2 5s-2-3-2-5a2 2 0 0 1 4 0Z" />
        <path d="M26 16v-5" />
      </svg>
    );
  }
  if (category === 'froth') {
    return (
      <svg {...common}>
        <path d="M4 25c3-2 6-2 9 0s6 2 9 0 5-2 7-1" />
        <circle cx="10" cy="18" r="5" />
        <circle cx="18" cy="16" r="4" />
        <circle cx="23" cy="21" r="3" />
        <circle cx="7" cy="11" r="2" />
      </svg>
    );
  }
  if (category === 'garbage') {
    return (
      <svg {...common}>
        <path d="M7 10h18M12 10V7h8v3M9 10l1 16h12l1-16" />
        <path d="M13 14v8M19 14v8" />
        <path d="M25 6l3 3" />
      </svg>
    );
  }
  if (category === 'encroachment') {
    return (
      <svg {...common}>
        <path d="M5 26V9M13 26V9M21 26V9M29 26V9" />
        <path d="M5 14h24M5 21h24" />
        <path d="M2 26h28" />
      </svg>
    );
  }
  if (category === 'fishkill') {
    return (
      <svg {...common}>
        <path d="M4 16c5-7 15-7 20 0-5 7-15 7-20 0Z" />
        <path d="M24 16l5-4v8l-5-4Z" />
        <path d="M10 13l4 6M14 13l-4 6" />
        <circle cx="20.5" cy="14.5" r="0.8" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M3 11c4-3 8-3 12 0s8 3 12 0" />
      <path d="M3 17c4-3 8-3 12 0s8 3 12 0" />
      <path d="M3 23c4-3 8-3 12 0s8 3 12 0" />
    </svg>
  );
}

export function PawTrail({ className = '' }) {
  return (
    <svg className={`paw-trail ${className}`} viewBox="0 0 220 80" aria-hidden="true" fill="currentColor">
      <g transform="translate(6 8) rotate(-12)">
        <ellipse cx="10" cy="14" rx="7" ry="6" />
        <circle cx="3" cy="5" r="2.5" />
        <circle cx="9" cy="2" r="2.5" />
        <circle cx="16" cy="4" r="2.5" />
        <circle cx="20" cy="10" r="2" />
      </g>
      <g transform="translate(62 30) rotate(10)">
        <ellipse cx="10" cy="14" rx="7" ry="6" />
        <circle cx="3" cy="5" r="2.5" />
        <circle cx="9" cy="2" r="2.5" />
        <circle cx="16" cy="4" r="2.5" />
        <circle cx="20" cy="10" r="2" />
      </g>
      <g transform="translate(122 14) rotate(-8)">
        <ellipse cx="10" cy="14" rx="7" ry="6" />
        <circle cx="3" cy="5" r="2.5" />
        <circle cx="9" cy="2" r="2.5" />
        <circle cx="16" cy="4" r="2.5" />
        <circle cx="20" cy="10" r="2" />
      </g>
      <g transform="translate(176 38) rotate(14)">
        <ellipse cx="10" cy="14" rx="7" ry="6" />
        <circle cx="3" cy="5" r="2.5" />
        <circle cx="9" cy="2" r="2.5" />
        <circle cx="16" cy="4" r="2.5" />
        <circle cx="20" cy="10" r="2" />
      </g>
    </svg>
  );
}
