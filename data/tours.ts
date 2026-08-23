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

const clarificationAnswered = (state: SceneState) => {
  switch (state.clarificationQuestionStep) {
    case 1:
      return Boolean(state.totalAttendance);
    case 2:
      return Boolean(state.eventStartDate && state.eventEndDate);
    case 3:
      return Boolean(state.eventRoomCount);
    default:
      return Boolean(state.clarificationChoiceId);
  }
};

const clarificationQuestionLabel = (state: SceneState) =>
  ["total attendance", "the start date", "room count", "recording scope"][
    state.clarificationQuestionStep - 1
  ] ?? "proposal detail";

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
    title: "Create a vendor-ready proposal with AI",
    body: "Start with a plain-language event description. Add files only when they are useful, answer the questions that matter, and review the detailed proposal before anything is published.",
    primaryCta: "Start tour",
    secondaryCta: "Explore on my own",
  },
  finish: {
    title: "Your proposal workflow, from first prompt to decision",
    body: "You created a proposal in the same AI workspace planners use, generated a reviewable draft, published it with human control, and compared responses against cited evidence.",
    primaryCta: "Join our waitlist",
    secondaryCta: "Restart tour",
    tertiaryCta: "Explore the product demo",
  },
  steps: [
    {
      id: "dashboard",
      number: 1,
      scene: "dashboard",
      navId: "proposals",
      browserPath: "/proposals",
      eyebrow: "Step 1 · Proposals",
      title: "Start from your proposal workspace",
      body: "Search, filter, review, and share every proposal from one place. Start a new proposal when you are ready.",
      actionHint: "Click New Proposal",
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
      browserPath: "/proposals/add-new-proposal",
      eyebrow: "Step 2 · Provide Information",
      title: "Describe the event in your own words",
      body: "Proposal creation starts like a conversation. Files are optional: this plain-language description is enough to open the workspace.",
      actionHint: "Send the event brief",
      requiredInteraction: "sources.send-brief",
      anchor: () => "assistant-send-brief",
      placement: "auto",
      advance: "auto",
    },
    {
      id: "requirements",
      number: 3,
      scene: "requirements",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/assistant",
      eyebrow: "Step 3 · Provide Information",
      title: "Continue from chat or add optional evidence",
      body: (state) =>
        state.sourcesAdded
          ? state.ingestPhase === "ready"
            ? "The optional brief and venue addendum are ready. Extract their requirements with the source attached."
            : "RFPilot is securely scanning and reading the attached sources."
          : "Choose Use what I’ve told you to continue from the conversation alone, or add the sample files to see cited extraction. Both paths create a proposal.",
      actionHint: (state) =>
        state.sourcesAdded
          ? state.ingestPhase === "ready"
            ? "Click Extract requirements"
            : "Wait for the sources to finish"
          : "Choose a conversation-only or evidence-backed path",
      requiredInteraction: "requirements.continue",
      anchor: (state) =>
        state.sourcesAdded
          ? "assistant-extract-requirements"
          : "assistant-continue-from-chat",
      placement: "auto",
      advance: "auto",
    },
    {
      id: "clarification",
      number: 4,
      scene: "clarification",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/assistant",
      eyebrow: "Step 4 · Answer Key Questions",
      title: "Answer only what the draft still needs",
      body: (state) =>
        `Question ${state.clarificationQuestionStep} of 4 asks for ${clarificationQuestionLabel(state)}. RFPilot already carried forward “three-day hybrid” from your brief, so it asks only for details that are still missing.`,
      actionHint: (state) => {
        if (!clarificationAnswered(state)) {
          return [
            "Enter 450 attendees",
            "Enter the start date",
            "Enter 3 event rooms",
            "Choose Request optional pricing",
          ][state.clarificationQuestionStep - 1] ?? "Answer the question";
        }
        return state.clarificationQuestionStep === 4
          ? "Click Apply all answers"
          : "Click Save & next question";
      },
      requiredInteraction: "clarification.apply",
      anchor: (state) => {
        if (clarificationAnswered(state)) {
          return state.clarificationQuestionStep === 4
            ? "clarification-apply"
            : "clarification-next-question";
        }
        return [
          "clarification-attendance",
          "clarification-start-date",
          "clarification-room-count",
          "clarification-option-optional",
        ][state.clarificationQuestionStep - 1] ?? "clarification-attendance";
      },
      placement: "auto",
      advance: "auto",
    },
    {
      id: "readiness",
      number: 5,
      scene: "readiness",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/assistant",
      eyebrow: "Step 5 · See Guidance",
      title: "Check readiness before generating the draft",
      body: (state) =>
        state.draftStatus === "generating"
          ? "RFPilot is building cited sections from the latest confirmed answers and sources."
          : state.readinessReviewed
            ? "The readiness check separates confirmed details, assumptions, and open questions. Now create the reviewable draft."
            : "Run the same readiness check used in the product before publishing. It shows what is ready, what needs attention, and what remains an assumption.",
      actionHint: (state) =>
        state.draftStatus === "generating"
          ? "Generating the draft"
          : state.readinessReviewed
            ? "Click Generate proposal draft"
            : "Click Check readiness",
      requiredInteraction: "readiness.generate-draft",
      anchor: (state) =>
        state.readinessReviewed ? "proposal-generate-draft" : "proposal-check-readiness",
      placement: "auto",
      advance: "auto",
    },
    {
      id: "publish",
      number: 6,
      scene: "publish",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/assistant",
      eyebrow: "Step 6 · Review the Draft / Publish",
      title: "Review the real eight-section proposal builder",
      body: (state) =>
        state.published
          ? "Published and live. Vendors can submit, but nothing has been selected. Open the responses that came back."
          : state.draftReviewed
            ? "The draft is open for final review. Publishing remains a separate, explicit human action."
            : state.draftReviewStep > 0
              ? `Review section ${state.draftReviewStep} of 8. Save each section and continue; publishing stays locked until the final review is complete.`
              : "Open the proposal review, then work through the same eight sections and per-field AI controls shown in the real product.",
      actionHint: (state) =>
        state.published
          ? "Click View vendor responses"
          : state.draftReviewed
            ? "Click Publish proposal, then confirm"
            : state.draftReviewStep === 8
              ? "Click Complete review"
              : state.draftReviewStep > 0
                ? "Click Save & continue"
                : "Click Review & edit draft",
      requiredInteraction: "publish.view-responses",
      anchor: (state) =>
        state.published
          ? "publish-view-responses"
          : state.draftReviewed
            ? "publish-button"
            : state.draftReviewStep === 8
              ? "proposal-complete-review"
              : state.draftReviewStep > 0
                ? "proposal-review-next"
                : "review-generated-draft",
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
      body: "Published proposals collect every immutable vendor submission in one inbox, with source readiness and review status visible before comparison.",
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
          ? "Citations reviewed. Missing evidence reads as “not stated”, never as satisfied. Use Next when you are ready."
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
