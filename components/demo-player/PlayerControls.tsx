"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Compass, RotateCcw, X } from "lucide-react";

import { cn } from "@/lib/cn";
import { resolveStepText } from "@/data/tours";
import { useDemo } from "./DemoStore";

export default function PlayerControls() {
  const {
    tour,
    step,
    scene,
    phase,
    totalSteps,
    isCurrentStepComplete,
    isSurfaceOpen,
    isStepReachable,
    next,
    back,
    goToStep,
    restart,
    finish,
    enterExplore,
    resumeTour,
    embedded,
  } = useDemo();

  const touring = phase === "touring";
  const isLastStep = step.number === totalSteps;
  const canGoNext = touring && isCurrentStepComplete && !isSurfaceOpen;

  return (
    <footer
      className="z-20 shrink-0 border-t border-gray-border bg-white px-2 py-2 sm:px-4"
      aria-label="Demo player controls"
    >
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-2 sm:gap-4">
        <div className="hidden min-w-0 flex-1 items-center gap-2 sm:flex">
          <p className="truncate text-xs font-extrabold text-navy sm:text-sm">
            {tour.subtitle}
          </p>
          <span className="hidden shrink-0 rounded-full bg-brand-muted px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-brand-deep sm:inline">
            Interactive demo
          </span>
        </div>

        <div className="flex shrink-0 items-center justify-center gap-2">
          <button
            type="button"
            onClick={back}
            disabled={step.number <= 1}
            aria-label="Previous step"
            className="grid h-9 w-9 place-items-center rounded-xl border border-gray-border bg-white text-navy transition-colors hover:bg-gray-panel disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={17} aria-hidden />
          </button>

          <div className="flex items-center gap-2">
            <p
              className="min-w-[52px] text-center text-xs font-extrabold text-navy"
              aria-live="polite"
            >
              <span className="sr-only">Step </span>
              {step.number} of {totalSteps}
            </p>
            <ol className="hidden items-center gap-1 md:flex" aria-label="Tour steps">
              {tour.steps.map((item) => {
                const reachable = isStepReachable(item.number);
                const current = item.number === step.number;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => goToStep(item.number)}
                      disabled={!reachable}
                      aria-current={current ? "step" : undefined}
                      aria-label={`Step ${item.number}: ${item.title}`}
                      title={`${item.number}. ${item.title}`}
                      className={cn(
                        "h-2 rounded-full transition-all",
                        current
                          ? "w-6 bg-brand-deep"
                          : reachable
                            ? "w-2 bg-brand/40 hover:bg-brand"
                            : "w-2 cursor-not-allowed bg-gray-border",
                      )}
                    />
                  </li>
                );
              })}
            </ol>
          </div>

          <button
            type="button"
            onClick={isLastStep ? finish : next}
            disabled={!canGoNext}
            data-testid="player-next"
            aria-label={isLastStep ? "Finish tour" : "Next step"}
            aria-describedby={!canGoNext && touring ? "player-next-hint" : undefined}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-deep px-3.5 text-xs font-extrabold text-white transition-colors hover:bg-[#005882] disabled:cursor-not-allowed disabled:bg-gray-border disabled:text-gray"
          >
            {isLastStep ? "Finish" : "Next"}
            <ChevronRight size={16} aria-hidden />
          </button>
          {!canGoNext && touring ? (
            <p id="player-next-hint" className="sr-only">
              {isSurfaceOpen
                ? "Close the open panel to continue."
                : `Complete the highlighted action to continue: ${resolveStepText(
                    step.actionHint,
                    scene,
                    isCurrentStepComplete,
                  )}.`}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:flex-1 sm:justify-end">
          {phase === "explore" ? (
            <button
              type="button"
              onClick={resumeTour}
              data-testid="resume-tour"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-brand bg-brand-muted px-3 text-xs font-extrabold text-brand-deep transition-colors hover:bg-brand-tint"
            >
              <Compass size={15} aria-hidden />
              Resume tour
            </button>
          ) : (
            <button
              type="button"
              onClick={enterExplore}
              data-testid="explore-mode"
              className="hidden h-9 items-center gap-1.5 rounded-xl border border-gray-border bg-white px-3 text-xs font-extrabold text-navy transition-colors hover:bg-gray-panel sm:inline-flex"
            >
              <Compass size={15} aria-hidden />
              Explore
            </button>
          )}

          <button
            type="button"
            onClick={restart}
            data-testid="player-restart"
            aria-label="Restart tour"
            title="Restart tour"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-gray-border bg-white px-3 text-xs font-extrabold text-navy transition-colors hover:bg-gray-panel"
          >
            <RotateCcw size={15} aria-hidden />
            <span className="hidden sm:inline">Restart</span>
          </button>

          {embedded ? null : (
            <Link
              href="/"
              aria-label="Close the demo and return to the demo center"
              className="grid h-9 w-9 place-items-center rounded-xl border border-gray-border bg-white text-gray transition-colors hover:bg-gray-panel"
            >
              <X size={16} aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
