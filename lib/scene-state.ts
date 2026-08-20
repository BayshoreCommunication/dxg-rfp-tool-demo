/**
 * Deterministic state for the simulated product.
 *
 * The scenes are pure functions of this object, so the demo can be restarted,
 * deep-linked, or replayed and always look the same. No timestamps, no random
 * values, and no data fetched at render time.
 */

import type { VendorId } from "@/data/northstar";

export type IngestPhase = "idle" | "scanning" | "reading" | "ready";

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

export type SceneState = {
  /** Step 1 */
  proposalCreated: boolean;
  /** Step 2 */
  sourcesAdded: boolean;
  ingestPhase: IngestPhase;
  analysisRequested: boolean;
  /** Step 3 */
  openFactCitationId: string | null;
  /** Step 4 */
  clarificationChoiceId: string | null;
  clarificationApplied: boolean;
  /** Step 5 */
  readinessReviewed: boolean;
  /** Step 6 */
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
  openFactCitationId: null,
  clarificationChoiceId: null,
  clarificationApplied: false,
  readinessReviewed: false,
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
export const sceneStateForStep = (stepNumber: number): SceneState => ({
  ...initialSceneState,
  proposalCreated: stepNumber >= 2,
  sourcesAdded: stepNumber >= 3,
  ingestPhase: stepNumber >= 3 ? "ready" : "idle",
  analysisRequested: stepNumber >= 3,
  clarificationChoiceId: stepNumber >= 5 ? "optional" : null,
  clarificationApplied: stepNumber >= 5,
  readinessReviewed: stepNumber >= 6,
  published: stepNumber >= 7,
  comparisonRequested: stepNumber >= 8,
});

export type SceneAction =
  | { type: "reset" }
  | { type: "hydrate"; state: SceneState }
  | { type: "create-proposal" }
  | { type: "add-sample-sources" }
  | { type: "set-ingest-phase"; phase: IngestPhase }
  | { type: "request-analysis" }
  | { type: "open-fact-citation"; factId: string }
  | { type: "close-fact-citation" }
  | { type: "choose-clarification"; optionId: string }
  | { type: "apply-clarification" }
  | { type: "review-readiness" }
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
      return { ...state, analysisRequested: true, ingestPhase: "ready" };
    case "open-fact-citation":
      return { ...state, openFactCitationId: action.factId };
    case "close-fact-citation":
      return { ...state, openFactCitationId: null };
    case "choose-clarification":
      return { ...state, clarificationChoiceId: action.optionId };
    case "apply-clarification":
      return state.clarificationChoiceId
        ? { ...state, clarificationApplied: true }
        : state;
    case "review-readiness":
      return { ...state, readinessReviewed: true };
    case "open-publish-dialog":
      return { ...state, publishDialogOpen: true };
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
