"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";

import type { Tour, TourStep } from "@/data/tours";
import {
  emitDemoEvent,
  type DemoEvent,
  type EmitOptions,
} from "@/lib/demo-events";
import {
  sceneReducer,
  sceneStateForStep,
  type SceneAction,
  type SceneState,
} from "@/lib/scene-state";
import {
  buildStepSearch,
  type DemoPosition,
} from "@/lib/step-url";

export type PlayerPhase = "welcome" | "touring" | "explore" | "finish";

export type DemoContextValue = {
  tour: Tour;
  phase: PlayerPhase;
  stepIndex: number;
  step: TourStep;
  totalSteps: number;
  scene: SceneState;
  dispatchScene: (action: SceneAction) => void;
  completeInteraction: (interactionId: string) => void;
  isCurrentStepComplete: boolean;
  isStepReachable: (stepNumber: number) => boolean;
  /** True while a scene-level drawer or modal owns the foreground. */
  isSurfaceOpen: boolean;
  start: () => void;
  enterExplore: () => void;
  resumeTour: () => void;
  next: () => void;
  back: () => void;
  goToStep: (stepNumber: number) => void;
  restart: () => void;
  finish: () => void;
  trackCta: (ctaId: string, href: string) => void;
  embedded: boolean;
  reducedMotion: boolean;
};

const DemoContext = createContext<DemoContextValue | null>(null);

export function useDemo(): DemoContextValue {
  const value = useContext(DemoContext);
  if (!value) throw new Error("useDemo must be used inside <DemoProvider>");
  return value;
}

/** Milliseconds the player waits before auto-advancing a completed step. */
const AUTO_ADVANCE_MS = 520;
/** Deterministic source-ingest beats for step 2. */
const INGEST_SCAN_MS = 320;
const INGEST_READ_MS = 380;

