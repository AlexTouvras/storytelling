import { describe, expect, it } from "vitest";
import { cameraFrame, columnCenter, percentOf, regroupPose, shareOf, type CastMember } from "@/lib/illustrated/cast";

const GROUPS = ["petrol", "diesel", "hybrid", "electric"] as const;

function fleet(): CastMember[] {
  const fuels = [
    ...Array(18).fill("petrol"),
    ...Array(12).fill("diesel"),
    ...Array(5).fill("hybrid"),
    "electric",
  ];
  return fuels.map((fuel, index) => ({
    id: `car-${index}`,
    drawing: index % 5 === 0 ? "van" : "sedan",
    fields: { fuel, paint: "#e24b4b" },
  }));
}

const layout = { field: "fuel", groups: GROUPS };

describe("illustrated cast", () => {
  const members = fleet();

  it("keeps a drawing on the road before the sort", () => {
    const onRoad = regroupPose(members[0], members, 0, layout);
    const parked = regroupPose(members[0], members, 1, layout);
    expect(onRoad.x).toBeGreaterThan(0);
    expect(onRoad.x).toBeLessThan(1);
    expect(onRoad.y).toBeGreaterThan(0);
    expect(onRoad.y).toBeLessThan(1);
    expect(onRoad.x).not.toBeCloseTo(parked.x, 2);
  });

  it("parks every row of one fuel in one column", () => {
    for (const fuel of GROUPS) {
      const rows = members.filter((member) => member.fields.fuel === fuel);
      const poses = rows.map((member) => regroupPose(member, members, 1, layout));
      const xs = poses.map((pose) => pose.x);
      expect(Math.max(...xs) - Math.min(...xs)).toBeLessThan(0.001);
      const ys = new Set(poses.map((pose) => pose.y.toFixed(4)));
      expect(ys.size).toBe(rows.length);
    }
    const petrol = regroupPose(members.find((member) => member.fields.fuel === "petrol")!, members, 1, layout);
    const electric = regroupPose(members.find((member) => member.fields.fuel === "electric")!, members, 1, layout);
    expect(electric.x).toBeGreaterThan(petrol.x);
  });

  it("opens on one drawing and then returns to the whole stage", () => {
    const focus = { x: 0.9, y: 0.6, scale: 1, rotate: 0, opacity: 1 };
    const close = cameraFrame(0, focus, 4, 0.36);
    const back = cameraFrame(1, focus, 4, 0.36);
    expect(close.scale).toBe(4);
    expect(close.x + focus.x * close.scale).toBeCloseTo(0.5, 5);
    expect(back.scale).toBe(1);
    expect(back.x).toBe(0);
    expect(back.y).toBe(0);
  });

  it("reads the plate from the table", () => {
    expect(shareOf(members, "fuel", "petrol")).toBeCloseTo(18 / 36, 5);
    expect(shareOf(members, "fuel", "electric")).toBeCloseTo(1 / 36, 5);
    expect(percentOf(members, "fuel", "petrol")).toBe(50);
    expect(percentOf(members, "fuel", "diesel")).toBe(33);
    expect(percentOf(members, "fuel", "hybrid")).toBe(14);
    expect(percentOf(members, "fuel", "electric")).toBe(3);
    const petrol = regroupPose(members.find((member) => member.fields.fuel === "petrol")!, members, 1, layout);
    expect(petrol.x).toBeCloseTo(columnCenter(0, GROUPS.length), 5);
  });
});
