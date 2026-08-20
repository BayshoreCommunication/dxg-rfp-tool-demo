"use client";

import Image from "next/image";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUp,
  BarChart3,
  Bot,
  Check,
  CircleHelp,
  FilePenLine,
  FileText,
  Mail,
  MessageSquareText,
  MoreHorizontal,
  MousePointer2,
  Plus,
  Search,
  Settings,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

const capabilities = [
  {
    id: "assistant",
    label: "AI Assistant",
    icon: MessageSquareText,
  },
  {
    id: "creation",
    label: "AI Proposal Creation",
    icon: FilePenLine,
  },
  {
    id: "intelligence",
    label: "Proposal Intelligence",
    icon: BarChart3,
  },
] as const;

type CapabilityId = (typeof capabilities)[number]["id"];

type AssistantDemoPhase = "welcome" | "targeting" | "composing" | "thinking" | "answer";

const assistantQuestion =
  "How do I create a new proposal? Give me the exact navigation steps.";

const assistantTimings: Array<[AssistantDemoPhase, number]> = [
  ["targeting", 700],
  ["composing", 1650],
  ["thinking", 2750],
  ["answer", 3900],
];

const assistantCycleDuration = 7600;

function SourcePanel() {
  return (
    <aside className="border-t border-gray-border bg-white p-5 lg:border-l lg:border-t-0">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-extrabold text-navy">Cited source</p>
        <span className="rounded-full bg-brand-tint px-2.5 py-1 text-[11px] font-extrabold text-brand-deep">
          Page B-12
        </span>
      </div>
      <div className="mt-5 flex items-center gap-2 text-xs font-bold text-gray">
        <FileText size={15} className="text-brand-deep" aria-hidden />
        Event Brief.pdf
      </div>
      <p className="mt-5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-navy">
        2.1 Ballroom image brightness
      </p>
      <blockquote className="mt-3 border-l-2 border-amber-400 bg-amber-50 px-3 py-3 text-sm font-semibold leading-6 text-navy">
        At least 14,000 ANSI lumens per primary screen, or a comparable LED solution.
      </blockquote>
      <Image
        src="/landing/ballroom-source.png"
        alt="Architectural sketch of a ballroom with dual projection screens"
        width={480}
        height={320}
        sizes="(min-width: 1024px) 26vw, calc(100vw - 80px)"
        className="mt-4 aspect-[3/2] w-full rounded-xl border border-gray-border bg-white object-cover"
      />
      <p className="mt-4 text-xs leading-5 text-gray">
        RFPilot keeps the passage beside the answer so reviewers can verify the source
        without leaving their workflow.
      </p>
    </aside>
  );
}

function AssistantRail() {
  const items = [
    { label: "Dashboard", icon: BarChart3 },
    { label: "Proposals", icon: FileText, active: true },
    { label: "Email", icon: Mail },
    { label: "Responses", icon: MessageSquareText },
    { label: "Settings", icon: Settings },
  ] as const;

  return (
    <div className="absolute inset-y-0 left-0 hidden w-[78px] flex-col items-center border-r border-slate-200 bg-white/95 px-2 py-5 sm:flex">
      <span className="grid h-10 w-10 place-items-center rounded-full border border-cyan-200 bg-white text-brand-deep shadow-sm">
        <Sparkles size={17} />
      </span>
      <div className="mt-6 flex w-full flex-1 flex-col gap-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <span
              key={item.label}
              className={`relative flex min-h-[62px] flex-col items-center justify-center gap-1 rounded-xl text-[9px] font-semibold ${
                "active" in item && item.active
                  ? "bg-brand-muted text-brand-deep"
                  : "text-slate-500"
              }`}
            >
              {"active" in item && item.active ? (
                <span className="absolute -left-2 h-7 w-1 rounded-r-full bg-brand" />
              ) : null}
              <Icon size={17} />
              {item.label}
            </span>
          );
        })}
      </div>
      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-900 text-white shadow-lg">
        <Bot size={18} />
      </span>
    </div>
  );
}

