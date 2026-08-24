"use client";

import { FormEvent, type ReactNode, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Check,
  FileText,
  MousePointer2,
  Paperclip,
  Quote,
  Send,
} from "lucide-react";

import StatusChip from "@/components/ui/StatusChip";
import { VENDOR_COMPARISON_STEP } from "@/data/tours";

const requirementRows = [
  ["2.1", "At least 14,000 ANSI lumens per primary screen", "Page 3", "Yes"],
  ["2.2", "Comparable LED solution accepted", "Page 3", "Yes"],
  ["2.3", "Redundant playback and backup stream path", "Page 3", "Yes"],
  ["2.4", "Rooms B and C recording priced as an option", "Page 5", "Option"],
] as const;

const proposalRequirements = [
  ["2.1", "At least 14,000 ANSI lumens per primary screen", "Page 3"],
  ["2.2", "Comparable LED solution accepted", "Page 3"],
  ["2.3", "Redundant playback and backup stream path", "Page 3"],
] as const;

const comparisonRows = [
  ["Image brightness", "14,000 lm", "12,000 lm", "9,200 lm"],
  ["Comparable LED", "Yes", "Yes", "Yes"],
  ["Backup stream", "Yes", "Yes", "Partial"],
] as const;

const entrance = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0 },
};

function JourneyCard({
  children,
  className,
  delay,
}: {
  children: ReactNode;
  className: string;
  delay: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      data-testid="hero-journey-card"
      variants={entrance}
      initial="hidden"
      animate="visible"
      transition={{ duration: reduceMotion ? 0 : 0.55, delay: reduceMotion ? 0 : delay }}
      className={`relative z-10 rounded-[22px] border border-slate-200/90 bg-white p-4 shadow-[0_22px_65px_-36px_rgba(0,88,145,0.42)] sm:p-5 ${className}`}
    >
      {children}
    </motion.article>
  );
}

function StepHeader({
  number,
  title,
  body,
}: {
  number: string;
  title: string;
  body: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-9 min-w-9 place-items-center rounded-xl bg-brand-muted px-2 text-base font-extrabold text-brand-deep">
        {number}
      </span>
      <div>
        <h3 className="text-base font-extrabold leading-5 text-navy">{title}</h3>
        <p className="mt-0.5 text-xs leading-5 text-gray-soft">{body}</p>
      </div>
    </div>
  );
}

