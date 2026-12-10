"use client";

import { useId } from "react";
import { carParts, type CarMark } from "@/illustrations/cast/car-parts";

type Props = {
  paint: string;
  /** Years. Twenty or more is fully worn. */
  age?: number;
  fuel?: string;
  variant?: "sedan" | "van";
};

function Mark({ kind }: { kind: CarMark }) {
  if (kind === "soot") {
    return (
      <g>
        <circle cx="40" cy="118" r="9" fill="#2c2824" />
        <circle cx="52" cy="124" r="6" fill="#3d362f" />
      </g>
    );
  }
  if (kind === "leaf") {
    return (
      <g transform="translate(48 108)">
        <ellipse cx="8" cy="6" rx="9" ry="5" fill="#2f8a45" stroke="#1a1612" strokeWidth="1.2" transform="rotate(-28 8 6)" />
        <path d="M4 10 C8 6, 10 4, 14 2" fill="none" stroke="#1a1612" strokeWidth="1.2" />
      </g>
    );
  }
  if (kind === "bolt") {
    return (
      <path
        d="M46 104 L38 118 H46 L42 132 L62 114 H52 Z"
        fill="#f2c14e"
        stroke="#1a1612"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    );
  }
  return null;
}

/**
 * One top-down car. Paint is who it is. Age dulls the body and spots it.
 * Fuel draws or withholds the exhaust and puts a mark on the rear.
 */
export function DrawnCar({ paint, age = 0, fuel = "petrol", variant = "sedan" }: Props) {
  const id = useId().replace(/:/g, "");
  const parts = carParts({ paint, age, fuel }, variant);
  const glass = `glass-${id}`;
  const cabinTop = parts.variant === "van" ? 46 : 52;
  const cabinBottom = parts.variant === "van" ? 112 : 100;

  return (
    <svg viewBox="0 0 80 150" className="h-full w-full overflow-visible" aria-hidden>
      <defs>
        <linearGradient id={glass} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4fbff" />
          <stop offset="1" stopColor="#8eb0c4" />
        </linearGradient>
      </defs>
      <ellipse cx="40" cy="142" rx="26" ry="6" fill="#1a1612" opacity="0.16" />
      <path
        d="M26 28
           C16 32, 12 48, 14 66
           L12 108
           C11 128, 24 140, 40 140
           C58 140, 70 126, 68 108
           L70 62
           C72 42, 62 26, 50 24
           C42 22, 32 23, 26 28 Z"
        fill={parts.body}
        stroke="#1a1612"
        strokeWidth="3.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M30 34 C24 40, 22 52, 24 64 L23 104 C24 118, 31 128, 40 128 C50 128, 58 116, 57 104 L58 60 C58 46, 52 36, 44 34 Z"
        fill="#ffffff"
        opacity="0.18"
      />
      <path
        d={`M24 ${cabinTop + 6}
            C24 ${cabinTop}, 30 ${cabinTop - 6}, 40 ${cabinTop - 4}
            C52 ${cabinTop - 6}, 58 ${cabinTop}, 58 ${cabinTop + 8}
            L60 ${cabinBottom - 8}
            C60 ${cabinBottom}, 52 ${cabinBottom + 4}, 40 ${cabinBottom + 2}
            C28 ${cabinBottom + 4}, 22 ${cabinBottom}, 22 ${cabinBottom - 8} Z`}
        fill="#d5e2ea"
        stroke="#1a1612"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d={`M28 ${cabinTop + 4} H52 L48 ${cabinTop + 18} H32 Z`}
        fill={`url(#${glass})`}
        stroke="#1a1612"
        strokeWidth="1.4"
      />
      <path
        d={`M32 ${cabinBottom - 16} H48 L52 ${cabinBottom - 4} H28 Z`}
        fill="#b7cedb"
        stroke="#1a1612"
        strokeWidth="1.2"
      />
      <ellipse cx="14" cy="58" rx="6" ry="10" fill="#24211e" stroke="#1a1612" strokeWidth="1.6" />
      <ellipse cx="66" cy="58" rx="6" ry="10" fill="#24211e" stroke="#1a1612" strokeWidth="1.6" />
      <ellipse cx="14" cy="108" rx="6" ry="10" fill="#24211e" stroke="#1a1612" strokeWidth="1.6" />
      <ellipse cx="66" cy="108" rx="6" ry="10" fill="#24211e" stroke="#1a1612" strokeWidth="1.6" />
      <circle cx="14" cy="58" r="2" fill="#c8c2b8" />
      <circle cx="66" cy="58" r="2" fill="#c8c2b8" />
      <circle cx="14" cy="108" r="2" fill="#c8c2b8" />
      <circle cx="66" cy="108" r="2" fill="#c8c2b8" />
      <rect x="28" y="30" width="8" height="5" rx="1.2" fill="#fff6d0" stroke="#1a1612" strokeWidth="1" />
      <rect x="44" y="30" width="8" height="5" rx="1.2" fill="#fff6d0" stroke="#1a1612" strokeWidth="1" />
      {parts.exhaust ? (
        <g>
          <rect x="30" y="132" width="6" height="5" rx="1" fill="#3a342e" />
          <rect x="44" y="132" width="6" height="5" rx="1" fill="#c4483c" />
        </g>
      ) : (
        <rect x="32" y="132" width="16" height="4" rx="1" fill="#d8d2c8" stroke="#1a1612" strokeWidth="1" />
      )}
      <Mark kind={parts.mark} />
      {parts.wear > 0.2 ? (
        <ellipse cx="26" cy="78" rx={7 + parts.wear * 4} ry={4 + parts.wear * 2} fill="#8a5a32" opacity={0.25 + parts.wear * 0.45} />
      ) : null}
      {parts.wear > 0.55 ? (
        <path d="M48 70 C52 78, 46 88, 54 96" fill="none" stroke="#5c4a3a" strokeWidth="1.6" strokeLinecap="round" opacity={parts.wear} />
      ) : null}
    </svg>
  );
}
