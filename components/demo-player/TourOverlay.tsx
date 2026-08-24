"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Compass, Hand } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

import { cn } from "@/lib/cn";
import { resolveStepText } from "@/data/tours";
import { useDemo } from "./DemoStore";
import { scrollAnchorIntoView, useAnchorRect, visibleAnchor } from "./useAnchorRect";

const CALLOUT_WIDTH = 348;
const GAP = 14;
const MARGIN = 14;
const SHEET_BOTTOM_INSET = 8;
const MIN_SHEET_HEIGHT = 96;
const MOBILE_BREAKPOINT = 768;
const COMPACT_STAGE_HEIGHT = 480;

type Placement = "top" | "bottom" | "left" | "right" | "sheet" | "docked";

type Box = { top: number; left: number; width: number; height: number };

function computePlacement(
  anchor: Box,
  stage: { width: number; height: number },
  calloutHeight: number,
): { placement: Placement; top: number; left: number } {
  const below = stage.height - (anchor.top + anchor.height) - GAP;
  const above = anchor.top - GAP;
  const right = stage.width - (anchor.left + anchor.width) - GAP;
  const left = anchor.left - GAP;

  const clampX = (value: number) =>
    Math.min(Math.max(value, MARGIN), Math.max(MARGIN, stage.width - CALLOUT_WIDTH - MARGIN));
  const clampY = (value: number) =>
    Math.min(Math.max(value, MARGIN), Math.max(MARGIN, stage.height - calloutHeight - MARGIN));

  const centeredX = clampX(anchor.left + anchor.width / 2 - CALLOUT_WIDTH / 2);
  const centeredY = clampY(anchor.top + anchor.height / 2 - calloutHeight / 2);

  if (below >= calloutHeight + MARGIN) {
    return { placement: "bottom", top: anchor.top + anchor.height + GAP, left: centeredX };
  }
  if (above >= calloutHeight + MARGIN) {
    return { placement: "top", top: anchor.top - GAP - calloutHeight, left: centeredX };
  }
  if (right >= CALLOUT_WIDTH + MARGIN) {
    return { placement: "right", top: centeredY, left: anchor.left + anchor.width + GAP };
  }
  if (left >= CALLOUT_WIDTH + MARGIN) {
    return { placement: "left", top: centeredY, left: anchor.left - GAP - CALLOUT_WIDTH };
  }
  // Nothing fits beside the target: dock the callout to whichever end of the
  // stage keeps the target visible.
  const dockBelow = below >= above;
  return {
    placement: dockBelow ? "bottom" : "top",
    top: dockBelow
      ? Math.max(stage.height - calloutHeight - MARGIN, MARGIN)
      : MARGIN,
    left: centeredX,
  };
}

