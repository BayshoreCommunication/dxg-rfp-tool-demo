/**
 * Deterministic state for the simulated product.
 *
 * The scenes are pure functions of this object, so the demo can be restarted,
 * deep-linked, or replayed and always look the same. No timestamps, no random
 * values, and no data fetched at render time.
 */

import { northstarEvent, type VendorId } from "@/data/northstar";

export type IngestPhase = "idle" | "scanning" | "reading" | "ready";
export type DraftStatus = "idle" | "generating" | "complete";
export type CampaignStatus = "draft" | "sending" | "sent";

const campaignEmailPattern = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

export const campaignSampleRecipients =
  "bids@signalhouse.example, proposals@harborlight.example, rfp@lakesidelive.example";

export const clarificationSampleAnswers = {
  totalAttendance: "450",
  eventStartDate: "2026-09-14",
  eventEndDate: "2026-09-16",
  eventRoomCount: "3",
} as const;

export const campaignInvitationCopy = {
  defaultSubject: `Proposal for ${northstarEvent.title} - DXG RFP Tool`,
  defaultMessage: `Hello,

We would like to invite your team to review an upcoming audiovisual production opportunity. The complete RFP includes the project scope, schedule, technical requirements, and evaluation criteria.

Please review the details and share any questions, assumptions, or recommendations that would help us understand your approach.

Warm regards,
${northstarEvent.plannerName}
${northstarEvent.plannerRole}`,
  personalizedSubject: `Invitation to respond: ${northstarEvent.title}`,
  personalizedMessage: `Hello,

We would like to invite your team to review and respond to the RFP for ${northstarEvent.title} at ${northstarEvent.venue}, ${northstarEvent.datesLabel}.

Please review the project scope, schedule, technical requirements, and evaluation criteria. Responses are due ${northstarEvent.responsesDueLabel}.

Use the secure, recipient-specific link included with this invitation to submit your response and supporting materials.

Warm regards,
${northstarEvent.plannerName}
${northstarEvent.plannerRole}`,
} as const;

export const parseCampaignRecipients = (value: string): string[] =>
  value
    .split(/[\s,;]+/)
    .map((recipient) => recipient.trim())
    .filter(Boolean);

export const campaignRecipientsAreValid = (value: string): boolean => {
  const recipients = parseCampaignRecipients(value);
  return (
    recipients.length > 0 &&
    recipients.every((recipient) => {
      if (!campaignEmailPattern.test(recipient)) return false;
      const domain = recipient.slice(recipient.lastIndexOf("@") + 1).toLowerCase();
      return domain === "example.com" || domain.endsWith(".example");
    })
  );
};

export type IntelligenceTab =
  | "overview"
  | "requirements"
  | "technical"
  | "commercial"
  | "risks"
  | "evaluation"
  | "reports";

export const intelligenceTabs: IntelligenceTab[] = [
  "overview",
  "requirements",
  "technical",
  "commercial",
  "risks",
  "evaluation",
  "reports",
];

