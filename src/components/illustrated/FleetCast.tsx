"use client";

import { CastStage } from "@/components/illustrated/CastStage";
import { DrawnCar } from "@/illustrations/cast/DrawnCar";
import { carParts } from "@/illustrations/cast/car-parts";
import { regroupPose, shareOf, type CastMember, type CastPlate } from "@/lib/illustrated/cast";

const GROUPS = ["petrol", "diesel", "hybrid", "electric"] as const;
const PAINT = ["#e24b4b", "#3b6fd8", "#f2c14e", "#6c4ad4", "#3aaa6a", "#ef8a3a", "#d45a9a", "#4aa8c4"];

/**
 * Illustrative sample, not a census. The counts are the table the picture
 * reads. Thirty-six rows is small enough that each drawing stays a car.
 */
export function sampleFleet(): CastMember[] {
  const fuels = [
    ...Array<string>(18).fill("petrol"),
    ...Array<string>(12).fill("diesel"),
    ...Array<string>(5).fill("hybrid"),
    "electric",
  ];
  return fuels.map((fuel, index) => ({
    id: `car-${index}`,
    drawing: index % 5 === 0 ? "van" : "sedan",
    fields: {
      fuel,
      paint: PAINT[index % PAINT.length],
      age: (index * 3) % 24,
    },
  }));
}

const FLEET = sampleFleet();

/** An old diesel, so the close view can show wear and soot at once. */
const FOCUS_ID = "car-23";

const CHAPTERS = [
  { at: 0.08, label: "One" },
  { at: 0.42, label: "Road" },
  { at: 0.8, label: "Fuel" },
] as const;

const MARK = { none: "petrol", soot: "diesel · soot on the rear", leaf: "hybrid · leaf on the rear", bolt: "electric · bolt, no exhaust" } as const;

function plate(members: readonly CastMember[], progress: number): CastPlate | null {
  const focus = members.find((member) => member.id === FOCUS_ID);
  if (progress < 0.32 && focus) {
    const parts = carParts(focus.fields, focus.drawing);
    return { value: `${focus.fields.age} years`, unit: MARK[parts.mark] };
  }
  if (progress < 0.55) return { value: String(members.length), unit: "cars in this sample" };
  const share = Math.round(shareOf(members, "fuel", "petrol") * 1000) / 10;
  return { value: `${share}%`, unit: "of the sample runs on petrol" };
}

/**
 * Engine proof: the same drawings start as traffic and become fuel lanes.
 * The plate is a sentence about the table, not a number typed beside a chart.
 */
export function FleetCast() {
  return (
    <article className="bg-[#e4e1da] text-[#1c1a17]">
      <CastStage
        members={FLEET}
        chapters={CHAPTERS}
        plate={plate}
        focus={{ id: FOCUS_ID, scale: 4.2, until: 0.34 }}
        labels={{ from: 0.82, field: "fuel", groups: GROUPS }}
        poseAt={(member, members, progress) =>
          regroupPose(member, members, progress, { field: "fuel", groups: GROUPS, from: 0.48, to: 0.78 })
        }
        draw={(member) => (
          <DrawnCar
            paint={String(member.fields.paint)}
            fuel={String(member.fields.fuel)}
            age={typeof member.fields.age === "number" ? member.fields.age : 0}
            variant={member.drawing === "van" ? "van" : "sedan"}
          />
        )}
      />
      <section className="mx-auto max-w-xl px-5 py-16">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#1c1a17]/60">What the picture is</p>
        <h1 className="mt-3 font-display text-4xl font-semibold leading-[0.95] tracking-[-0.04em]">
          Each car is one row.
        </h1>
        <div className="mt-6 space-y-4 text-lg leading-relaxed">
          <p>
            It opens on one car, close enough to read the wear and the fuel mark, then pulls
            back to the road and sorts them into lanes. The plate reads that same table: the
            focused car’s age, then {FLEET.length} cars, then the petrol share. Once the
            cars have parked, each lane is labeled with that same percent.
          </p>
          <p>
            Age and fuel are already on the car, before it changes lane. Twenty years dulls the
            paint and spots the body. Diesel carries soot, a hybrid a leaf, an electric car a bolt
            and no exhaust. This sample is illustrative. A published fleet would be the same
            function on a larger table.
          </p>
        </div>
      </section>
    </article>
  );
}