function AssistantTopbar({ showBrand }: { showBrand: boolean }) {
  return (
    <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-4 sm:px-5">
      <span className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm">
        <Sparkles size={16} />
      </span>
      <AnimatePresence initial={false}>
        {showBrand ? (
          <motion.span
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="flex items-center gap-2 text-xs font-extrabold text-navy"
          >
            <Sparkles size={15} className="text-[#00aeb5]" />
            RFPilot
            <span className="h-2 w-2 rounded-full bg-[#24c7ce] shadow-[0_0_0_3px_rgba(36,199,206,0.12)]" />
          </motion.span>
        ) : null}
      </AnimatePresence>
      <span className="flex items-center gap-2">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-slate-900 text-white shadow-sm">
          <Plus size={20} />
        </span>
        <span className="hidden h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 sm:grid">
          <MoreHorizontal size={18} />
        </span>
        <span className="grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-500">
          <X size={18} />
        </span>
      </span>
    </div>
  );
}

function AssistantComposer({ composing }: { composing: boolean }) {
  return (
    <div className="shrink-0 border-t border-slate-100 bg-white p-3 sm:p-4">
      <div
        className={`flex min-h-[58px] items-center gap-2 rounded-2xl border bg-white px-3 transition-[border-color,box-shadow] ${
          composing
            ? "border-[#00c2c9] shadow-[0_0_0_3px_rgba(0,194,201,0.12)]"
            : "border-slate-200"
        }`}
      >
        <p className="min-w-0 flex-1 truncate text-left text-xs text-slate-500 sm:text-sm">
          {composing ? assistantQuestion : "Message RFPilot Assistant…"}
          {composing ? (
            <motion.span
              aria-hidden
              animate={{ opacity: [0, 1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity }}
              className="ml-0.5 inline-block h-4 w-px translate-y-0.5 bg-brand-deep"
            />
          ) : null}
        </p>
        <span
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors ${
            composing ? "bg-brand-deep text-white" : "bg-slate-100 text-slate-400"
          }`}
        >
          <ArrowUp size={17} />
        </span>
      </div>
    </div>
  );
}

function WelcomeAssistant({ targeting }: { targeting: boolean }) {
  const prompts = [
    { label: "Help me start a proposal", icon: MessageSquareText },
    { label: "Review before I send", icon: Search },
    { label: "Explain this page", icon: CircleHelp },
  ] as const;

  return (
    <motion.div
      key="welcome"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.985 }}
      className="flex min-h-0 flex-1 flex-col items-center justify-center px-4 py-5 sm:px-8"
    >
      <motion.div
        animate={{ scale: [0.98, 1.06, 0.98], y: [0, -3, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="relative h-20 w-20"
      >
        <Image
          src="/ai-assistant/orb-soft-v2.png"
          alt=""
          fill
          sizes="80px"
          className="object-contain"
        />
      </motion.div>
      <span className="-mt-2 inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 text-[10px] font-semibold text-slate-500 shadow-sm ring-1 ring-slate-100">
        <span className="h-1.5 w-1.5 rounded-full bg-[#24c7ce]" /> Online
      </span>
      <h3 className="mt-3 max-w-[280px] text-center text-xl font-extrabold leading-tight text-slate-900 sm:text-2xl">
        Hi — how can I help with your proposal?
      </h3>
      <p className="mt-2 max-w-[300px] text-center text-xs leading-5 text-slate-500">
        Ask anything about your proposal, content, or this page.
      </p>

      <div className="relative mt-5 w-full space-y-2">
        {prompts.map((prompt, index) => {
          const Icon = prompt.icon;
          const selected = targeting && index === 0;
          return (
            <div
              key={prompt.label}
              className={`flex min-h-11 items-center gap-3 rounded-xl border px-3 text-xs font-semibold transition-[border-color,background-color,transform,box-shadow] sm:text-sm ${
                selected
                  ? "scale-[1.01] border-[#00c2c9] bg-cyan-50 shadow-[0_8px_22px_-14px_rgba(0,138,210,0.75)]"
                  : index === 2
                    ? "border-cyan-300 bg-cyan-50/60 text-slate-700"
                    : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              <Icon size={15} className="shrink-0 text-[#00aeb5]" />
              <span className="min-w-0 flex-1">{prompt.label}</span>
              <ArrowRight size={14} className="shrink-0 text-slate-400" />
            </div>
          );
        })}

        <AnimatePresence>
          {targeting ? (
            <motion.div
              data-testid="ai-demo-pointer"
              initial={{ opacity: 0, x: 38, y: 30, scale: 0.84 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: [0.84, 1, 0.92, 1] }}
              exit={{ opacity: 0, scale: 0.75 }}
              transition={{ duration: 0.75, ease: "easeOut" }}
              className="pointer-events-none absolute right-5 top-2 z-10 text-slate-950 drop-shadow-[0_3px_3px_rgba(255,255,255,0.9)]"
            >
              <span className="absolute -left-2 -top-2 h-9 w-9 animate-ping rounded-full bg-cyan-300/35" />
              <MousePointer2 size={29} fill="currentColor" strokeWidth={1.4} />
              <span className="absolute right-4 top-6 whitespace-nowrap rounded-full bg-slate-950 px-2.5 py-1 text-[10px] font-bold text-white shadow-lg">
                Try this
              </span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function ConversationAssistant({ thinking }: { thinking: boolean }) {
  return (
    <motion.div
      key="conversation"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="demo-scrollbar min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6"
    >
      <div className="mx-auto max-w-md">
        <div data-testid="ai-demo-user-message" className="flex items-start gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 text-[10px] font-extrabold text-slate-700">
            You
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold text-slate-500">
              You <span className="ml-1 font-normal text-slate-400">5:36 PM</span>
            </p>
            <p className="mt-1 rounded-2xl rounded-tl-md bg-slate-100 px-4 py-3 text-sm leading-5 text-slate-700">
              {assistantQuestion}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-cyan-50 text-[#00aeb5] ring-1 ring-cyan-100">
            <Sparkles size={15} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold text-slate-500">
              RFPilot <span className="ml-1 font-normal text-slate-400">5:36 PM</span>
            </p>
            <AnimatePresence mode="wait" initial={false}>
              {thinking ? (
                <motion.div
                  key="thinking"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="mt-1 inline-flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-3"
                >
                  {[0, 1, 2].map((dot) => (
                    <motion.span
                      key={dot}
                      animate={{ y: [0, -4, 0], opacity: [0.45, 1, 0.45] }}
                      transition={{ duration: 0.75, repeat: Infinity, delay: dot * 0.13 }}
                      className="h-2 w-2 rounded-full bg-[#00aeb5]"
                    />
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key="answer"
                  data-testid="ai-demo-answer"
                  initial={{ opacity: 0, y: 8, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.38 }}
                  className="mt-1"
                >
                  <div className="rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-700 shadow-sm">
                    <p>
                      Open <span className="font-semibold text-brand-deep">Proposals</span>,
                      choose <span className="font-semibold text-brand-deep">New Proposal</span>,
                      then continue to <span className="underline decoration-cyan-400 underline-offset-2">Create a proposal</span>.
                    </p>
                    <div className="mt-3 border-t border-slate-100 pt-3 text-[11px] font-semibold text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <FileText size={12} className="text-brand-deep" /> View 3 sources
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-nowrap gap-2 rounded-xl border border-cyan-200 bg-cyan-50/70 p-2 sm:flex-wrap">
                    {['Open proposals', 'Start a proposal'].map((label) => (
                      <span
                        key={label}
                        className="inline-flex min-h-9 min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-cyan-200 bg-white px-1.5 text-[10px] font-semibold text-[#087f69] sm:flex-none sm:gap-1.5 sm:px-3 sm:text-xs"
                      >
                        {label} <ArrowRight size={12} />
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 hidden flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-400 sm:flex">
                    <span>Helpful</span>
                    <span>Not helpful</span>
                    <span>Copy</span>
                    <span>Listen</span>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function AnimatedAssistantDemo() {
  const stageRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const isInView = useInView(stageRef, { amount: 0.35, once: true });
  const [cycle, setCycle] = useState(0);
  const [phase, setPhase] = useState<AssistantDemoPhase>("welcome");

  useEffect(() => {
    if (shouldReduceMotion) {
      const reducedMotionTimer = window.setTimeout(() => setPhase("answer"), 0);
      return () => window.clearTimeout(reducedMotionTimer);
    }
    if (!isInView) return;

    const timers = assistantTimings.map(([nextPhase, delay]) =>
      window.setTimeout(() => setPhase(nextPhase), delay),
    );
    const repeatTimer = window.setTimeout(() => {
      setPhase("welcome");
      setCycle((value) => value + 1);
    }, assistantCycleDuration);

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.clearTimeout(repeatTimer);
    };
  }, [cycle, isInView, shouldReduceMotion]);

  const showWelcome = phase === "welcome" || phase === "targeting";
  const showConversation = phase === "thinking" || phase === "answer";

  return (
    <div className="bg-[#f5f9fc] p-3 sm:p-5 lg:p-6" data-testid="ai-showcase">
      <p className="sr-only">
        Animated example: a user asks how to create a proposal. RFPilot answers with the
        exact navigation steps, cited sources, and links to open or start a proposal.
      </p>

      <div
        ref={stageRef}
        data-testid="ai-assistant-stage"
        data-ai-demo-state={phase}
        data-ai-demo-cycle={cycle}
        aria-hidden="true"
        className="relative mx-auto min-h-[560px] max-w-4xl overflow-hidden rounded-[1.75rem] border border-slate-200 bg-[radial-gradient(circle_at_72%_24%,rgba(47,198,245,0.16),transparent_28%),linear-gradient(145deg,#ffffff_0%,#f3f8fc_58%,#eef7fb_100%)] shadow-[0_30px_72px_-52px_rgba(0,75,112,0.72)] sm:min-h-[580px]"
      >
        <AssistantRail />
        <div className="absolute inset-x-0 top-0 hidden h-16 items-center border-b border-slate-200 bg-white/75 pl-[106px] pr-7 sm:flex">
          <div className="h-2.5 w-2.5 rounded-full bg-slate-200" />
          <div className="ml-2 h-2.5 w-2.5 rounded-full bg-slate-200" />
          <div className="ml-2 h-2.5 w-2.5 rounded-full bg-slate-200" />
          <span className="ml-8 text-xs font-semibold text-slate-500">Proposal workspace</span>
          <span className="ml-auto rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-bold text-slate-500">
            DEMO ENVIRONMENT
          </span>
        </div>

        <div className="pointer-events-none absolute bottom-12 left-28 top-24 hidden w-[41%] rounded-3xl border border-slate-200/80 bg-white/70 p-5 sm:block">
          <div className="h-3 w-32 rounded-full bg-slate-200" />
          <div className="mt-5 grid grid-cols-2 gap-3">
            <span className="h-24 rounded-2xl border border-slate-200 bg-white/85" />
            <span className="h-24 rounded-2xl border border-slate-200 bg-white/85" />
          </div>
          <div className="mt-4 h-44 rounded-2xl border border-slate-200 bg-white/85 p-4">
            <div className="h-2 w-2/3 rounded-full bg-slate-100" />
            <div className="mt-4 h-2 w-full rounded-full bg-slate-100" />
            <div className="mt-3 h-2 w-5/6 rounded-full bg-slate-100" />
            <div className="mt-3 h-2 w-3/4 rounded-full bg-slate-100" />
          </div>
        </div>

        <motion.div
          data-testid="ai-assistant-demo"
          initial={false}
          animate={{
            y: phase === "targeting" ? -4 : 0,
            scale: phase === "targeting" ? 1.008 : phase === "answer" ? 1.004 : 1,
            boxShadow:
              phase === "thinking"
                ? "0 30px 74px -28px rgba(0, 138, 210, 0.42)"
                : phase === "answer"
                  ? "0 32px 78px -28px rgba(8, 127, 105, 0.36)"
                  : "0 28px 65px -30px rgba(15, 23, 42, 0.38)",
          }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="absolute inset-3 flex flex-col overflow-hidden rounded-[1.55rem] border border-slate-200 bg-white sm:bottom-5 sm:left-auto sm:right-5 sm:top-[4.5rem] sm:w-[min(70%,430px)] lg:right-8 lg:w-[430px]"
        >
          <AssistantTopbar showBrand={showConversation} />
          <AnimatePresence mode="wait" initial={false}>
            {showWelcome ? (
              <WelcomeAssistant targeting={phase === "targeting"} />
            ) : phase === "composing" ? (
              <WelcomeAssistant targeting={false} />
            ) : (
              <ConversationAssistant thinking={phase === "thinking"} />
            )}
          </AnimatePresence>
          <AssistantComposer composing={phase === "composing"} />
        </motion.div>
      </div>
    </div>
  );
}

function CreationState() {
  return (
    <div className="grid min-h-[390px] lg:grid-cols-[0.72fr_1.35fr_0.72fr]">
      <div className="border-b border-gray-border bg-gray-panel p-5 lg:border-b-0 lg:border-r">
        <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-gray-soft">
          Proposal outline
        </p>
        <ol className="mt-4 space-y-1.5 text-sm font-bold">
          {[
            "Executive summary",
            "Event understanding",
            "Technical approach",
            "Venue & logistics",
            "Commercial response",
          ].map((item, index) => (
            <li
              key={item}
              className={`rounded-lg px-3 py-2.5 ${
                index === 1 ? "bg-brand-muted text-brand-deep" : "text-gray"
              }`}
            >
              {index + 1}. {item}
            </li>
          ))}
        </ol>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-3 border-b border-gray-border pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-brand-deep">
              AI proposal draft
            </p>
            <h3 className="mt-1 text-lg font-extrabold text-navy">2. Event understanding</h3>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-800">
            <AlertTriangle size={13} aria-hidden /> Human review required
          </span>
        </div>
        <div className="py-5 text-sm leading-7 text-gray">
          <p>
            The proposed experience delivers reliable projection, cited technical
            compliance, and coordinated recording support across the primary ballroom and
            breakout spaces.
          </p>
          <p className="mt-4">
            Each recommendation is drafted from approved requirements and remains editable
            before it enters the final proposal.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-border pt-4">
          <span className="text-xs font-bold text-gray-soft">2 approved sources used</span>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <button
              type="button"
              className="h-11 rounded-lg border border-gray-border px-3 text-xs font-extrabold text-navy hover:bg-gray-panel"
            >
              Edit response
            </button>
            <button
              type="button"
              className="h-11 rounded-lg bg-brand-deep px-3 text-xs font-extrabold text-white hover:bg-[#005882]"
            >
              Approve section
            </button>
          </div>
        </div>
      </div>

      <SourcePanel />
    </div>
  );
}

function IntelligenceState() {
  const checks = [
    { label: "Requirement coverage", detail: "All critical requirements mapped", state: "clear" },
    { label: "Evidence quality", detail: "2 claims need a stronger citation", state: "review" },
    { label: "Compliance risk", detail: "Recording option is not yet resolved", state: "review" },
    { label: "Contradictions", detail: "No conflicting claims detected", state: "clear" },
  ] as const;

  return (
    <div className="grid min-h-[390px] lg:grid-cols-[0.82fr_1.18fr]">
      <div className="border-b border-gray-border bg-gray-panel p-5 sm:p-6 lg:border-b-0 lg:border-r">
        <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-brand-deep">
          Proposal intelligence
        </p>
        <h3 className="mt-2 text-2xl font-extrabold leading-tight text-navy">
          Know what needs attention before you publish.
        </h3>
        <p className="mt-3 text-sm leading-6 text-gray">
          RFPilot reviews requirement coverage, source strength, contradictions, and risk—
          then points your team to the passage that needs work.
        </p>
        <div className="mt-6 rounded-2xl border border-gray-border bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-extrabold text-navy">Review status</span>
            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-extrabold text-amber-800">
              2 items to review
            </span>
          </div>
          <p className="mt-3 text-xs leading-5 text-gray-soft">
            Advisory analysis only. Your team decides what changes and what gets published.
          </p>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-extrabold text-navy">Pre-publish review</p>
            <p className="mt-1 text-xs text-gray-soft">Event understanding · Draft 03</p>
          </div>
          <Search size={18} className="text-brand-deep" aria-hidden />
        </div>
        <ul className="mt-4 divide-y divide-gray-border border-y border-gray-border">
          {checks.map((check) => (
            <li key={check.label} className="flex items-start gap-3 py-4">
              <span
                className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                  check.state === "clear"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-800"
                }`}
              >
                {check.state === "clear" ? (
                  <Check size={14} strokeWidth={3} aria-hidden />
                ) : (
                  <AlertTriangle size={14} aria-hidden />
                )}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-navy">{check.label}</p>
                <p className="mt-0.5 text-xs leading-5 text-gray">{check.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function AiShowcase() {
  const [active, setActive] = useState<CapabilityId>("assistant");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const moveTabFocus = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const lastIndex = capabilities.length - 1;
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = index === lastIndex ? 0 : index + 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = index === 0 ? lastIndex : index - 1;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = lastIndex;
    }

    if (nextIndex === null) return;
    event.preventDefault();
    setActive(capabilities[nextIndex]!.id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-gray-border bg-white shadow-[0_28px_70px_-48px_rgba(0,75,112,0.55)]">
      <div className="border-b border-gray-border bg-white">
        <div
          role="tablist"
          aria-label="RFPilot AI capabilities"
          className="grid grid-cols-1 md:grid-cols-3"
        >
          {capabilities.map((capability, index) => {
            const Icon = capability.icon;
            const selected = active === capability.id;
            return (
              <button
                key={capability.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`ai-panel-${capability.id}`}
                id={`ai-tab-${capability.id}`}
                ref={(element) => {
                  tabRefs.current[index] = element;
                }}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(capability.id)}
                onKeyDown={(event) => moveTabFocus(event, index)}
                className={`relative flex h-14 items-center justify-center gap-2 border-b border-gray-border px-4 text-sm font-extrabold transition-colors last:border-b-0 md:h-16 md:border-b-0 md:border-r md:last:border-r-0 ${
                  selected ? "bg-brand-tint text-brand-deep" : "text-gray hover:bg-gray-panel"
                }`}
              >
                <Icon size={17} aria-hidden />
                {capability.label}
                {selected ? <span className="absolute inset-x-0 bottom-0 h-0.5 bg-brand" /> : null}
              </button>
            );
          })}
        </div>
      </div>

      {capabilities.map((capability) => (
        <div
          key={capability.id}
          id={`ai-panel-${capability.id}`}
          role="tabpanel"
          aria-labelledby={`ai-tab-${capability.id}`}
          hidden={active !== capability.id}
        >
          {active === capability.id && capability.id === "assistant" ? (
            <AnimatedAssistantDemo />
          ) : null}
          {active === capability.id && capability.id === "creation" ? (
            <CreationState />
          ) : null}
          {active === capability.id && capability.id === "intelligence" ? (
            <IntelligenceState />
          ) : null}
        </div>
      ))}
    </div>
  );
}
