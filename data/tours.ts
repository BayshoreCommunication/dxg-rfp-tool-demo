/**
 * Tour definitions.
 *
 * A tour is data: ordered steps, each naming the scene it plays in, the anchor
 * it points at, the copy in its callout, and the one interaction that advances
 * it. The player component knows nothing about Northstar specifically, so a
 * second tour only needs another entry here plus its scenes.
 */

import {
  campaignRecipientsAreValid,
  type SceneState,
} from "@/lib/scene-state";

export type SceneId =
  | "dashboard-home"
  | "dashboard"
  | "sources"
  | "requirements"
  | "clarification"
  | "readiness"
  | "publish"
  | "campaign"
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
  /** Null marks an informational step whose Next control is immediately available. */
  requiredInteraction: string | null;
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
    body: "You created a proposal in the same AI workspace planners use, generated a reviewable draft, published it with human control, invited vendors through a reviewed campaign, and compared responses against cited evidence.",
    primaryCta: "Join our waitlist",
    secondaryCta: "Restart tour",
    tertiaryCta: "Explore the product demo",
  },
  steps: [
    {
      id: "dashboard",
      number: 1,
      scene: "dashboard-home",
      navId: "dashboard",
      browserPath: "/dashboard",
      eyebrow: "Step 1 · Dashboard",
      title: "Open the proposal workspace",
      body: "The dashboard keeps proposal activity, invitations, views, and vendor responses visible in one place. Start with Total Proposals to review the work that already exists.",
      actionHint: "Click Total Proposals",
      requiredInteraction: "dashboard.open-proposals",
      anchor: () => "dashboard-total-proposals",
      placement: "auto",
      advance: "auto",
    },
    {
      id: "proposal-copy",
      number: 2,
      scene: "dashboard",
      navId: "proposals",
      browserPath: "/proposals",
      eyebrow: "Step 2 · Proposals",
      title: "Copy a proposal link",
      body: "Copy makes the proposal link ready to share without changing the proposal itself.",
      actionHint: "Review Copy, then click Next",
      requiredInteraction: null,
      anchor: () => "proposal-action-copy-northstar",
      placement: "auto",
      advance: "manual",
    },
    {
      id: "proposal-view",
      number: 3,
      scene: "dashboard",
      navId: "proposals",
      browserPath: "/proposals",
      eyebrow: "Step 3 · Proposals",
      title: "Preview the proposal",
      body: "View opens the recipient-facing proposal for a quick check before it is shared.",
      actionHint: "Review View, then click Next",
      requiredInteraction: null,
      anchor: () => "proposal-action-view-northstar",
      placement: "auto",
      advance: "manual",
    },
    {
      id: "proposal-edit",
      number: 4,
      scene: "dashboard",
      navId: "proposals",
      browserPath: "/proposals",
      eyebrow: "Step 4 · Proposals",
      title: "Edit proposal details",
      body: "Edit returns to the proposal workspace so scope, dates, and content can be updated.",
      actionHint: "Review Edit, then click Next",
      requiredInteraction: null,
      anchor: () => "proposal-action-edit-northstar",
      placement: "auto",
      advance: "manual",
    },
    {
      id: "proposal-duplicate",
      number: 5,
      scene: "dashboard",
      navId: "proposals",
      browserPath: "/proposals",
      eyebrow: "Step 5 · Proposals",
      title: "Duplicate existing work",
      body: "Duplicate creates a reusable copy when a new RFP starts from a similar event.",
      actionHint: "Review Duplicate, then click Next",
      requiredInteraction: null,
      anchor: () => "proposal-action-duplicate-northstar",
      placement: "auto",
      advance: "manual",
    },
    {
      id: "proposal-delete",
      number: 6,
      scene: "dashboard",
      navId: "proposals",
      browserPath: "/proposals",
      eyebrow: "Step 6 · Proposals",
      title: "Remove an obsolete proposal",
      body: "Delete removes a proposal that is no longer needed, so it remains a deliberate destructive action.",
      actionHint: "Review Delete, then click Next",
      requiredInteraction: null,
      anchor: () => "proposal-action-delete-northstar",
      placement: "auto",
      advance: "manual",
    },
    {
      id: "proposal-share",
      number: 7,
      scene: "dashboard",
      navId: "proposals",
      browserPath: "/proposals",
      eyebrow: "Step 7 · Proposals",
      title: "Invite vendors to respond",
      body: "Share opens the reviewed invitation workflow used later in this tour.",
      actionHint: "Review Share, then click Next",
      requiredInteraction: null,
      anchor: () => "proposal-action-share-northstar",
      placement: "auto",
      advance: "manual",
    },
    {
      id: "new-proposal",
      number: 8,
      scene: "dashboard",
      navId: "proposals",
      browserPath: "/proposals",
      eyebrow: "Step 8 · Proposals",
      title: "Start a new proposal",
      body: "The existing work stays available for reference. Open a fresh proposal when you are ready to build the next RFP.",
      actionHint: "Click New Proposal",
      requiredInteraction: "dashboard.create-proposal",
      anchor: () => "dashboard-create-proposal",
      placement: "auto",
      advance: "auto",
    },
    {
      id: "sources",
      number: 9,
      scene: "sources",
      navId: "proposals",
      browserPath: "/proposals/add-new-proposal",
      eyebrow: "Step 9 · Provide Information",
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
      number: 10,
      scene: "requirements",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/assistant",
      eyebrow: "Step 10 · Provide Information",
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
      number: 11,
      scene: "clarification",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/assistant",
      eyebrow: "Step 11 · Answer Key Questions",
      title: "Answer only what the draft still needs",
      body: (state) =>
        `Question ${state.clarificationQuestionStep} of 4 asks for ${clarificationQuestionLabel(state)}. RFPilot already carried forward “three-day hybrid” from your brief.${
          state.clarificationQuestionStep < 4
            ? " A fictional sample answer is prefilled, so continue without typing."
            : " It asks only for the remaining scope choice."
        }`,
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
      number: 12,
      scene: "readiness",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/assistant",
      eyebrow: "Step 12 · See Guidance",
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
      number: 13,
      scene: "publish",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/assistant",
      eyebrow: "Step 13 · Review the Draft / Publish",
      title: "Review the real eight-section proposal builder",
      body: (state) =>
        state.published
          ? "Published and live. Return to the proposal list to share the secure response link with vendors before reviewing what comes back."
          : state.draftReviewed
            ? "The draft is open for final review. Publishing remains a separate, explicit human action."
            : state.draftReviewStep > 0
              ? `Review section ${state.draftReviewStep} of 8. Save each section and continue; publishing stays locked until the final review is complete.`
              : "Open the proposal review, then work through the same eight sections and per-field AI controls shown in the real product.",
      actionHint: (state) =>
        state.published
          ? "Opening proposal sharing"
          : state.draftReviewed
            ? "Click Publish proposal, then confirm"
            : state.draftReviewStep === 8
              ? "Click Complete review"
              : state.draftReviewStep > 0
                ? "Click Save & continue"
                : "Click Review & edit draft",
      requiredInteraction: "publish.confirm",
      anchor: (state) =>
        state.published
          ? "publish-success"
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
      id: "share",
      number: 14,
      scene: "dashboard",
      navId: "proposals",
      browserPath: "/proposals",
      eyebrow: "Step 14 · Share the Proposal",
      title: "Open the vendor invitation workflow",
      body: "Northstar is now Submitted and Live in the proposal workspace. Share starts a recipient-specific invitation; it does not expose an unreviewed public link.",
      actionHint: "Click Share on Northstar Leadership Summit 2026",
      requiredInteraction: "share.open-campaign",
      anchor: () => "proposal-share-northstar",
      placement: "auto",
      advance: "auto",
    },
    {
      id: "campaign",
      number: 15,
      scene: "campaign",
      navId: "email",
      browserPath: "/email/send-email?proposalId=nls-2026-rfp-01",
      eyebrow: "Step 15 · Invite Vendors",
      title: "Review and send the proposal invitation",
      body: (state) => {
        if (state.campaignStatus === "sent") {
          return "The invitation campaign is sent and every fictional sample vendor has a recipient-specific access link. Now open the responses that arrived before the deadline.";
        }
        if (!campaignRecipientsAreValid(state.campaignRecipients)) {
          return "The published proposal is already selected. Add at least one fictional sample vendor address so RFPilot can prepare a secure recipient-specific invitation.";
        }
        if (!state.campaignPersonalized) {
          return "Generate the event-specific subject and message. The result stays editable, so a planner keeps control of the final invitation.";
        }
        if (!state.campaignSubject.trim()) {
          return "Add a subject before sending the final invitation.";
        }
        if (!state.campaignMessage.trim()) {
          return "Add an invitation message before sending the final invitation.";
        }
        if (state.campaignStatus === "sending") {
          return "RFPilot is sending the invitation campaign. No real email is sent from this deterministic product demo.";
        }
        return "The recipients and personalized invitation are ready. Send the campaign to open the secure response path for each vendor.";
      },
      actionHint: (state) => {
        if (state.campaignStatus === "sent") return "Click View vendor responses";
        if (!campaignRecipientsAreValid(state.campaignRecipients)) {
          return "Enter a valid fictional sample vendor email";
        }
        if (!state.campaignPersonalized) return "Click Generate personalized draft";
        if (!state.campaignSubject.trim()) return "Add an invitation subject";
        if (!state.campaignMessage.trim()) return "Add an invitation message";
        if (state.campaignStatus === "sending") return "Sending the campaign";
        return "Click Send Campaign";
      },
      requiredInteraction: "campaign.view-responses",
      anchor: (state) => {
        if (state.campaignStatus === "sent") return "campaign-view-responses";
        if (!campaignRecipientsAreValid(state.campaignRecipients)) {
          return "campaign-recipients";
        }
        if (!state.campaignPersonalized) return "campaign-generate-draft";
        if (!state.campaignSubject.trim()) return "campaign-subject";
        if (!state.campaignMessage.trim()) return "campaign-message";
        return "campaign-send";
      },
      placement: "auto",
      advance: "auto",
    },
    {
      id: "responses",
      number: 16,
      scene: "responses",
      navId: "vendor-responses",
      browserPath: "/vendor-responses/nls-2026-rfp-01",
      eyebrow: "Step 16 · Responses",
      title: "See normalized vendor responses",
      body: "After the invitation campaign, every immutable vendor submission lands in one inbox with source readiness and review status visible before comparison.",
      actionHint: "Click Compare 3 responses",
      requiredInteraction: "responses.compare",
      anchor: () => "responses-compare",
      placement: "auto",
      advance: "auto",
    },
    {
      id: "comparison",
      number: 17,
      scene: "comparison",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/intelligence/comparisons/run-2/requirements",
      eyebrow: "Step 17 · Evidence",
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
      number: 18,
      scene: "recommendation",
      navId: "proposals",
      browserPath: "/proposals/nls-2026-rfp-01/intelligence/comparisons/run-2/overview",
      eyebrow: "Step 18 · Advisory recommendation",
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
export const VENDOR_COMPARISON_STEP = 17;
