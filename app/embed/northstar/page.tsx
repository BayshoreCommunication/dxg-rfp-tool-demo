import type { Metadata } from "next";
import { Suspense } from "react";

import DemoExperience from "@/components/demo-player/DemoExperience";
import DemoFallback from "@/components/demo-player/DemoFallback";
import { northstarTour } from "@/data/tours";

export const metadata: Metadata = {
  title: "RFPilot embedded demo",
  description: "Embeddable RFPilot guided demo.",
};

/**
 * Same experience, minimal outer chrome: no browser frame and no close link,
 * so the demo sits cleanly inside a marketing page or sales deck iframe.
 */
export default function EmbeddedNorthstarDemoPage() {
  return (
    <Suspense fallback={<DemoFallback />}>
      <DemoExperience tourId={northstarTour.id} embedded />
    </Suspense>
  );
}