export default function TourOverlay({
  stageRef,
}: {
  stageRef: RefObject<HTMLElement | null>;
}) {
  const {
    step,
    phase,
    scene,
    isCurrentStepComplete,
    isSurfaceOpen,
    totalSteps,
    reducedMotion,
    enterExplore,
    embedded,
  } = useDemo();

  const active = phase === "touring";
  const anchorId = step.anchor(scene);
  const anchorRect = useAnchorRect(active && !isSurfaceOpen ? anchorId : null, true);

  const calloutRef = useRef<HTMLDivElement>(null);
  const [calloutHeight, setCalloutHeight] = useState(210);
  const [stageBox, setStageBox] = useState<Box | null>(null);
  const [isNarrow, setIsNarrow] = useState(false);
  const [readyAnchorKey, setReadyAnchorKey] = useState<string | null>(null);
  const anchorKey = `${anchorId}:${isNarrow ? "narrow" : "wide"}`;

  // Keep the stage box and breakpoint in sync with layout changes.
  //
  // The stage only moves when the window resizes, the page scrolls, or the
  // element itself is resized, so it is observed rather than polled. An
  // unconditional animation-frame loop here forced a layout on every frame for
  // the entire length of the tour, on top of the anchor loop doing the same.
  useLayoutEffect(() => {
    if (!active) return;

    let element: HTMLElement | null = null;

    const measure = () => {
      if (!element) return;
      const box = element.getBoundingClientRect();
      setStageBox((current) =>
        current &&
        Math.abs(current.top - box.top) < 0.5 &&
        Math.abs(current.left - box.left) < 0.5 &&
        Math.abs(current.width - box.width) < 0.5 &&
        Math.abs(current.height - box.height) < 0.5
          ? current
          : { top: box.top, left: box.left, width: box.width, height: box.height },
      );
      setIsNarrow(box.width < MOBILE_BREAKPOINT || box.height < COMPACT_STAGE_HEIGHT);
    };

    const observer = new ResizeObserver(measure);

    // The stage ref can still be empty on the first effect run, and scene swaps
    // or font loading can shift the stage a frame or two after mount — neither
    // of which the observer or a scroll event reports. Poll briefly to acquire
    // and settle, then hand tracking over to the observer and listeners.
    let settle = 0;
    let settleFrames = 20;
    const settleLoop = () => {
      if (!element && stageRef.current) {
        element = stageRef.current;
        observer.observe(element);
      }
      measure();
      settleFrames -= 1;
      if (settleFrames > 0) settle = window.requestAnimationFrame(settleLoop);
    };
    settleLoop();

    window.addEventListener("scroll", measure, true);
    window.addEventListener("resize", measure);

    // Backstop for the cases the observer cannot see: the stage moving without
    // changing size, because something above it reflowed. Four checks a second
    // costs nothing next to the per-frame loop this replaced, and keeps the
    // callout from being positioned against a stale stage.
    const backstop = window.setInterval(measure, 250);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener("resize", measure);
      window.cancelAnimationFrame(settle);
      window.clearInterval(backstop);
    };
  }, [active, stageRef, step.id]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!active || !stage) return;

    stage.toggleAttribute("data-tour-compact", isNarrow);
    return () => stage.removeAttribute("data-tour-compact");
  }, [active, isNarrow, stageRef]);

  useLayoutEffect(() => {
    const element = calloutRef.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      setCalloutHeight(element.offsetHeight || 210);
    });
    observer.observe(element);
    setCalloutHeight(element.offsetHeight || 210);
    return () => observer.disconnect();
  }, [step.id, isSurfaceOpen, isCurrentStepComplete, readyAnchorKey]);

  // A scene can render after the step changes, and responsive scenes can carry
  // two copies of an anchor. Retry until the laid-out target is in the product
  // viewport and its position has settled before revealing the tour chrome.
  useEffect(() => {
    if (!active || isSurfaceOpen || !stageBox) return;

    let frame = 0;
    let cancelled = false;
    let requestedScroll = false;
    let stableFrames = 0;
    let previousTop: number | null = null;
    const startedAt = performance.now();
    let fallback = 0;
    const markReady = () => {
      if (cancelled) return;
      window.clearTimeout(fallback);
      setReadyAnchorKey(anchorKey);
    };
    const prepare = () => {
      if (cancelled) return;
      // Non-visual renderers such as jsdom have no layout viewport. Dock the
      // callout immediately there instead of waiting for geometry that cannot
      // exist; real browser stages always have measurable dimensions.
      if (stageBox.width === 0 && stageBox.height === 0) {
        markReady();
        return;
      }
      const element = visibleAnchor(anchorId);
      if (!element) {
        if (performance.now() - startedAt > 1600) {
          markReady();
          return;
        }
        frame = window.requestAnimationFrame(prepare);
        return;
      }

      if (!requestedScroll) {
        requestedScroll = scrollAnchorIntoView(
          anchorId,
          !reducedMotion,
          isNarrow ? "start" : "center",
        );
      }

      const box = element.getBoundingClientRect();
      const stageBottom = stageBox.top + stageBox.height;
      const insideStage = box.bottom > stageBox.top + 8 && box.top < stageBottom - 8;
      const stable = previousTop !== null && Math.abs(previousTop - box.top) < 0.75;
      stableFrames = insideStage && stable ? stableFrames + 1 : 0;
      previousTop = box.top;

      if (stableFrames >= 2 || performance.now() - startedAt > 1600) {
        markReady();
        return;
      }
      frame = window.requestAnimationFrame(prepare);
    };

    // Offscreen iframes can have animation frames throttled by the browser.
    // A timer guarantees the embed still becomes usable; geometry tracking
    // catches up automatically when the frame becomes visible.
    fallback = window.setTimeout(markReady, 1800);
    prepare();
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      window.clearTimeout(fallback);
    };
  }, [active, anchorId, anchorKey, isNarrow, isSurfaceOpen, reducedMotion, stageBox]);

  const embedHasInitialGeometry = embedded && anchorRect !== null;
  if (
    !active ||
    !stageBox ||
    isSurfaceOpen ||
    (readyAnchorKey !== anchorKey && !embedHasInitialGeometry)
  ) {
    return null;
  }

  const relativeAnchor: Box | null = anchorRect
    ? {
        top: anchorRect.top - stageBox.top,
        left: anchorRect.left - stageBox.left,
        width: anchorRect.width,
        height: anchorRect.height,
      }
    : null;

  const anchorIntersectsStage =
    relativeAnchor !== null &&
    relativeAnchor.top + relativeAnchor.height > 0 &&
    relativeAnchor.top < stageBox.height;
  const docked = !anchorIntersectsStage;
  const defaultSheetMaxHeight = Math.max(
    MIN_SHEET_HEIGHT,
    Math.floor(stageBox.height * 0.42),
  );
  const collisionSafeSheetHeight = relativeAnchor
    ? Math.floor(
        stageBox.height -
          SHEET_BOTTOM_INSET -
          GAP -
          (relativeAnchor.top + relativeAnchor.height),
      )
    : defaultSheetMaxHeight;
  // A short landscape viewport is compact, but it can still have enough room
  // beside a tall target. Use that side space for large cards; compact controls
  // keep the sheet layout even if product scrolling moves them vertically.
  const sheet =
    !docked &&
    (stageBox.width < MOBILE_BREAKPOINT ||
      (isNarrow &&
        relativeAnchor !== null &&
        relativeAnchor.height <= MIN_SHEET_HEIGHT));

  const position =
    relativeAnchor && !docked && !sheet
      ? computePlacement(
          relativeAnchor,
          { width: stageBox.width, height: stageBox.height },
          calloutHeight,
        )
      : null;

  const body = resolveStepText(step.body, scene, isCurrentStepComplete);
  const actionHint = resolveStepText(step.actionHint, scene, isCurrentStepComplete);

  const sheetMaxHeight = Math.max(
    MIN_SHEET_HEIGHT,
    Math.min(defaultSheetMaxHeight, collisionSafeSheetHeight),
  );

  const calloutStyle: React.CSSProperties =
    position !== null
      ? { top: position.top, left: position.left, width: CALLOUT_WIDTH }
      : sheet
        ? { maxHeight: `${sheetMaxHeight}px` }
        : {};

  const transition = reducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 420, damping: 34, mass: 0.8 };

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      {/* Spotlight: a clear hole with a dimmed surround. Pointer events pass
          straight through so the highlighted control stays clickable. */}
      <AnimatePresence>
        {relativeAnchor && !docked ? (
          // Keyed by anchor so each step mounts its spotlight already sitting on
          // the target. Sharing one key across steps made the box spring across
          // the stage from wherever the previous target was — and, on the very
          // first step, from the top-left corner, which read as a stray empty
          // box rather than a highlight.
          <motion.div
            key={`spotlight-${anchorKey}`}
            aria-hidden
            initial={{
              opacity: 0,
              top: relativeAnchor.top - 6,
              left: relativeAnchor.left - 6,
              width: relativeAnchor.width + 12,
              height: relativeAnchor.height + 12,
            }}
            animate={{
              opacity: 1,
              top: relativeAnchor.top - 6,
              left: relativeAnchor.left - 6,
              width: relativeAnchor.width + 12,
              height: relativeAnchor.height + 12,
            }}
            exit={{ opacity: 0 }}
            transition={transition}
            className="demo-spotlight demo-spotlight-pulse pointer-events-none absolute rounded-xl"
          />
        ) : (
          <motion.div
            key="scrim"
            aria-hidden
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: docked && !isSurfaceOpen ? 1 : 0 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 bg-navy/45"
          />
        )}
      </AnimatePresence>

      {/* Callout */}
      <motion.div
        key={`callout-${step.id}`}
        ref={calloutRef}
        role="region"
        aria-label={`Tour step ${step.number} of ${totalSteps}: ${step.title}`}
        data-testid="tour-callout"
        data-placement={sheet ? "sheet" : docked ? "docked" : position?.placement}
        tabIndex={sheet ? 0 : undefined}
        initial={reducedMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.22, ease: "easeOut" }}
        style={calloutStyle}
        className={cn(
          "demo-scrollbar pointer-events-auto max-h-[calc(100%-1.5rem)] overflow-y-auto rounded-2xl border border-gray-border bg-white p-4 shadow-[0_18px_45px_-18px_rgba(34,38,40,0.45)]",
          sheet
            ? "absolute inset-x-2 bottom-2 z-50"
            : docked
              ? "absolute inset-x-2 bottom-2 z-50 md:inset-x-auto md:bottom-3 md:left-4 md:w-[348px]"
              : "absolute z-50",
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-brand-deep">
            {step.eyebrow}
          </p>
          <span className="shrink-0 rounded-full bg-gray-panel px-2 py-0.5 text-[11px] font-bold text-gray">
            {step.number} of {totalSteps}
          </span>
        </div>

        <h2 className="mt-2 text-base font-extrabold leading-snug text-navy">
          {step.title}
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-gray">{body}</p>

        <div
          aria-live="polite"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-border pt-3"
        >
          {step.requiredInteraction === null ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-navy">
              <Compass size={14} strokeWidth={2.5} aria-hidden />
              {actionHint}
            </span>
          ) : isCurrentStepComplete ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-deep">
              <Check size={14} strokeWidth={3} aria-hidden />
              Done
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-navy">
              <Hand size={14} strokeWidth={2.5} aria-hidden />
              {actionHint}
            </span>
          )}

        </div>

        {step.number === 1 && !isCurrentStepComplete ? (
          <button
            type="button"
            onClick={enterExplore}
            className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-xs font-bold text-gray-soft underline underline-offset-2 hover:text-brand-deep"
          >
            <Compass size={13} aria-hidden />
            Explore on my own
          </button>
        ) : null}
      </motion.div>
    </div>
  );
}
