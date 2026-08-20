"use client";

import Image from "next/image";
import {
  AlertTriangle,
  BarChart3,
  Check,
  FilePenLine,
  FileText,
  MessageSquareText,
  Search,
  Send,
} from "lucide-react";
import { useState } from "react";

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

const questions = [
  "Does the venue meet the brightness requirement?",
  "What recording options are available in Rooms B and C?",
  "Is pricing included in the base package?",
];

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
        className="mt-4 aspect-[3/2] w-full rounded-xl border border-gray-border bg-white object-cover"
      />
      <p className="mt-4 text-xs leading-5 text-gray">
        RFPilot keeps the passage beside the answer so reviewers can verify the source
        without leaving their workflow.
      </p>
    </aside>
  );
}

function AssistantState() {
  return (
    <div className="grid min-h-[390px] lg:grid-cols-[0.72fr_1.15fr_0.8fr]">
      <div className="border-b border-gray-border bg-gray-panel p-4 lg:border-b-0 lg:border-r">
        <p className="text-xs font-extrabold uppercase tracking-[0.1em] text-gray-soft">
          Ask about this RFP
        </p>
        <div className="mt-3 space-y-2">
          {questions.map((question, index) => (
            <button
              key={question}
              type="button"
              className={`w-full rounded-xl border px-3 py-3 text-left text-xs font-semibold leading-5 transition-colors ${
                index === 0
                  ? "border-brand bg-white text-navy"
                  : "border-gray-border bg-white text-gray hover:border-brand/50"
              }`}
            >
              {question}
            </button>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-gray-border bg-white p-2">
          <span className="min-w-0 flex-1 truncate px-1 text-xs text-gray-soft">
            Ask a question…
          </span>
          <button
            type="button"
            aria-label="Send sample question"
            className="grid h-8 w-8 place-items-center rounded-lg bg-brand-deep text-white transition-colors hover:bg-[#005882]"
          >
            <Send size={14} aria-hidden />
          </button>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-muted text-brand-deep">
            <MessageSquareText size={16} aria-hidden />
          </span>
          <p className="text-sm font-extrabold text-navy">Grounded answer</p>
        </div>
        <p className="mt-5 text-sm font-semibold leading-6 text-navy">
          Yes. The venue supports at least 14,000 ANSI lumens per primary screen or a
          comparable LED solution.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-lg border border-brand/30 bg-brand-tint px-2.5 py-1.5 text-xs font-extrabold text-brand-deep">
            B-12 · Event Brief.pdf
          </span>
          <span className="rounded-lg border border-gray-border px-2.5 py-1.5 text-xs font-bold text-gray">
            1 cited source
          </span>
        </div>
        <div className="my-5 h-px bg-gray-border" />
        <p className="text-sm font-semibold leading-6 text-navy">
          Rooms B and C include a recording option that can be added to any package.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="rounded-lg border border-brand/30 bg-brand-tint px-2.5 py-1.5 text-xs font-extrabold text-brand-deep">
            B-19 · Event Brief.pdf
          </span>
        </div>
      </div>

      <SourcePanel />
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
          <div className="flex gap-2">
            <button
              type="button"
              className="h-9 rounded-lg border border-gray-border px-3 text-xs font-extrabold text-navy hover:bg-gray-panel"
            >
              Edit response
            </button>
            <button
              type="button"
              className="h-9 rounded-lg bg-brand-deep px-3 text-xs font-extrabold text-white hover:bg-[#005882]"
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

  return (
    <div className="overflow-hidden rounded-3xl border border-gray-border bg-white shadow-[0_28px_70px_-48px_rgba(0,75,112,0.55)]">
      <div className="overflow-x-auto border-b border-gray-border bg-white">
        <div
          role="tablist"
          aria-label="RFPilot AI capabilities"
          className="grid grid-cols-1 sm:min-w-[660px] sm:grid-cols-3"
        >
          {capabilities.map((capability) => {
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
                onClick={() => setActive(capability.id)}
                className={`relative flex h-14 items-center justify-center gap-2 border-b border-gray-border px-4 text-sm font-extrabold transition-colors last:border-b-0 sm:h-16 sm:border-b-0 sm:border-r sm:last:border-r-0 ${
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

      <div
        id={`ai-panel-${active}`}
        role="tabpanel"
        aria-labelledby={`ai-tab-${active}`}
      >
        {active === "assistant" ? <AssistantState /> : null}
        {active === "creation" ? <CreationState /> : null}
        {active === "intelligence" ? <IntelligenceState /> : null}
      </div>

      <div className="flex items-center justify-center gap-2 border-t border-gray-border bg-brand-tint px-5 py-3 text-center text-xs font-extrabold text-brand-deep">
        <Check size={14} strokeWidth={3} aria-hidden />
        Every AI output stays grounded in cited evidence and remains editable.
      </div>
    </div>
  );
}
