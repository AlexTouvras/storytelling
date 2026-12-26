/**
 * What a row is allowed to change on the car drawing.
 *
 * Paint stays the car's identity. Fuel changes a part (exhaust, or a mark on
 * the rear). Age wears the body. The lane the car later parks in is a separate
 * question; these marks are already on the object while it is still in traffic.
 */

export const CAR_FUELS = ["petrol", "diesel", "hybrid", "electric"] as const;

export type CarFuel = (typeof CAR_FUELS)[number];

export type CarMark = "none" | "soot" | "leaf" | "bolt";

/** The large shape fuel paints on the car, readable without a close-up. */
export type CarRear = "plain" | "soot-cap" | "leaf-roof" | "bolt-panel";

export type CarParts = {
  paint: string;
  /** The paint after age has dulled it. This is what the body is filled with. */
  body: string;
  variant: "sedan" | "van";
  fuel: CarFuel;
  /** 0 is new. 1 is twenty years or more. */
  wear: number;
  exhaust: boolean;
  mark: CarMark;
  rear: CarRear;
};

const WEAR_YEARS = 20;
const DULL = { r: 138, g: 129, b: 120 };

function fuelOf(value: string | number | undefined): CarFuel {
  const name = String(value ?? "");
  return (CAR_FUELS as readonly string[]).includes(name) ? (name as CarFuel) : "petrol";
}

function hexByte(hex: string, index: number): number {
  return Number.parseInt(hex.slice(index, index + 2), 16);
}

/** Mix `paint` toward a dusty grey. `wear` 0 returns paint unchanged. */
export function dullPaint(paint: string, wear: number): string {
  const hex = /^#[0-9a-fA-F]{6}$/.test(paint) ? paint : "#c4554a";
  const t = wear < 0 ? 0 : wear > 1 ? 1 : wear;
  const channel = (index: number, toward: number) =>
    Math.round(hexByte(hex, index) + (toward - hexByte(hex, index)) * t * 0.55);
  const r = channel(1, DULL.r).toString(16).padStart(2, "0");
  const g = channel(3, DULL.g).toString(16).padStart(2, "0");
  const b = channel(5, DULL.b).toString(16).padStart(2, "0");
  return `#${r}${g}${b}`;
}

export function carParts(fields: Record<string, string | number>, drawing = "sedan"): CarParts {
  const fuel = fuelOf(fields.fuel);
  const age = typeof fields.age === "number" && Number.isFinite(fields.age) ? fields.age : 0;
  const wear = Math.min(1, Math.max(0, age / WEAR_YEARS));
  const paint = typeof fields.paint === "string" ? fields.paint : "#c4554a";
  const mark: CarMark =
    fuel === "diesel" ? "soot" : fuel === "hybrid" ? "leaf" : fuel === "electric" ? "bolt" : "none";
  const rear: CarRear =
    fuel === "diesel" ? "soot-cap" : fuel === "hybrid" ? "leaf-roof" : fuel === "electric" ? "bolt-panel" : "plain";
  return {
    paint,
    body: dullPaint(paint, wear),
    variant: drawing === "van" ? "van" : "sedan",
    fuel,
    wear,
    exhaust: fuel !== "electric",
    mark,
    rear,
  };
}