function AiJourney() {
  const [prompt, setPrompt] = useState(
    "Create an RFP for a 3-day leadership summit in Boston for 600 guests.",
  );
  const [submitted, setSubmitted] = useState(false);
  const [attachedFile, setAttachedFile] = useState("");

  const submitPrompt = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!prompt.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="relative mx-auto min-h-[760px] w-full max-w-[720px] lg:min-h-[700px] xl:min-h-[760px]">
      <div className="grid gap-4 md:block">
        <JourneyCard className="md:absolute md:left-0 md:top-0 md:w-[64%]" delay={0.1}>
          <StepHeader
            number="01"
            title="Describe your event"
            body="Start in plain language. Add files only if useful."
          />
          <form onSubmit={submitPrompt} className="mt-4">
            <div className="relative rounded-2xl border border-slate-200 bg-white p-3 pb-12 shadow-inner shadow-slate-100 focus-within:border-brand focus-within:ring-4 focus-within:ring-brand/10">
              <label htmlFor="hero-proposal-prompt" className="sr-only">
                Describe the proposal you want to create
              </label>
              <textarea
                id="hero-proposal-prompt"
                value={prompt}
                onChange={(event) => {
                  setPrompt(event.target.value);
                  setSubmitted(false);
                }}
                rows={3}
                className="block w-full resize-none bg-transparent text-sm font-semibold leading-5 text-navy outline-none"
              />
              <button
                type="submit"
                aria-label="Create proposal outline"
                className="absolute bottom-2.5 right-2.5 grid h-9 w-9 place-items-center rounded-full bg-brand-deep text-white shadow-md transition-transform hover:scale-105 hover:bg-[#005882]"
              >
                <Send size={16} aria-hidden />
              </button>
            </div>
            <div className="mt-2 flex min-h-10 items-center justify-between gap-3">
              <input
                id="hero-optional-file"
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                className="sr-only"
                onChange={(event) => setAttachedFile(event.target.files?.[0]?.name ?? "")}
              />
              <label
                htmlFor="hero-optional-file"
                className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-xs font-bold text-gray hover:bg-gray-panel hover:text-brand-deep"
              >
                <Paperclip size={14} aria-hidden />
                {attachedFile || "Add optional context"}
              </label>
              <p aria-live="polite" className="text-right text-[11px] font-bold text-emerald-700">
                {submitted ? "Outline ready" : ""}
              </p>
            </div>
          </form>
        </JourneyCard>

        <JourneyCard
          className={`md:absolute md:left-[8%] md:top-[245px] md:w-[69%] ${
            submitted ? "ring-4 ring-brand/10" : ""
          }`}
          delay={0.24}
        >
          <StepHeader
            number="02"
            title="Build & cite requirements"
            body={submitted ? "AI is structuring your outline now." : "AI builds requirements and cites the source."}
          />
          <div className="mt-4 overflow-hidden border-y border-slate-200">
            <div className="grid grid-cols-[42px_1fr_58px] gap-2 py-2 text-[10px] font-extrabold text-navy">
              <span />
              <span>Requirement</span>
              <span className="text-right">Source</span>
            </div>
            {proposalRequirements.map(([id, requirement, source]) => (
              <motion.div
                key={id}
                initial={false}
                animate={{ opacity: 1 }}
                className="grid grid-cols-[42px_1fr_58px] gap-2 border-t border-slate-100 py-2 text-[11px] leading-4"
              >
                <span className="font-bold text-slate-800">{id}</span>
                <span className="font-semibold text-navy">{requirement}</span>
                <span className="h-fit rounded-md bg-brand-tint px-1.5 py-1 text-right text-[9px] font-extrabold text-[#003b5a]">
                  {source}
                </span>
              </motion.div>
            ))}
          </div>
          <Link
            href="/demo/northstar?step=10"
            className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-xs font-extrabold text-brand-deep hover:text-[#005882]"
          >
            View full requirement log <ArrowRight size={13} aria-hidden />
          </Link>
        </JourneyCard>

        <JourneyCard className="md:absolute md:bottom-0 md:right-[5%] md:w-[79%]" delay={0.38}>
          <StepHeader
            number="03"
            title="Compare vendor responses"
            body="See who meets each requirement and why."
          />
          <div className="mt-4 overflow-x-auto">
            <div className="min-w-[430px]">
              <div className="grid grid-cols-[1.45fr_repeat(3,0.8fr)] gap-2 border-b border-slate-200 pb-2 text-[9px] font-extrabold text-navy">
                <span>Requirement</span>
                <span className="text-brand-deep">Acme Co.</span>
                <span>BrightLight</span>
                <span>LumenWorks</span>
              </div>
              {comparisonRows.map(([label, acme, bright, lumen]) => (
                <div
                  key={label}
                  className="grid grid-cols-[1.45fr_repeat(3,0.8fr)] gap-2 border-b border-slate-100 py-2 text-[10px] leading-4 text-gray"
                >
                  <span className="font-semibold text-navy">{label}</span>
                  <span className="flex items-start gap-1">
                    <Check size={11} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden /> {acme}
                  </span>
                  <span className="flex items-start gap-1">
                    <Check size={11} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden /> {bright}
                  </span>
                  <span className={lumen === "Partial" ? "font-bold text-amber-700" : ""}>{lumen}</span>
                </div>
              ))}
            </div>
          </div>
          <Link
            href={`/demo/northstar?step=${VENDOR_COMPARISON_STEP}`}
            className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-xs font-extrabold text-brand-deep hover:text-[#005882]"
          >
            View full comparison <ArrowRight size={13} aria-hidden />
          </Link>
        </JourneyCard>
      </div>

    </div>
  );
}

function EvidenceProof() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="evidence-proof"
      aria-labelledby="evidence-proof-title"
      className="scroll-mt-20 border-b border-gray-border bg-[linear-gradient(180deg,#f6fbfe_0%,#ffffff_100%)]"
    >
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-deep">
            Evidence when you have it
          </p>
          <h2
            id="evidence-proof-title"
            className="mt-3 text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-navy sm:text-5xl"
          >
            Add sources without changing how you start.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-gray sm:text-lg">
            Start in AI chat, then attach documents later. RFPilot links every requirement to the exact source passage, so the proposal stays cited and defensible.
          </p>
        </motion.div>

        <motion.div
          data-testid="requirements-preview"
          aria-label="Cited requirements and source passage preview"
          initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.14 }}
          transition={{ duration: 0.62, ease: "easeOut" }}
          className="relative mt-10 rounded-[28px] border border-gray-border bg-white p-3 shadow-[0_30px_80px_-52px_rgba(0,75,112,0.55)] sm:p-4"
        >
          <span className="absolute -top-4 right-6 hidden items-center gap-1.5 rounded-full bg-navy px-3 py-2 text-[11px] font-extrabold text-white shadow-lg sm:inline-flex">
            <MousePointer2 size={13} fill="currentColor" aria-hidden />
            Verify the source
          </span>
          <div className="grid overflow-hidden rounded-2xl border border-gray-border lg:grid-cols-[1.08fr_0.92fr]">
            <div className="min-w-0 bg-white">
              <div className="flex min-h-14 items-center justify-between gap-3 border-b border-gray-border px-3 py-2 sm:px-4">
                <div>
                  <p className="text-sm font-extrabold text-navy">Requirements</p>
                  <p className="text-[11px] text-gray-soft">Approved requirement set</p>
                </div>
                <StatusChip status="complete" label="Cited" />
              </div>
              <div className="divide-y divide-gray-border">
                {requirementRows.map(([id, requirement, source, answer], index) => (
                  <motion.div
                    key={id}
                    initial={reduceMotion ? false : { opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.8 }}
                    transition={{ duration: 0.35, delay: reduceMotion ? 0 : index * 0.07 }}
                    className="grid grid-cols-[28px_minmax(0,1fr)_44px] gap-2 px-3 py-3 text-xs sm:grid-cols-[34px_minmax(0,1fr)_56px] sm:px-4 sm:py-4"
                  >
                    <span className="font-extrabold text-slate-800">{id}</span>
                    <div className="min-w-0">
                      <p className="font-semibold leading-5 text-navy">{requirement}</p>
                      <span className="mt-1 inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                        {answer}
                      </span>
                    </div>
                    <span className="h-fit rounded-md border border-brand/30 bg-brand-tint px-1.5 py-1 text-center text-[10px] font-extrabold text-[#003b5a]">
                      {source}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>

            <aside className="min-w-0 border-t border-gray-border bg-gray-panel p-4 sm:p-5 lg:border-l lg:border-t-0 lg:p-7">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-extrabold text-navy">Source passage</p>
                <span className="text-[11px] font-bold text-gray-soft">Page 3</span>
              </div>
              <div className="mt-5 flex items-center gap-2 text-xs font-bold text-gray">
                <FileText size={15} className="text-brand-deep" aria-hidden />
                Venue &amp; production addendum
              </div>
              <p className="mt-5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-navy">
                Technical minimums · Ballroom image brightness
              </p>
              <blockquote className="mt-3 border-l-2 border-amber-400 bg-amber-50 px-3 py-3 text-sm font-semibold leading-6 text-navy sm:px-4 sm:py-4 sm:text-base">
                At least 14,000 ANSI lumens per primary screen, or a comparable LED solution.
              </blockquote>
              <Image
                src="/landing/ballroom-source.png"
                alt="Architectural sketch of a ballroom with dual projection screens"
                width={480}
                height={320}
                sizes="(min-width: 1024px) 38vw, calc(100vw - 72px)"
                className="mt-4 aspect-3/2 w-full rounded-xl border border-gray-border bg-white object-cover"
              />
              <div className="mt-5 rounded-xl border border-gray-border bg-white p-3 sm:p-4">
                <p className="text-[11px] font-extrabold uppercase tracking-wide text-gray-soft">Why this matches</p>
                <p className="mt-1.5 text-xs leading-5 text-gray sm:text-sm sm:leading-6">
                  The answer confirms the required brightness and keeps the source passage attached for review.
                </p>
              </div>
              <p className="mt-4 inline-flex max-w-full items-center gap-1.5 rounded-lg border border-brand/30 bg-brand-tint px-2 py-1 text-[11px] font-extrabold text-brand-deep">
                <Quote size={11} className="shrink-0" aria-hidden />
                <span className="truncate">NLS-2026-ADD-02 · Technical minimums</span>
              </p>
            </aside>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default function AiFirstHero() {
  const reduceMotion = useReducedMotion();

  return (
    <>
      <section
        data-testid="landing-hero"
        data-allow-visual-clipping="true"
        className="relative isolate overflow-hidden border-b border-gray-border bg-white"
      >
        <Image
          src="/landing/rfpilot-grid-shade.webp"
          alt=""
          fill
          priority
          sizes="1672px"
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 object-cover object-center opacity-90"
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[0.96fr_1.04fr] lg:gap-8 lg:py-16 xl:gap-10">
          <motion.div
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: { opacity: 1, transition: { staggerChildren: reduceMotion ? 0 : 0.08 } },
            }}
            className="relative z-20 lg:pb-8"
          >
            <motion.p variants={entrance} className="text-xs font-extrabold uppercase tracking-[0.2em] text-brand-deep">
              AI-first RFP creation
            </motion.p>
            <motion.h1
              variants={entrance}
              className="mt-4 max-w-2xl text-balance text-[38px] font-extrabold leading-[0.98] tracking-[-0.045em] text-navy sm:text-[52px] lg:text-[50px] xl:text-[54px]"
            >
              Turn your ideas into a defensible RFP.
            </motion.h1>
            <motion.p variants={entrance} className="mt-6 max-w-xl text-base leading-7 text-gray sm:text-lg sm:leading-8">
              Describe the event in plain language. RFPilot builds the proposal, adds evidence when you have it, and keeps every decision reviewable.
            </motion.p>
            <motion.div variants={entrance} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/demo/northstar"
                data-testid="start-interactive-tour"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand-deep px-6 text-sm font-extrabold text-white shadow-[0_12px_28px_-16px_rgba(0,73,111,0.95)] transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-[#005882]"
              >
                Start the 5-minute demo <ArrowRight size={16} aria-hidden />
              </Link>
            </motion.div>
          </motion.div>

          <AiJourney />
        </div>
      </section>

      <EvidenceProof />
    </>
  );
}
