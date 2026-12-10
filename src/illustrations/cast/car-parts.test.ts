import { describe, expect, it } from "vitest";
import { carParts, dullPaint } from "@/illustrations/cast/car-parts";

describe("car parts", () => {
  it("wears the body from the row's age and leaves a new car alone", () => {
    const fresh = carParts({ fuel: "petrol", paint: "#e24b4b", age: 0 });
    const old = carParts({ fuel: "petrol", paint: "#e24b4b", age: 20 });
    expect(fresh.wear).toBe(0);
    expect(fresh.body).toBe("#e24b4b");
    expect(old.wear).toBe(1);
    expect(old.body).not.toBe(fresh.body);
    expect(dullPaint("#e24b4b", 0)).toBe("#e24b4b");
  });

  it("changes a part of the car with the fuel, not only a label", () => {
    expect(carParts({ fuel: "petrol" })).toMatchObject({ mark: "none", rear: "plain", exhaust: true });
    expect(carParts({ fuel: "diesel" })).toMatchObject({ mark: "soot", rear: "soot-cap", exhaust: true });
    expect(carParts({ fuel: "hybrid" })).toMatchObject({ mark: "leaf", rear: "leaf-roof", exhaust: true });
    expect(carParts({ fuel: "electric" })).toMatchObject({ mark: "bolt", rear: "bolt-panel", exhaust: false });
  });

  it("keeps an unknown fuel from inventing a mark", () => {
    expect(carParts({ fuel: "hydrogen" }).fuel).toBe("petrol");
    expect(carParts({}).wear).toBe(0);
  });
});
