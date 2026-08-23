"use client";

import { motion } from "framer-motion";
import { Compass, Play, X } from "lucide-react";
import { useRef, useSyncExternalStore } from "react";

import { RfpilotWordmark } from "@/components/ui/Logo";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { useDemo } from "./DemoStore";

const subscribeToHydration = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export default function WelcomeCard() {
  const { tour, start, enterExplore, reducedMotion } = useDemo();
  const hydrated = useSyncExternalStore(
    subscribeToHydration,
    clientSnapshot,
    serverSnapshot,
  );
  const dialogRef = useRef<HTMLDivElement>(null);
  useFocusTrap(dialogRef, hydrated, enterExplore);

  return (
    <div
      data-testid="welcome-overlay"
      className="absolute inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-navy/45 p-4 backdrop-blur-[2px]"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) enterExplore();
      }}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-busy={!hydrated}
        aria-labelledby="demo-welcome-title"
        data-testid="welcome-card"
        tabIndex={-1}
        initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.28, ease: "easeOut" }}
        className="demo-scrollbar relative my-auto max-h-full w-full max-w-lg overflow-y-auto overscroll-contain rounded-3xl border border-gray-border bg-white p-6 text-center shadow-[0_30px_80px_-30px_rgba(34,38,40,0.55)] sm:p-8"
      >
        <button
          type="button"
          onClick={enterExplore}
          disabled={!hydrated}
          aria-label="Close welcome and explore the product"
          data-testid="close-welcome"
          className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-xl border border-gray-border bg-white text-gray transition-colors hover:bg-gray-panel disabled:cursor-wait disabled:opacity-60 sm:right-4 sm:top-4"
        >
          <X size={18} aria-hidden />
        </button>

        <RfpilotWordmark className="justify-center" />

        <h1
          id="demo-welcome-title"
          className="mt-5 text-2xl font-extrabold leading-tight text-navy sm:text-[28px]"
        >
          {tour.welcome.title}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray sm:text-[15px]">
          {tour.welcome.body}
        </p>

        <div className="mt-6 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={start}
            disabled={!hydrated}
            data-testid="start-tour"
            autoFocus
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-deep px-6 text-sm font-extrabold text-white transition-colors hover:bg-[#005882] disabled:cursor-wait disabled:opacity-60 sm:w-auto"
          >
            <Play size={16} aria-hidden />
            {tour.welcome.primaryCta}
          </button>
          <button
            type="button"
            onClick={enterExplore}
            disabled={!hydrated}
            data-testid="explore-on-my-own"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-gray-border bg-white px-5 text-sm font-extrabold text-navy transition-colors hover:bg-gray-panel disabled:cursor-wait disabled:opacity-60 sm:w-auto"
          >
            <Compass size={16} aria-hidden />
            {tour.welcome.secondaryCta}
          </button>
        </div>

        {/*
          `text-gray` rather than `text-gray-soft`: this line sits on the card's
          tinted panel rather than on white, where the softer token lands just
          under the 4.5:1 contrast minimum.
        */}
        <p className="mt-5 text-xs text-gray">
          {tour.steps.length} steps · 5–7 minutes · sample data only
        </p>
      </motion.div>
    </div>
  );
}