const threeDayEndDate = (startDate: string): string => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) return "";
  const date = new Date(`${startDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "";
  date.setUTCDate(date.getUTCDate() + 2);
  return date.toISOString().slice(0, 10);
};

export type SceneState = {
  /** Step 9 */
  proposalCreated: boolean;
  /** Steps 9–10 */
  sourcesAdded: boolean;
  ingestPhase: IngestPhase;
  analysisRequested: boolean;
  /** Step 10 */
  requirementsExtracted: boolean;
  openFactCitationId: string | null;
  /** Step 11 */
  clarificationQuestionStep: number;
  eventFormat: string | null;
  totalAttendance: string;
  eventStartDate: string;
  eventEndDate: string;
  eventRoomCount: string;
  clarificationChoiceId: string | null;
  clarificationApplied: boolean;
  /** Step 12 */
  readinessReviewed: boolean;
  draftStatus: DraftStatus;
  /** Step 13 */
  draftReviewStep: number;
  draftReviewCompletedSteps: number[];
  draftReviewed: boolean;
  publishDialogOpen: boolean;
  published: boolean;
  /** Steps 14–15 */
  shareOpened: boolean;
  campaignRecipients: string;
  campaignSubject: string;
  campaignMessage: string;
  campaignPersonalized: boolean;
  campaignStatus: CampaignStatus;
  /** Step 16 */
  comparisonRequested: boolean;
  /** Step 17 */
  intelligenceTab: IntelligenceTab;
  openEvidenceRequirementId: string | null;
  /** Step 18 */
  focusedVendorId: VendorId | null;
};

export const initialSceneState: SceneState = {
  proposalCreated: false,
  sourcesAdded: false,
  ingestPhase: "idle",
  analysisRequested: false,
  requirementsExtracted: false,
  openFactCitationId: null,
  clarificationQuestionStep: 1,
  eventFormat: null,
  totalAttendance: "",
  eventStartDate: "",
  eventEndDate: "",
  eventRoomCount: "",
  clarificationChoiceId: null,
  clarificationApplied: false,
  readinessReviewed: false,
  draftStatus: "idle",
  draftReviewStep: 0,
  draftReviewCompletedSteps: [],
  draftReviewed: false,
  publishDialogOpen: false,
  published: false,
  shareOpened: false,
  campaignRecipients: "",
  campaignSubject: campaignInvitationCopy.defaultSubject,
  campaignMessage: campaignInvitationCopy.defaultMessage,
  campaignPersonalized: false,
  campaignStatus: "draft",
  comparisonRequested: false,
  intelligenceTab: "requirements",
  openEvidenceRequirementId: null,
  focusedVendorId: null,
};

/**
 * State a deep link needs so a mid-tour scene is coherent.
 *
 * Landing on a mid-tour step should not show an empty workspace waiting for
 * earlier clicks, so each step declares the prerequisite state it assumes.
 */
export const sceneStateForStep = (stepNumber: number): SceneState => {
  const conversationReady: Partial<SceneState> = {
    proposalCreated: true,
    analysisRequested: true,
    eventFormat: "hybrid",
  };
  const informationReady: Partial<SceneState> = {
    ...conversationReady,
    requirementsExtracted: true,
  };
  const questionReady: Partial<SceneState> = {
    ...informationReady,
    ...clarificationSampleAnswers,
    clarificationQuestionStep: 4,
    eventFormat: "hybrid",
    clarificationChoiceId: "optional",
    clarificationApplied: true,
  };
  const evidenceBackedQuestionReady: Partial<SceneState> = {
    ...questionReady,
    sourcesAdded: true,
    ingestPhase: "ready",
  };

  switch (stepNumber) {
    case 1:
    case 2:
    case 3:
    case 4:
    case 5:
    case 6:
    case 7:
    case 8:
    case 9:
      return { ...initialSceneState };
    case 10:
      return { ...initialSceneState, ...conversationReady };
    case 11:
      return {
        ...initialSceneState,
        ...informationReady,
        ...clarificationSampleAnswers,
      };
    case 12:
      return { ...initialSceneState, ...questionReady };
    case 13:
      return {
        ...initialSceneState,
        ...questionReady,
        readinessReviewed: true,
        draftStatus: "complete",
      };
    case 14:
      return {
        ...initialSceneState,
        ...evidenceBackedQuestionReady,
        readinessReviewed: true,
        draftStatus: "complete",
        draftReviewStep: 8,
        draftReviewCompletedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
        draftReviewed: true,
        published: true,
      };
    case 15:
      return {
        ...initialSceneState,
        ...evidenceBackedQuestionReady,
        readinessReviewed: true,
        draftStatus: "complete",
        draftReviewStep: 8,
        draftReviewCompletedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
        draftReviewed: true,
        published: true,
        shareOpened: true,
        campaignRecipients: campaignSampleRecipients,
      };
    case 16:
      return {
        ...initialSceneState,
        ...evidenceBackedQuestionReady,
        readinessReviewed: true,
        draftStatus: "complete",
        draftReviewStep: 8,
        draftReviewCompletedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
        draftReviewed: true,
        published: true,
        shareOpened: true,
        campaignRecipients: campaignSampleRecipients,
        campaignSubject: campaignInvitationCopy.personalizedSubject,
        campaignMessage: campaignInvitationCopy.personalizedMessage,
        campaignPersonalized: true,
        campaignStatus: "sent",
      };
    case 17:
    case 18:
    default:
      return {
        ...initialSceneState,
        ...evidenceBackedQuestionReady,
        readinessReviewed: true,
        draftStatus: "complete",
        draftReviewStep: 8,
        draftReviewCompletedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
        draftReviewed: true,
        published: true,
        shareOpened: true,
        campaignRecipients: campaignSampleRecipients,
        campaignSubject: campaignInvitationCopy.personalizedSubject,
        campaignMessage: campaignInvitationCopy.personalizedMessage,
        campaignPersonalized: true,
        campaignStatus: "sent",
        comparisonRequested: true,
      };
  }
};

export type SceneAction =
  | { type: "reset" }
  | { type: "hydrate"; state: SceneState }
  | { type: "create-proposal" }
  | { type: "add-sample-sources" }
  | { type: "set-ingest-phase"; phase: IngestPhase }
  | { type: "request-analysis" }
  | { type: "continue-with-chat" }
  | { type: "extract-requirements" }
  | { type: "open-fact-citation"; factId: string }
  | { type: "close-fact-citation" }
  | {
      type: "set-clarification-detail";
      field: "eventFormat" | "totalAttendance" | "eventStartDate" | "eventEndDate" | "eventRoomCount";
      value: string;
    }
  | { type: "advance-clarification-question" }
  | { type: "back-clarification-question" }
  | { type: "choose-clarification"; optionId: string }
  | { type: "apply-clarification" }
  | { type: "review-readiness" }
  | { type: "request-draft" }
  | { type: "complete-draft" }
  | { type: "start-draft-review" }
  | { type: "advance-draft-review" }
  | { type: "back-draft-review" }
  | { type: "set-draft-review-step"; step: number }
  | { type: "review-draft" }
  | { type: "open-publish-dialog" }
  | { type: "close-publish-dialog" }
  | { type: "confirm-publish" }
  | { type: "open-share-campaign" }
  | { type: "set-campaign-recipients"; value: string }
  | { type: "set-campaign-subject"; value: string }
  | { type: "set-campaign-message"; value: string }
  | { type: "generate-personalized-campaign" }
  | { type: "request-campaign-send" }
  | { type: "complete-campaign-send" }
  | { type: "request-comparison" }
  | { type: "set-intelligence-tab"; tab: IntelligenceTab }
  | { type: "open-evidence"; requirementId: string }
  | { type: "close-evidence" }
  | { type: "focus-vendor"; vendorId: VendorId | null };

export function sceneReducer(state: SceneState, action: SceneAction): SceneState {
  switch (action.type) {
    case "reset":
      return initialSceneState;
    case "hydrate":
      return action.state;
    case "create-proposal":
      return { ...state, proposalCreated: true };
    case "add-sample-sources":
      return state.sourcesAdded
        ? state
        : { ...state, sourcesAdded: true, ingestPhase: "scanning" };
    case "set-ingest-phase":
      return { ...state, ingestPhase: action.phase };
    case "request-analysis":
      return {
        ...state,
        proposalCreated: true,
        analysisRequested: true,
        eventFormat: "hybrid",
      };
    case "continue-with-chat":
      return { ...state, requirementsExtracted: true };
    case "extract-requirements":
      return state.sourcesAdded && state.ingestPhase === "ready"
        ? { ...state, requirementsExtracted: true }
        : state;
    case "open-fact-citation":
      return { ...state, openFactCitationId: action.factId };
    case "close-fact-citation":
      return { ...state, openFactCitationId: null };
    case "set-clarification-detail":
      return action.field === "eventStartDate"
        ? {
            ...state,
            eventStartDate: action.value,
            eventEndDate: threeDayEndDate(action.value),
          }
        : { ...state, [action.field]: action.value };
    case "advance-clarification-question":
      return state.clarificationQuestionStep < 4
        ? { ...state, clarificationQuestionStep: state.clarificationQuestionStep + 1 }
        : state;
    case "back-clarification-question":
      return state.clarificationQuestionStep > 1
        ? { ...state, clarificationQuestionStep: state.clarificationQuestionStep - 1 }
        : state;
    case "choose-clarification":
      return { ...state, clarificationChoiceId: action.optionId };
    case "apply-clarification":
      return state.clarificationQuestionStep === 4 &&
        state.eventFormat &&
        state.totalAttendance &&
        state.eventStartDate &&
        state.eventEndDate &&
        state.eventRoomCount &&
        state.clarificationChoiceId
        ? { ...state, clarificationApplied: true }
        : state;
    case "review-readiness":
      return { ...state, readinessReviewed: true };
    case "request-draft":
      return { ...state, readinessReviewed: true, draftStatus: "generating" };
    case "complete-draft":
      return { ...state, draftStatus: "complete" };
    case "start-draft-review":
      return state.draftStatus === "complete" && state.draftReviewStep === 0
        ? { ...state, draftReviewStep: 1 }
        : state;
    case "advance-draft-review":
      return state.draftReviewStep >= 1 && state.draftReviewStep < 8
        ? {
            ...state,
            draftReviewStep: state.draftReviewStep + 1,
            draftReviewCompletedSteps: Array.from(
              new Set([...state.draftReviewCompletedSteps, state.draftReviewStep]),
            ).sort((a, b) => a - b),
          }
        : state;
    case "back-draft-review":
      return state.draftReviewStep > 1 && !state.draftReviewed
        ? { ...state, draftReviewStep: state.draftReviewStep - 1 }
        : state;
    case "set-draft-review-step": {
      const step = Math.min(Math.max(action.step, 1), 8);
      return state.draftReviewStep > 0 && !state.draftReviewed
        ? { ...state, draftReviewStep: step }
        : state;
    }
    case "review-draft":
      return state.draftStatus === "complete" &&
        state.draftReviewStep === 8 &&
        [1, 2, 3, 4, 5, 6, 7].every((step) =>
          state.draftReviewCompletedSteps.includes(step),
        )
        ? {
            ...state,
            draftReviewCompletedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
            draftReviewed: true,
          }
        : state;
    case "open-publish-dialog":
      return state.draftReviewed ? { ...state, publishDialogOpen: true } : state;
    case "close-publish-dialog":
      return { ...state, publishDialogOpen: false };
    case "confirm-publish":
      return state.draftReviewed && state.publishDialogOpen
        ? { ...state, published: true, publishDialogOpen: false }
        : state;
    case "open-share-campaign":
      return state.published ? { ...state, shareOpened: true } : state;
    case "set-campaign-recipients":
      return state.published && state.shareOpened && state.campaignStatus === "draft"
        ? {
            ...state,
            campaignRecipients: action.value,
          }
        : state;
    case "set-campaign-subject":
      return state.published && state.shareOpened && state.campaignStatus === "draft"
        ? { ...state, campaignSubject: action.value }
        : state;
    case "set-campaign-message":
      return state.published && state.shareOpened && state.campaignStatus === "draft"
        ? { ...state, campaignMessage: action.value }
        : state;
    case "generate-personalized-campaign":
      return state.published &&
        state.shareOpened &&
        state.campaignStatus === "draft" &&
        campaignRecipientsAreValid(state.campaignRecipients)
        ? {
            ...state,
            campaignSubject: campaignInvitationCopy.personalizedSubject,
            campaignMessage: campaignInvitationCopy.personalizedMessage,
            campaignPersonalized: true,
          }
        : state;
    case "request-campaign-send":
      return state.published &&
        state.shareOpened &&
        state.campaignStatus === "draft" &&
        campaignRecipientsAreValid(state.campaignRecipients) &&
        state.campaignPersonalized &&
        state.campaignSubject.trim().length > 0 &&
        state.campaignMessage.trim().length > 0
        ? { ...state, campaignStatus: "sending" }
        : state;
    case "complete-campaign-send":
      return state.campaignStatus === "sending"
        ? { ...state, campaignStatus: "sent" }
        : state;
    case "request-comparison":
      return { ...state, comparisonRequested: true };
    case "set-intelligence-tab":
      return { ...state, intelligenceTab: action.tab };
    case "open-evidence":
      return { ...state, openEvidenceRequirementId: action.requirementId };
    case "close-evidence":
      return { ...state, openEvidenceRequirementId: null };
    case "focus-vendor":
      return { ...state, focusedVendorId: action.vendorId };
    default:
      return state;
  }
}
