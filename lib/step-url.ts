/**
 * The guided tour encodes its position in the URL query string so a salesperson
 * can deep-link to a moment ("?step=7"). Two non-numeric positions exist either
 * side of the numbered steps: the welcome card and the finish screen.
 */
export const STEP_QUERY_KEY = "step";

export type DemoPosition =
  | { kind: "welcome" }
  | { kind: "step"; stepNumber: number }
  | { kind: "finish" };

export const WELCOME_PARAM = "welcome";
export const FINISH_PARAM = "finish";

/**
 * Parse a raw `?step=` value into a position.
 *
 * Anything unrecognised — a missing value, a non-integer, zero, a negative
 * number, or a number past the end of the tour — falls back to the welcome
 * card rather than throwing or landing on a blank scene.
 */
export function parseStepParam(
  raw: string | null | undefined,
  totalSteps: number,
): DemoPosition {
  if (raw === null || raw === undefined) return { kind: "welcome" };

  const value = raw.trim().toLowerCase();
  if (value === "" || value === WELCOME_PARAM) return { kind: "welcome" };
  if (value === FINISH_PARAM) return { kind: "finish" };

  if (!/^\d+$/.test(value)) return { kind: "welcome" };

  const stepNumber = Number.parseInt(value, 10);
  if (!Number.isSafeInteger(stepNumber)) return { kind: "welcome" };
  if (stepNumber < 1 || stepNumber > totalSteps) return { kind: "welcome" };

  return { kind: "step", stepNumber };
}

/** Serialise a position back into the value used for `?step=`. */
export function serializeStepParam(position: DemoPosition): string {
  if (position.kind === "welcome") return WELCOME_PARAM;
  if (position.kind === "finish") return FINISH_PARAM;
  return String(position.stepNumber);
}

/**
 * Build the search string for a position, preserving any unrelated parameters
 * that were already present (for example UTM tags on a shared link).
 */
export function buildStepSearch(
  currentSearch: string,
  position: DemoPosition,
): string {
  const params = new URLSearchParams(currentSearch);
  params.set(STEP_QUERY_KEY, serializeStepParam(position));
  const next = params.toString();
  return next ? `?${next}` : "";
}

/** Zero-based index for a position, clamped into the tour's range. */
export function positionToIndex(
  position: DemoPosition,
  totalSteps: number,
): number {
  if (position.kind === "step") {
    return Math.min(Math.max(position.stepNumber - 1, 0), totalSteps - 1);
  }
  return 0;
}
