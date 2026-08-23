"use client";

import { useLayoutEffect, useRef, useState } from "react";

export type AnchorRect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

const same = (a: AnchorRect | null, b: AnchorRect | null) => {
  if (a === null || b === null) return a === b;
  return (
    Math.abs(a.top - b.top) < 0.5 &&
    Math.abs(a.left - b.left) < 0.5 &&
    Math.abs(a.width - b.width) < 0.5 &&
    Math.abs(a.height - b.height) < 0.5
  );
};

export const anchorSelector = (anchorId: string) =>
  `[data-demo-anchor="${anchorId}"]`;

/**
 * Track the viewport rectangle of the element carrying
 * `data-demo-anchor="<anchorId>"`.
 *
 * A measure-on-frame loop keeps the spotlight and callout glued to the target
 * through scrolling, resizing, font loading, and scene transitions — cases a
 * one-shot measurement or a resize listener alone would miss. Nothing is set
 * unless the rectangle actually moved, so re-renders stay rare.
 */
export function useAnchorRect(
  anchorId: string | null,
  active: boolean,
): AnchorRect | null {
  const [rect, setRect] = useState<AnchorRect | null>(null);
  // Mirrors the committed value so a re-run of the effect (a new anchor id)
  // starts from what is actually on screen rather than from null.
  const committed = useRef<AnchorRect | null>(null);

  useLayoutEffect(() => {
    let frame = 0;
    let cachedElement: HTMLElement | null = null;
    // Frames to skip between measurements once the rectangle has settled.
    // Measuring forces layout, so holding full rate while the reader is simply
    // reading a step is pure cost — it made scene transitions visibly sluggish.
    let stride = 1;
    let sinceMeasure = 0;
    let stableFrames = 0;
    committed.current = null;

    /** Any real movement should restore full-rate tracking immediately. */
    const wake = () => {
      stride = 1;
      stableFrames = 0;
      sinceMeasure = 0;
    };

    const measure = () => {
      frame = window.requestAnimationFrame(measure);

      if (sinceMeasure > 0) {
        sinceMeasure -= 1;
        return;
      }
      sinceMeasure = stride - 1;

      // Responsive scenes render the same anchor twice — once for the desktop
      // table, once for the stacked mobile card — so take the first candidate
      // that is actually laid out. A zero-sized box means hidden or detached,
      // and is treated as "no anchor" rather than spotlighting the corner.
      // The element is cached because the query is the expensive half; it is
      // re-resolved only once it leaves the document.
      if (!cachedElement || !cachedElement.isConnected) {
        cachedElement = active && anchorId ? visibleAnchor(anchorId) : null;
      }
      const element = active && anchorId ? cachedElement : null;
      const next: AnchorRect | null = element
        ? (() => {
            const box = element.getBoundingClientRect();
            return {
              top: box.top,
              left: box.left,
              width: box.width,
              height: box.height,
            };
          })()
        : null;

      if (same(committed.current, next)) {
        stableFrames += 1;
        // ~0.5s of stillness, then measure roughly ten times a second.
        if (stableFrames > 30) stride = 6;
        return;
      }

      committed.current = next;
      setRect(next);
      wake();
    };

    measure();
    window.addEventListener("scroll", wake, true);
    window.addEventListener("resize", wake);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", wake, true);
      window.removeEventListener("resize", wake);
    };
  }, [anchorId, active]);

  return rect;
}

/** First laid-out element carrying the given anchor id, if any. */
export function visibleAnchor(anchorId: string): HTMLElement | null {
  const candidates = document.querySelectorAll<HTMLElement>(anchorSelector(anchorId));
  for (const candidate of candidates) {
    const box = candidate.getBoundingClientRect();
    if (box.width > 0 && box.height > 0) return candidate;
  }
  return null;
}

function verticalScroller(element: HTMLElement): HTMLElement | null {
  let parent = element.parentElement;
  while (parent && parent !== document.body) {
    const overflowY = window.getComputedStyle(parent).overflowY;
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      parent.scrollHeight > parent.clientHeight
    ) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return null;
}

/**
 * Bring an anchor into view when a step first points at it.
 *
 * `block` is chosen by the caller: centring reads best beside an anchored
 * callout, while a bottom-sheet callout needs the target nearer the top of the
 * scroll area so the sheet cannot sit over it.
 */
export function scrollAnchorIntoView(
  anchorId: string,
  smooth: boolean,
  block: ScrollLogicalPosition = "center",
): boolean {
  const element = visibleAnchor(anchorId);
  if (!element) return false;

  const scroller = verticalScroller(element);
  if (scroller) {
    const elementBox = element.getBoundingClientRect();
    const scrollerBox = scroller.getBoundingClientRect();
    const elementTop = elementBox.top - scrollerBox.top + scroller.scrollTop;
    const targetTop =
      block === "start"
        ? elementTop - 16
        : elementTop - (scroller.clientHeight - elementBox.height) / 2;
    scroller.scrollTo({
      top: Math.max(0, Math.min(targetTop, scroller.scrollHeight - scroller.clientHeight)),
      behavior: smooth ? "smooth" : "auto",
    });
  } else {
    element.scrollIntoView({
      behavior: smooth ? "smooth" : "auto",
      block,
      inline: "nearest",
    });
  }
  return true;
}
