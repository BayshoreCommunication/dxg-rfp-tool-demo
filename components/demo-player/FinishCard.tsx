"use client";

import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, RotateCcw, ShieldCheck, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useRef } from "react";

import { RfpilotWordmark } from "@/components/ui/Logo";
import WaitlistForm from "@/components/ui/WaitlistForm";
import { useFocusTrap } from "@/lib/use-focus-trap";
import { useDemo } from "./DemoStore";

export default function FinishCard() {
  const { tour, restart, enterExplore, trackCta, embedded, reducedMotion, totalSteps } =
    useDemo();
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement>(null);
  // Dismissing the summary returns to the product, it does not leave the demo.
  // Routing away on close meant a reader who wanted another look at the
  // recommendation behind the card had no way back to it.
  const closeFinish = useCallback(() => {
    enterExplore();
  }, [enterExplore]);
  const leaveDemo = useCallback(() => {
    router.push("/");
  }, [router]);
  useFocusTrap(dialogRef, true, closeFinish);

  return (
    <div
      data-testid="finish-overlay"
      className="absolute inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-navy/50 p-2 backdrop-blur-[2px] sm:p-4"
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="demo-finish-title"
        data-testid="finish-card"
        tabIndex={-1}
        initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.28, ease: "easeOut" }}
        className="demo-scrollbar relative my-auto max-h-full w-full max-w-2xl overflow-y-auto overscroll-contain rounded-3xl border border-gray-border bg-white text-left shadow-[0_30px_80px_-30px_rgba(34,38,40,0.55)]"
      >
        <button
          type="button"
          onClick={closeFinish}
          aria-label="Close tour summary and keep exploring the product"
          title="Close"
          data-testid="finish-close"
          className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-xl border border-gray-border bg-white text-gray transition-colors hover:bg-gray-panel sm:right-5 sm:top-5"
        >
          <X size={18} aria-hidden />
        </button>

        <div className="px-5 pb-5 pt-5 sm:px-8 sm:pb-7 sm:pt-7">
          <div className="flex flex-wrap items-center justify-between gap-3 pr-12">
            <RfpilotWordmark />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand-muted px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wide text-brand-deep sm:px-3 sm:text-[11px]">
              <CheckCircle2 size={14} strokeWidth={2.5} aria-hidden />
              Tour complete{" "}
              <span className="hidden sm:inline">
                · {totalSteps} of {totalSteps}
              </span>
            </span>
          </div>

          <h1
            id="demo-finish-title"
            className="mt-4 max-w-xl text-[26px] font-extrabold leading-[1.12] tracking-tight text-navy sm:mt-6 sm:text-[34px]"
          >
            {tour.finish.title}
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-[1.65] text-gray sm:mt-3 sm:text-[15px] sm:leading-6">
            {tour.finish.body}
          </p>

          <section
            aria-labelledby="finish-waitlist-title"
            className="mt-4 rounded-2xl border border-brand/20 bg-brand-muted/60 p-4 sm:mt-6 sm:p-5"
          >
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-deep">
                  Early access
                </p>
                <h2 id="finish-waitlist-title" className="mt-1 text-base font-extrabold text-navy sm:text-lg">
                  Bring this workflow to your next RFP
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-soft">
                <ShieldCheck size={14} className="text-brand-deep" aria-hidden />
                Product updates only
              </span>
            </div>
            <WaitlistForm
              source="tour-finish"
              showPrivacy={false}
              onJoined={() => trackCta("join_waitlist", "waitlist-form")}
            />
          </section>
        </div>

        <div className="flex flex-col gap-3 border-t border-gray-border bg-gray-panel/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-8">
          <div className="max-w-none sm:max-w-[250px]">
            <p className="text-[11px] leading-[1.55] text-gray-soft sm:text-xs sm:leading-5">
              Sample data only. RFPilot supports your review—it never selects or awards a
              vendor.
            </p>
            {embedded ? null : (
              <button
                type="button"
                onClick={leaveDemo}
                data-testid="finish-leave"
                className="mt-1.5 text-[11px] font-bold text-gray-soft underline underline-offset-2 hover:text-brand-deep sm:text-xs"
              >
                Leave the demo
              </button>
            )}
          </div>
          <div className="grid w-full grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:flex sm:w-auto sm:flex-nowrap sm:items-center">
            <button
              type="button"
              onClick={restart}
              data-testid="finish-restart"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-gray-border bg-white px-4 text-xs font-extrabold text-navy transition-colors hover:bg-gray-panel sm:w-auto"
            >
              <RotateCcw size={14} aria-hidden />
              {tour.finish.secondaryCta}
            </button>
            <button
              type="button"
              onClick={() => {
                trackCta("explore_product_demo", "explore-mode");
                enterExplore();
              }}
              data-testid="finish-explore"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-navy px-4 text-xs font-extrabold text-white transition-colors hover:bg-[#15191b] sm:w-auto"
            >
              <span className="sm:hidden">Explore product</span>
              <span className="hidden sm:inline">{tour.finish.tertiaryCta}</span>
              <ArrowRight size={14} aria-hidden />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
