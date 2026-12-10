"use client";

import { useId } from "react";

type Variant = "sedan" | "van";

type Props = {
  /** Body paint. Stable for a row, so the same car is recognisable after it moves. */
  paint: string;
  variant?: Variant;
};

/**
 * Top-down car. One drawing, instanced once per row.
 * The cabin, glass and wheels are parts of the drawing; the paint is the only
 * value a row is allowed to change.
 */
export function DrawnCar({ paint, variant = "sedan" }: Props) {
  const id = useId().replace(/:/g, "");
  const body = `body-${id}`;
  const glass = `glass-${id}`;
  const cabinTop = variant === "van" ? 30 : 36;
  const cabinBottom = variant === "van" ? 78 : 72;
  const nose = variant === "van" ? 16 : 12;

  return (
    <svg viewBox="0 0 64 120" className="h-full w-full overflow-visible" aria-hidden>
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="0.35" stopColor={paint} />
          <stop offset="1" stopColor="#000000" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={glass} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7fbff" />
          <stop offset="0.45" stopColor="#b9d4e4" />
          <stop offset="1" stopColor="#7fa3b8" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="112" rx="22" ry="5" fill="#000" opacity="0.18" />
      <path
        d={`M18 ${nose + 8}
            C18 ${nose}, 24 6, 32 6
            C40 6, 46 ${nose}, 46 ${nose + 8}
            L48 96
            C48 106, 42 112, 32 112
            C22 112, 16 106, 16 96 Z`}
        fill={paint}
        stroke="#1c1a17"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d={`M20 ${nose + 10} C20 ${nose + 4}, 25 10, 32 10 C39 10, 44 ${nose + 4}, 44 ${nose + 10} L45 94 C45 102, 39 108, 32 108 C25 108, 19 102, 19 94 Z`}
        fill={`url(#${body})`}
        opacity="0.55"
      />
      <rect x="20" y={cabinTop} width="24" height={cabinBottom - cabinTop} rx="6" fill="#2a333c" stroke="#1c1a17" strokeWidth="1.4" />
      <path
        d={`M23 ${cabinTop + 3} H41 L38 ${cabinTop + 16} H26 Z`}
        fill={`url(#${glass})`}
        stroke="#1c1a17"
        strokeWidth="0.8"
      />
      <path
        d={`M26 ${cabinBottom - 14} H38 L41 ${cabinBottom - 3} H23 Z`}
        fill="#9bb8c9"
        stroke="#1c1a17"
        strokeWidth="0.8"
      />
      <rect x="30.2" y={cabinTop + 4} width="3.6" height={cabinBottom - cabinTop - 8} rx="1" fill="#1c1a17" opacity="0.35" />
      <rect x="14" y="28" width="7" height="14" rx="2.2" fill="#242424" stroke="#111" strokeWidth="1" />
      <rect x="43" y="28" width="7" height="14" rx="2.2" fill="#242424" stroke="#111" strokeWidth="1" />
      <rect x="14" y="74" width="7" height="14" rx="2.2" fill="#242424" stroke="#111" strokeWidth="1" />
      <rect x="43" y="74" width="7" height="14" rx="2.2" fill="#242424" stroke="#111" strokeWidth="1" />
      <circle cx="17.5" cy="35" r="1.3" fill="#cfcfcf" />
      <circle cx="46.5" cy="35" r="1.3" fill="#cfcfcf" />
      <circle cx="17.5" cy="81" r="1.3" fill="#cfcfcf" />
      <circle cx="46.5" cy="81" r="1.3" fill="#cfcfcf" />
      <rect x="22" y="14" width="7" height="4" rx="1" fill="#fff4c8" stroke="#1c1a17" strokeWidth="0.6" />
      <rect x="35" y="14" width="7" height="4" rx="1" fill="#fff4c8" stroke="#1c1a17" strokeWidth="0.6" />
      <rect x="22" y="100" width="7" height="3.2" rx="0.8" fill="#e25b4a" />
      <rect x="35" y="100" width="7" height="3.2" rx="0.8" fill="#e25b4a" />
    </svg>
  );
}
