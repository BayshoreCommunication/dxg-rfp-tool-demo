/**
 * Tour definitions.
 *
 * A tour is data: ordered steps, each naming the scene it plays in, the anchor
 * it points at, the copy in its callout, and the one interaction that advances
 * it. The player component knows nothing about Northstar specifically, so a
 * second tour only needs another entry here plus its scenes.
 */

import type { SceneState } from "@/lib/scene-state";

export type SceneId =
  | "dashboard"
  | "sources"
  | "requirements"
  | "clarification"
  | "readiness"
  | "publish"
  | "responses"
  | "comparison"
  | "recommendation";

export type CalloutPlacement = "auto" | "top" | "bottom" | "left" | "right";

/**
 * How a step hands control back to the player once its required interaction is
 * done. `auto` moves on by itself; `manual` unlocks Next so the viewer can read
 * whatever the interaction opened before continuing.
 */
export type AdvanceMode = "auto" | "manual";

/**
 * Callout copy that can respond to the scene. A plain string covers the common
 * case; a function lets a step re-word itself as its scene progresses (for
 * example once the sample files are attached, or once the proposal is live).
 */
export type StepText = string | ((state: SceneState, complete: boolean) => string);

export const resolveStepText = (
  text: StepText,
  state: SceneState,
  complete: boolean,
): string => (typeof text === "function" ? text(state, complete) : text);

export type TourStep = {
  id: string;
  /** 1-based position, matching `?step=`. */
  number: number;
  scene: SceneId;
  /** Which left-rail item reads as current while this step plays. */
  navId: string;
  /** Path shown in the simulated browser frame. */
  browserPath: string;
  /** Short purpose line above the callout title. */
  eyebrow: string;
  title: string;
  body: StepText;
  /** Imperative label for the highlighted control. */
  actionHint: StepText;
  requiredInteraction: string;
  /**
   * Anchor to spotlight. A function so a step can move its highlight as the
   * scene progresses (for example from "Use sample files" to "Analyze sources").
   */
  anchor: (state: SceneState) => string;
  placement: CalloutPlacement;
  advance: AdvanceMode;
};

export type Tour = {
  id: string;
  title: string;
  subtitle: string;
  /** Welcome card shown before step 1. */
  welcome: {
    title: string;
    body: string;
    primaryCta: string;
    secondaryCta: string;
  };
  finish: {
    title: string;
    body: string;
    primaryCta: string;
    secondaryCta: string;
    tertiaryCta: string;
  };
  steps: TourStep[];
};

