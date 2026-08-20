import type { Metadata } from "next";
import { Suspense } from "react";

import DemoExperience from "@/components/demo-player/DemoExperience";
import DemoFallback from "@/components/demo-player/DemoFallback";
import { northstarTour } from "@/data/tours";

export const metadata: Metadata = {
  title: "Northstar Leadership Summit guided demo",
  description:
    "A guided walkthrough of RFPilot: cited extraction, resolved gaps, a human-controlled publish, and an evidence-backed vendor comparison.",
};

export default function NorthstarDemoPage() {
  return (
    <Suspense fallback={<DemoFallback />}>
      <DemoExperience tourId={northstarTour.id} />
    </Suspense>
  );
}
