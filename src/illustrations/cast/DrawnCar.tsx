"use client";

import { useId } from "react";
import { carParts } from "@/illustrations/cast/car-parts";

type Props = {
  paint: string;
  /** Years. Twenty or more is fully worn. */
  age?: number;
  fuel?: string;
  variant?: "sedan" | "van";
};

function Rear({ kind }: { kind: CarMark }) {
  if (kind === "soot") {
    return <path d="M18 108 H62 L66 132 H14 Z" fill="#1c1916" />;
  }
  if (kind === "leaf") {
    return (
      <g>
        <path d="M22 48 H58 V78 H22 Z" fill="#2f8a45" />
        <path d="M40 52 V74 M30 63 H50" stroke="#1a1612" strokeWidth="2" />
      </g>
    );
  }
  if (kind === "bolt") {
    return (
      <g>
        <path d="M18 96 H62 L66 136 H14 Z" fill="#f4f1ea" stroke="#1a1612" strokeWidth="2" />
        <path d="M34 104 L28 120 H36 L32 134 L50 116 H40 Z" fill="#f2c14e" stroke="#1a1612" strokeWidth="1.8" strokeLinejoin="round" />
      </g>
    );
  }
  return null;
}

/**
 * One top-down car. Paint is who it is. Age dulls the body and spots it.
 * Fuel changes the silhouette: a black tail, a green roof, or a pale rear panel.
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
      <Rear kind={parts.mark} />
      {parts.wear > 0.45 ? <path d="M22 46 H40 L34 72 H20 Z" fill="#8a5a32" opacity={0.55 + parts.wear * 0.4} /> : null}
      {parts.exhaust ? <rect x="34" y="134" width="12" height="6" rx="1" fill="#3a342e" /> : null}
    </svg>
  );
}