export const northstarTour: Tour = {
  id: "northstar",
  title: "Northstar Leadership Summit 2026",
  subtitle: "From event brief to decision-ready RFP",
  welcome: {
    title: "Build a vendor-ready RFP in minutes",
    body: "See how an event brief becomes cited requirements, a publishable proposal, and an evidence-backed vendor comparison.",
    primaryCta: "Start tour",
    secondaryCta: "Explore on my own",
  },
  finish: {
    title: "Ready to make every RFP easier to build and defend?",
    body: "You just walked a full RFPilot cycle: cited extraction, a resolved gap, a human-controlled publish, and an advisory vendor comparison backed by source passages.",
    primaryCta: "Join our waitlist",
    secondaryCta: "Restart tour",
    tertiaryCta: "Explore the product demo",
  },
  steps: [
    {
      id: "dashboard",
      number: 1,
      scene: "dashboard",
      navId: "dashboard",
      browserPath: "/dashboard",
      eyebrow: "Step 1 · Orientation",
      title: "See the work in one place",
      body: "Proposals, vendor responses, and open questions share one workspace. Northstar Leadership Summit 2026 is sitting in draft.",
      actionHint: "Click Create proposal",
      requiredInteraction: "dashboard.create-proposal",
      anchor: () => "dashboard-create-proposal",
      placement: "auto",
      advance: "auto",
    },
    {
      id: "sources",
      number: 2,
      scene: "sources",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/assistant",
      eyebrow: "Step 2 · Source material",
      title: "Start with what you already have",
      body: (state) =>
        state.sourcesAdded
          ? "Both files were scanned, parsed, and made available as sources. Send the prompt to turn them into requirements."
          : "Notes, briefs, schedules, or venue documents. Add the two Northstar files and RFPilot scans, parses, and makes them available as sources.",
      actionHint: (state) =>
        state.sourcesAdded ? "Click Analyze sources" : "Click Use sample files",
      requiredInteraction: "sources.analyze",
      anchor: (state) => (state.sourcesAdded ? "sources-analyze" : "sources-use-samples"),
      placement: "auto",
      advance: "auto",
    },
    {
      id: "requirements",
      number: 3,
      scene: "requirements",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/assistant",
      eyebrow: "Step 3 · Cited extraction",
      title: "Turn documents into cited requirements",
      body: (_state, complete) =>
        complete
          ? "That is the whole rule: a requirement exists because a source says so. Close the evidence panel, then use Next when you are ready."
          : "Every extracted fact carries a citation. Open the citation on Union venue conditions to read the passage it came from.",
      actionHint: "Open the citation on Union venue conditions",
      requiredInteraction: "requirements.open-citation",
      anchor: () => "fact-citation-union-labor",
      placement: "auto",
      advance: "manual",
    },
    {
      id: "clarification",
      number: 4,
      scene: "clarification",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/assistant",
      eyebrow: "Step 4 · Open questions",
      title: "Resolve what the brief does not answer",
      body: (state) =>
        state.clarificationChoiceId
          ? "Your answer rewrites the requirement and is recorded against the draft. Apply it to continue."
          : "Uncertainty stays visible instead of being guessed at. Choose Request optional pricing, then apply the answer.",
      actionHint: (state) =>
        state.clarificationChoiceId
          ? "Click Apply answer"
          : "Choose Request optional pricing",
      requiredInteraction: "clarification.apply",
      anchor: (state) =>
        state.clarificationChoiceId
          ? "clarification-apply"
          : "clarification-option-optional",
      placement: "auto",
      advance: "auto",
    },
    {
      id: "readiness",
      number: 5,
      scene: "readiness",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/readiness",
      eyebrow: "Step 5 · Readiness",
      title: "Review readiness before anything goes live",
      body: "Confirmed requirements, assumptions, and open items are counted separately, so you know exactly what a vendor will and will not see.",
      actionHint: "Click Review final proposal",
      requiredInteraction: "readiness.review",
      anchor: () => "readiness-review",
      placement: "auto",
      advance: "auto",
    },
    {
      id: "publish",
      number: 6,
      scene: "publish",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/review",
      eyebrow: "Step 6 · Human control",
      title: "Publish with human control",
      body: (state) =>
        state.published
          ? "Published and live. Vendors can submit, but nothing has been selected. Open the responses that came back."
          : "RFPilot never publishes on its own. Publishing is an explicit, confirmed action, and it still does not select a vendor.",
      actionHint: (state) =>
        state.published
          ? "Click View vendor responses"
          : "Click Publish proposal, then confirm",
      requiredInteraction: "publish.view-responses",
      anchor: (state) => (state.published ? "publish-view-responses" : "publish-button"),
      placement: "auto",
      advance: "auto",
    },
    {
      id: "responses",
      number: 7,
      scene: "responses",
      navId: "vendor-responses",
      browserPath: "/vendor-responses/nls-2026-rfp-01",
      eyebrow: "Step 7 · Responses",
      title: "See normalized vendor responses",
      body: "Three responses, one shape: version, received time, commercial total, how readable the sources are, and anything needing attention.",
      actionHint: "Click Compare 3 responses",
      requiredInteraction: "responses.compare",
      anchor: () => "responses-compare",
      placement: "auto",
      advance: "auto",
    },
    {
      id: "comparison",
      number: 8,
      scene: "comparison",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/intelligence/comparisons/run-2/requirements",
      eyebrow: "Step 8 · Evidence",
      title: "Compare requirements, terms, and risk",
      body: (_state, complete) =>
        complete
          ? "Missing evidence reads as “not stated”, never as satisfied. Close the evidence panel, then use Next when you are ready."
          : "Backup streaming is an eligibility gate. Inspect its citations to see each vendor's cited passage — and what it means when there is none.",
      actionHint: "Click Inspect citations on the backup-stream row",
      requiredInteraction: "comparison.inspect-citations",
      anchor: () => "comparison-inspect-backup-stream",
      placement: "auto",
      advance: "manual",
    },
    {
      id: "recommendation",
      number: 9,
      scene: "recommendation",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/intelligence/comparisons/run-2/overview",
      eyebrow: "Step 9 · Advisory recommendation",
      title: "Reach an evidence-backed recommendation",
      body: "One vendor stands out on gates, coverage, risk, and value. It is labeled advisory because the decision is not RFPilot's to make.",
      actionHint: "Click Finish tour",
      requiredInteraction: "recommendation.finish",
      anchor: () => "recommendation-finish",
      placement: "auto",
      advance: "auto",
    },
  ],
};

export const tours: Tour[] = [northstarTour];

export const getTour = (id: string): Tour | undefined =>
  tours.find((tour) => tour.id === id);

/** Step number the landing page's "Jump to vendor comparison" link opens. */
export const VENDOR_COMPARISON_STEP = 8;
