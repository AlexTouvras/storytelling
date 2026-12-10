import { describe, expect, it } from "vitest";
import { buildField } from "@/lib/sim/book-field";
import type { FilmFrame } from "@/components/film/frame";
import { layoutStreet } from "@/components/film/draw-street";

const frame = (patch: Partial<FilmFrame>): FilmFrame => ({
  beat: 2,
  featuredShock: 0,
  bookShock: 0,
  population: 1,
  sleeve: 0,
  line: 1,
  cut: 0,
  spanX: 0.7,
  cx: 0.14,
  focusY: 0,
  hold: 0,
  ...patch,
});

describe("street layout", () => {
  const model = buildField();

  it("keeps every loan, once", () => {
    const laid = layoutStreet(model, frame({}), 1440, 900);
    expect(laid.marks).toHaveLength(model.points.length);
    expect(new Set(laid.marks.map((mark) => mark.id)).size).toBe(model.points.length);
  });

  it("parks fixed loans and drives the featured loan toward less room", () => {
    const calm = layoutStreet(model, frame({ featuredShock: 0, bookShock: 0 }), 1440, 900);
    const hit = layoutStreet(model, frame({ featuredShock: 1, bookShock: 0 }), 1440, 900);
    for (const point of model.points) {
      if (point.floating) continue;
      const before = calm.byId.get(point.id);
      const after = hit.byId.get(point.id);
      expect(after?.x).toBeCloseTo(before?.x ?? NaN, 4);
      expect(after?.y).toBeCloseTo(before?.y ?? NaN, 4);
    }
    const featuredBefore = calm.byId.get(model.featured.id);
    const featuredAfter = hit.byId.get(model.featured.id);
    expect(featuredBefore).toBeDefined();
    expect(featuredAfter).toBeDefined();
    expect(featuredAfter!.x).toBeLessThan(featuredBefore!.x - 10);
  });

  it("does not move fixed loans when the whole book is repriced", () => {
    const calm = layoutStreet(model, frame({ bookShock: 0, featuredShock: 0 }), 1200, 800);
    const shocked = layoutStreet(model, frame({ bookShock: 1, featuredShock: 1 }), 1200, 800);
    const fixed = model.points.filter((point) => !point.floating);
    expect(fixed.length).toBeGreaterThan(1000);
    for (const point of fixed) {
      expect(shocked.byId.get(point.id)?.x).toBeCloseTo(calm.byId.get(point.id)?.x ?? NaN, 4);
    }
  });
});
