import { useId } from 'react';

/** Roti 品牌图标：烤饼 + 麦穗 + 热气 */
export function LogoMark({ size = 30 }: { size?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="logo-mark"
    >
      <defs>
        <linearGradient id={`roti-g-${uid}`} x1="8" y1="10" x2="40" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--accent-soft)" />
          <stop offset="1" stopColor="var(--gold)" />
        </linearGradient>
      </defs>
      {/* 麦穗 */}
      <path d="M24 26 V8" stroke="var(--wheat-stem)" strokeWidth="2" strokeLinecap="round" />
      <g fill="var(--gold)">
        <ellipse cx="19.2" cy="9" rx="2.6" ry="4" transform="rotate(-28 19.2 9)" />
        <ellipse cx="28.8" cy="9" rx="2.6" ry="4" transform="rotate(28 28.8 9)" />
        <ellipse cx="20.6" cy="4.6" rx="2.3" ry="3.4" transform="rotate(-24 20.6 4.6)" />
        <ellipse cx="27.4" cy="4.6" rx="2.3" ry="3.4" transform="rotate(24 27.4 4.6)" />
      </g>
      {/* 烤饼 */}
      <circle cx="24" cy="29" r="14.5" fill={`url(#roti-g-${uid})`} stroke="var(--accent)" strokeWidth="2.5" />
      {/* 芝麻 */}
      <circle cx="19" cy="24" r="1.3" fill="var(--accent-strong)" />
      <circle cx="27" cy="33" r="1.3" fill="var(--accent-strong)" />
      <circle cx="22" cy="35" r="1" fill="var(--accent-strong)" />
      <circle cx="29" cy="24" r="1" fill="var(--accent-strong)" />
      <circle cx="17.5" cy="31" r="1" fill="var(--accent-strong)" />
      {/* 热气 */}
      <path d="M12 14 c-2 -3 2 -4 0 -7" stroke="var(--muted)" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
      <path d="M36 14 c2 -3 -2 -4 0 -7" stroke="var(--muted)" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

/** 品牌组合：图标 + 文字标 */
export function Logo({ withText = true, size = 30 }: { withText?: boolean; size?: number }) {
  return (
    <span className="logo">
      <LogoMark size={size} />
      {withText && <span className="logo-text">Roti</span>}
    </span>
  );
}