export function DemoProvider({
  tour,
  initialPosition,
  embedded = false,
  children,
  emit = emitDemoEvent,
}: {
  tour: Tour;
  initialPosition: DemoPosition;
  embedded?: boolean;
  children: React.ReactNode;
  /** Injected in tests so emitted events can be asserted without adapters. */
  emit?: (event: DemoEvent, options?: EmitOptions) => unknown;
}) {
  const totalSteps = tour.steps.length;

  const initialStepIndex =
    initialPosition.kind === "step" ? initialPosition.stepNumber - 1 : 0;
  const initialPhase: PlayerPhase =
    initialPosition.kind === "welcome"
      ? "welcome"
      : initialPosition.kind === "finish"
        ? "finish"
        : "touring";

  const [phase, setPhase] = useState<PlayerPhase>(initialPhase);
  const [stepIndex, setStepIndex] = useState(initialStepIndex);
  const [completedSteps, setCompletedSteps] = useState<number[]>(() =>
    initialPosition.kind === "step"
      ? Array.from({ length: initialPosition.stepNumber - 1 }, (_, i) => i + 1)
      : initialPosition.kind === "finish"
        ? tour.steps.map((step) => step.number)
        : [],
  );
  const [maxVisited, setMaxVisited] = useState(initialStepIndex);
  const [scene, dispatchScene] = useReducer(
    sceneReducer,
    initialPosition.kind === "step"
      ? sceneStateForStep(initialPosition.stepNumber)
      : initialPosition.kind === "finish"
        ? sceneStateForStep(totalSteps)
        : sceneStateForStep(1),
  );

  const [reducedMotion, setReducedMotion] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  const step = tour.steps[Math.min(Math.max(stepIndex, 0), totalSteps - 1)]!;

  const emitRef = useRef(emit);
  useEffect(() => {
    emitRef.current = emit;
  }, [emit]);

  const track = useCallback(
    (event: DemoEvent) => {
      emitRef.current(event, { postToParent: true });
    },
    [],
  );

  /* ---------------------------------------------------------------- */
  /* URL synchronisation                                              */
  /* ---------------------------------------------------------------- */

  const syncUrl = useCallback((position: DemoPosition) => {
    if (typeof window === "undefined") return;
    const search = buildStepSearch(window.location.search, position);
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${search}${window.location.hash}`,
    );
  }, []);

  /* ---------------------------------------------------------------- */
  /* Navigation                                                        */
  /* ---------------------------------------------------------------- */

  const autoAdvanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearAutoAdvance = () => {
    if (autoAdvanceTimer.current) {
      clearTimeout(autoAdvanceTimer.current);
      autoAdvanceTimer.current = null;
    }
  };
  useEffect(() => clearAutoAdvance, []);

  const goToStep = useCallback(
    (stepNumber: number) => {
      const clamped = Math.min(Math.max(stepNumber, 1), totalSteps);
      clearAutoAdvance();
      setStepIndex(clamped - 1);
      setMaxVisited((current) => Math.max(current, clamped - 1));
      // Revisiting a step replays it: its scene returns to the state the step
      // assumes, and anything it or a later step had completed is cleared.
      setCompletedSteps((current) => current.filter((n) => n < clamped));
      dispatchScene({ type: "hydrate", state: sceneStateForStep(clamped) });
      setPhase((current) => (current === "explore" ? "explore" : "touring"));
      syncUrl({ kind: "step", stepNumber: clamped });
    },
    [syncUrl, totalSteps],
  );

  const isCurrentStepComplete = completedSteps.includes(step.number);

  const next = useCallback(() => {
    if (step.number >= totalSteps) return;
    goToStep(step.number + 1);
  }, [goToStep, step.number, totalSteps]);

  const back = useCallback(() => {
    if (step.number <= 1) return;
    goToStep(step.number - 1);
  }, [goToStep, step.number]);

  const start = useCallback(() => {
    setPhase("touring");
    setStepIndex(0);
    setMaxVisited(0);
    setCompletedSteps([]);
    dispatchScene({ type: "hydrate", state: sceneStateForStep(1) });
    syncUrl({ kind: "step", stepNumber: 1 });
    track({ name: "demo_started", tourId: tour.id, totalSteps });
  }, [syncUrl, totalSteps, tour.id, track]);

  const restart = useCallback(() => {
    clearAutoAdvance();
    setPhase("touring");
    setStepIndex(0);
    setMaxVisited(0);
    setCompletedSteps([]);
    dispatchScene({ type: "reset" });
    dispatchScene({ type: "hydrate", state: sceneStateForStep(1) });
    syncUrl({ kind: "step", stepNumber: 1 });
    track({ name: "demo_restarted", tourId: tour.id, totalSteps });
    track({ name: "demo_started", tourId: tour.id, totalSteps });
  }, [syncUrl, totalSteps, tour.id, track]);

  const finish = useCallback(() => {
    clearAutoAdvance();
    setPhase("finish");
    setCompletedSteps(tour.steps.map((item) => item.number));
    syncUrl({ kind: "finish" });
    track({ name: "demo_completed", tourId: tour.id, totalSteps });
  }, [syncUrl, totalSteps, tour.id, tour.steps, track]);

  const enterExplore = useCallback(() => {
    clearAutoAdvance();
    setPhase("explore");
    track({
      name: "demo_explore_mode_entered",
      tourId: tour.id,
      totalSteps,
      stepNumber: step.number,
      stepId: step.id,
    });
  }, [step.id, step.number, totalSteps, tour.id, track]);

  const resumeTour = useCallback(() => {
    setPhase("touring");
    track({
      name: "demo_tour_resumed",
      tourId: tour.id,
      totalSteps,
      stepNumber: step.number,
      stepId: step.id,
    });
  }, [step.id, step.number, totalSteps, tour.id, track]);

  const trackCta = useCallback(
    (ctaId: string, href: string) => {
      track({ name: "demo_cta_clicked", tourId: tour.id, totalSteps, ctaId, href });
    },
    [totalSteps, tour.id, track],
  );

  /* ---------------------------------------------------------------- */
  /* Required interactions                                             */
  /* ---------------------------------------------------------------- */

  const completeInteraction = useCallback(
    (interactionId: string) => {
      // In explore mode the scene still moves forward, but no callout follows
      // along and nothing is recorded as tour progress.
      const owner = tour.steps.find(
        (candidate) => candidate.requiredInteraction === interactionId,
      );

      if (phase === "explore") {
        if (owner && owner.number < totalSteps) {
          const target = owner.number + 1;
          setStepIndex(target - 1);
          setMaxVisited((current) => Math.max(current, target - 1));
          dispatchScene({ type: "hydrate", state: sceneStateForStep(target) });
          syncUrl({ kind: "step", stepNumber: target });
        }
        return;
      }

      if (phase !== "touring") return;
      if (interactionId !== step.requiredInteraction) return;
      if (completedSteps.includes(step.number)) return;

      setCompletedSteps((current) =>
        current.includes(step.number) ? current : [...current, step.number],
      );
      track({
        name: "demo_step_interaction",
        tourId: tour.id,
        totalSteps,
        stepNumber: step.number,
        stepId: step.id,
        interactionId,
      });

      if (step.advance === "auto") {
        clearAutoAdvance();
        autoAdvanceTimer.current = setTimeout(() => {
          autoAdvanceTimer.current = null;
          if (step.number >= totalSteps) {
            finish();
          } else {
            goToStep(step.number + 1);
          }
        }, AUTO_ADVANCE_MS);
      }
    },
    [
      completedSteps,
      finish,
      goToStep,
      phase,
      step,
      syncUrl,
      totalSteps,
      tour.id,
      tour.steps,
      track,
    ],
  );

  /* ---------------------------------------------------------------- */
  /* Deterministic source ingest (step 2)                              */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (scene.ingestPhase === "scanning") {
      const timer = setTimeout(
        () => dispatchScene({ type: "set-ingest-phase", phase: "reading" }),
        INGEST_SCAN_MS,
      );
      return () => clearTimeout(timer);
    }
    if (scene.ingestPhase === "reading") {
      const timer = setTimeout(
        () => dispatchScene({ type: "set-ingest-phase", phase: "ready" }),
        INGEST_READ_MS,
      );
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [scene.ingestPhase]);

  /* ---------------------------------------------------------------- */
  /* Step view telemetry                                               */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    if (phase !== "touring") return;
    track({
      name: "demo_step_viewed",
      tourId: tour.id,
      totalSteps,
      stepNumber: step.number,
      stepId: step.id,
      stepTitle: step.title,
    });
  }, [phase, step.id, step.number, step.title, totalSteps, tour.id, track]);

  const isSurfaceOpen =
    scene.openFactCitationId !== null ||
    scene.openEvidenceRequirementId !== null ||
    scene.publishDialogOpen;

  const isStepReachable = useCallback(
    (stepNumber: number) => stepNumber <= maxVisited + 1,
    [maxVisited],
  );

  const value = useMemo<DemoContextValue>(
    () => ({
      tour,
      phase,
      stepIndex,
      step,
      totalSteps,
      scene,
      dispatchScene,
      completeInteraction,
      isCurrentStepComplete,
      isStepReachable,
      isSurfaceOpen,
      start,
      enterExplore,
      resumeTour,
      next,
      back,
      goToStep,
      restart,
      finish,
      trackCta,
      embedded,
      reducedMotion,
    }),
    [
      back,
      completeInteraction,
      embedded,
      enterExplore,
      finish,
      goToStep,
      isCurrentStepComplete,
      isStepReachable,
      isSurfaceOpen,
      next,
      phase,
      reducedMotion,
      restart,
      resumeTour,
      scene,
      start,
      step,
      stepIndex,
      totalSteps,
      tour,
      trackCta,
    ],
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}
