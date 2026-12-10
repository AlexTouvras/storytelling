import type { Metadata } from "next";
import { FleetCast } from "@/components/illustrated/FleetCast";

export const metadata: Metadata = {
  title: "Illustrated cast",
  robots: { index: false },
};

export default function CastLabPage() {
  return <FleetCast />;
}
