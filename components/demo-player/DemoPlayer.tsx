"use client";

import { useEffect, useRef } from "react";
import { Compass } from "lucide-react";

import SceneRouter from "@/components/scenes/SceneRouter";
import { resolveStepText } from "@/data/tours";
import BrowserFrame from "./BrowserFrame";
import { useDemo } from "./DemoStore";
import FinishCard from "./FinishCard";
import PlayerControls from "./PlayerControls";
import TourOverlay from "./TourOverlay";
import WelcomeCard from "./WelcomeCard";

const isTypingTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return (
    tag === "input" ||
    tag === "textarea" ||
    tag === "select" ||
    target.isContentEditable
  );
};

export default function DemoPlayer() {
  const {
    phase,
    step,
    scene,
    totalSteps,
    isCurrentStepComplete,
    isSurfaceOpen,
    next,
    back,
    finish,
    resumeTour,
    embedded,
  } = useDemo();

  const stageRef = useRef<HTMLDivElement>(null);
  const resumeBannerRef = useRef<HTMLButtonElement>(null);
  const modalPhase = phase === "welcome" || phase === "finish";

  useEffect(() => {
    if (phase !== "explore") return undefined;
    const focusTimer = window.setTimeout(() => resumeBannerRef.current?.focus(), 0);
    return () => window.clearTimeout(focusTimer);
  }, [phase]);

  // Arrow-key navigation, deliberately inert while typing or while a drawer or
  // modal owns the foreground (Escape belongs to those surfaces).
  useEffect(() => {
    if (phase !== "touring") return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || isTypingTarget(event.target) || isSurfaceOpen) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === "ArrowRight") {
        if (!isCurrentStepComplete) return;
        event.preventDefault();
        if (step.number >= totalSteps) finish();
        else next();
      }

      if (event.key === "ArrowLeft") {
        if (step.number <= 1) return;
        event.preventDefault();
        back();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    back,
    finish,
    isCurrentStepComplete,
    isSurfaceOpen,
    next,
    phase,
    step.number,
    totalSteps,
  ]);

  return (
    <div className="flex h-dvh min-h-0 flex-col bg-gray-shell">
      {embedded ? null : <BrowserFrame />}

      <main
        ref={stageRef}
        data-testid="demo-stage"
        aria-label="RFPilot product demo"
        className="relative min-h-0 flex-1 overflow-hidden bg-white"
      >
        {phase === "touring" ? (
          <p className="sr-only" aria-live="polite" aria-atomic="true">
            Step {step.number} of {totalSteps}: {step.title}. {resolveStepText(
              step.actionHint,
              scene,
              isCurrentStepComplete,
            )}
          </p>
        ) : null}

        <div
          className="h-full min-h-0"
          aria-hidden={modalPhase || undefined}
          inert={modalPhase || undefined}
        >
          <SceneRouter />
        </div>

        {phase === "explore" ? (
          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex justify-center p-3">
            <button
              ref={resumeBannerRef}
              type="button"
              onClick={resumeTour}
              data-testid="resume-tour-banner"
              className="pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full border border-brand bg-white px-4 py-2 text-xs font-extrabold text-brand-deep shadow-[0_10px_30px_-14px_rgba(34,38,40,0.5)] transition-colors hover:bg-brand-tint"
            >
              <Compass size={14} aria-hidden />
              Exploring on your own · Resume tour
            </button>
          </div>
        ) : null}

        <TourOverlay stageRef={stageRef} />

        {phase === "welcome" ? <WelcomeCard /> : null}
        {phase === "finish" ? <FinishCard /> : null}
      </main>

      <PlayerControls />
    </div>
  );
}
