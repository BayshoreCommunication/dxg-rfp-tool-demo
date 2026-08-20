"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { getTour } from "@/data/tours";
import {
  consoleDemoAnalyticsAdapter,
  registerDemoAnalyticsAdapter,
} from "@/lib/demo-events";
import { parseStepParam, STEP_QUERY_KEY } from "@/lib/step-url";
import DemoPlayer from "./DemoPlayer";
import { DemoProvider } from "./DemoStore";

/**
 * Reads the deep-link position once, registers the local analytics adapter,
 * and mounts the player. Rendered under a Suspense boundary because it reads
 * search params on the client.
 */
export default function DemoExperience({
  tourId,
  embedded = false,
}: {
  /**
   * Tours are looked up by id rather than passed in, because a step's `anchor`
   * is a function and functions cannot cross the server/client boundary.
   */
  tourId: string;
  embedded?: boolean;
}) {
  const tour = getTour(tourId);
  if (!tour) throw new Error(`Unknown tour: ${tourId}`);

  const searchParams = useSearchParams();
  // Deliberately read once: after mount the player owns the query string, and
  // re-reading it here would fight the player's own history updates.
  const initialPosition = parseStepParam(
    searchParams.get(STEP_QUERY_KEY),
    tour.steps.length,
  );

  useEffect(() => registerDemoAnalyticsAdapter(consoleDemoAnalyticsAdapter), []);

  return (
    <DemoProvider tour={tour} initialPosition={initialPosition} embedded={embedded}>
      <DemoPlayer />
    </DemoProvider>
  );
}
