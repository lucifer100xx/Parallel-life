import React from "react";

export function ParallelLogo({
  showWordmark = true,
  size = 32,
}: {
  showWordmark?: boolean;
  size?: number;
}) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="plRingGold" x1="4" y1="36" x2="40" y2="8" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="50%" stopColor="#F5C478" />
            <stop offset="100%" stopColor="#14B8A6" />
          </linearGradient>
        </defs>
        <ellipse
          cx="22"
          cy="22"
          rx="18"
          ry="10.5"
          transform="rotate(-28 22 22)"
          stroke="url(#plRingGold)"
          strokeWidth="2.4"
        />
        <ellipse
          cx="22"
          cy="22"
          rx="13.5"
          ry="7.2"
          transform="rotate(24 22 22)"
          stroke="#F5C478"
          strokeOpacity="0.65"
          strokeWidth="1.5"
          strokeDasharray="3 3"
        />
        <circle cx="9.5" cy="28.5" r="3" fill="#8B5CF6" />
        <circle cx="34.5" cy="15.5" r="3" fill="#F5C478" />
        <circle cx="22" cy="22" r="2.2" fill="#14B8A6" />
      </svg>
      {showWordmark && (
        <span className="font-display text-xl sm:text-2xl font-semibold tracking-tight">
          <span>Parallel</span>
          <span style={{ color: "var(--accent-gold)" }}>Life</span>
        </span>
      )}
    </span>
  );
}
