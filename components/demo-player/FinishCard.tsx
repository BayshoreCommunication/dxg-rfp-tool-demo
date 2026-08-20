"use client";

import { motion } from "framer-motion";
import { CalendarCheck, Compass, RotateCcw } from "lucide-react";

import { RfpilotWordmark } from "@/components/ui/Logo";
import { BOOKING_URL } from "@/lib/config";
import { useDemo } from "./DemoStore";

export default function FinishCard() {
  const { tour, restart, enterExplore, trackCta, reducedMotion } = useDemo();

  return (
    <div className="absolute inset-0 z-50 grid place-items-center overflow-y-auto bg-navy/50 p-4 backdrop-blur-[2px]">
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-finish-title"
        data-testid="finish-card"
        initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.28, ease: "easeOut" }}
        className="w-full max-w-xl rounded-3xl border border-gray-border bg-white p-6 text-center shadow-[0_30px_80px_-30px_rgba(34,38,40,0.55)] sm:p-8"
      >
        <RfpilotWordmark className="justify-center" />

        <h1
          id="demo-finish-title"
          className="mt-5 text-2xl font-extrabold leading-tight text-navy sm:text-[28px]"
        >
          {tour.finish.title}
        </h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-gray sm:text-[15px]">
          {tour.finish.body}
        </p>

        <div className="mt-6 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
          <a
            href={BOOKING_URL}
            data-testid="finish-book-demo"
            onClick={() => trackCta("book_demo", BOOKING_URL)}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-deep px-6 text-sm font-extrabold text-white transition-colors hover:bg-[#005882] sm:w-auto"
          >
            <CalendarCheck size={16} aria-hidden />
            {tour.finish.primaryCta}
          </a>
          <button
            type="button"
            onClick={restart}
            data-testid="finish-restart"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-gray-border bg-white px-5 text-sm font-extrabold text-navy transition-colors hover:bg-gray-panel sm:w-auto"
          >
            <RotateCcw size={16} aria-hidden />
            {tour.finish.secondaryCta}
          </button>
        </div>

        <div className="mt-5 border-t border-gray-border pt-4">
          <button
            type="button"
            onClick={() => {
              trackCta("explore_product_demo", "explore-mode");
              enterExplore();
            }}
            data-testid="finish-explore"
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-deep hover:underline"
          >
            <Compass size={15} aria-hidden />
            {tour.finish.tertiaryCta}
          </button>
        </div>

        <p className="mt-4 text-xs leading-5 text-gray-soft">
          Every organization, person, venue, and price in this demo is fictional.
          RFPilot never selects or awards a vendor on its own.
        </p>
      </motion.div>
    </div>
  );
}
