/**
 * Deterministic state for the simulated product.
 *
 * The scenes are pure functions of this object, so the demo can be restarted,
 * deep-linked, or replayed and always look the same. No timestamps, no random
 * values, and no data fetched at render time.
 */

import type { VendorId } from "@/data/northstar";

export type IngestPhase = "idle" | "scanning" | "reading" | "ready";
export type DraftStatus = "idle" | "generating" | "complete";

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
  /** Step 1 */
  proposalCreated: boolean;
  /** Step 2 */
  sourcesAdded: boolean;
  ingestPhase: IngestPhase;
  analysisRequested: boolean;
  /** Step 3 */
  requirementsExtracted: boolean;
  openFactCitationId: string | null;
  /** Step 4 */
  clarificationQuestionStep: number;
  eventFormat: string | null;
  totalAttendance: string;
  eventStartDate: string;
  eventEndDate: string;
  eventRoomCount: string;
  clarificationChoiceId: string | null;
  clarificationApplied: boolean;
  /** Step 5 */
  readinessReviewed: boolean;
  draftStatus: DraftStatus;
  /** Step 6 */
  draftReviewStep: number;
  draftReviewCompletedSteps: number[];
  draftReviewed: boolean;
  publishDialogOpen: boolean;
  published: boolean;
  /** Step 7 */
  comparisonRequested: boolean;
  /** Step 8 */
  intelligenceTab: IntelligenceTab;
  openEvidenceRequirementId: string | null;
  /** Step 9 */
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
  comparisonRequested: false,
  intelligenceTab: "requirements",
  openEvidenceRequirementId: null,
  focusedVendorId: null,
};

/**
 * State a deep link needs so a mid-tour scene is coherent.
 *
 * Landing on step 8 should not show an empty workspace waiting for six earlier
 * clicks, so each step declares the prerequisite state it assumes.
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
    clarificationQuestionStep: 4,
    eventFormat: "hybrid",
    totalAttendance: "450",
    eventStartDate: "2026-09-14",
    eventEndDate: "2026-09-16",
    eventRoomCount: "3",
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
      return { ...initialSceneState };
    case 3:
      return { ...initialSceneState, ...conversationReady };
    case 4:
      return { ...initialSceneState, ...informationReady };
    case 5:
      return { ...initialSceneState, ...questionReady };
    case 6:
      return {
        ...initialSceneState,
        ...questionReady,
        readinessReviewed: true,
        draftStatus: "complete",
      };
    case 7:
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
    case 8:
    case 9:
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
      return { ...state, published: true, publishDialogOpen: false };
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
