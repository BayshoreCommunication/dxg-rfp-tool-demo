"use client";

import {
  ArrowUp,
  Check,
  FileText,
  Loader2,
  Paperclip,
  Quote,
  Sparkles,
} from "lucide-react";

import { useDemo } from "@/components/demo-player/DemoStore";
import ProductShell from "@/components/product-shell/ProductShell";
import ProposalJourney from "@/components/product-shell/ProposalJourney";
import Drawer from "@/components/ui/Drawer";
import {
  extractedFacts,
  northstarEvent,
  northstarSources,
  prefilledPrompt,
  sourceById,
} from "@/data/northstar";
import type { IngestPhase } from "@/lib/scene-state";

const phaseCopy: Record<IngestPhase, { label: string; detail: string }> = {
  idle: {
    label: "No sources yet",
    detail: "Continue from chat, or add files when evidence is useful.",
  },
  scanning: {
    label: "Scanning files",
    detail: "Checking both files before they are read.",
  },
  reading: {
    label: "Reading sources",
    detail: "Parsing the brief and venue addendum.",
  },
  ready: {
    label: "Sources ready",
    detail: "Both files are ready for cited extraction.",
  },
};

const unavailableTasks = [
  "Generate draft",
  "Run readiness check",
  "Investment guidance",
] as const;

function AssistantAvatar({ busy = false }: { busy?: boolean }) {
  return (
    <span
      aria-hidden
      className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#087f69]/15 bg-[#087f69]/10 text-[#087f69] ${
        busy ? "motion-safe:animate-pulse" : ""
      }`}
    >
      <Sparkles size={15} strokeWidth={2} />
    </span>
  );
}

export default function RequirementsScene() {
  const { scene, dispatchScene, completeInteraction } = useDemo();
  const phase = scene.ingestPhase;
  const sourcesReady = scene.sourcesAdded && phase === "ready";
  const ingestBusy = scene.sourcesAdded && !sourcesReady;
  const extracted = scene.requirementsExtracted;

  const openFact = extractedFacts.find((fact) => fact.id === scene.openFactCitationId);
  const openSource = openFact ? sourceById(openFact.citation.sourceId) : undefined;

  const addSources = () => {
    if (scene.sourcesAdded) return;
    dispatchScene({ type: "add-sample-sources" });
  };

  const extractRequirements = () => {
    if (!sourcesReady || extracted) return;
    dispatchScene({ type: "extract-requirements" });
    completeInteraction("requirements.continue");
  };

  const continueFromChat = () => {
    if (scene.sourcesAdded || extracted) return;
    dispatchScene({ type: "continue-with-chat" });
    completeInteraction("requirements.continue");
  };

  const openCitation = (factId: string) => {
    dispatchScene({ type: "open-fact-citation", factId });
  };

  const closeCitation = () => {
    dispatchScene({ type: "close-fact-citation" });
  };

  const status = ingestBusy
    ? {
        title: "Reading your sources",
        detail: "Checking evidence and preparing requirements.",
      }
    : extracted
      ? {
          title: "Proposal details ready",
          detail: scene.sourcesAdded
            ? "Cited proposal details are ready to review."
            : "Conversation details are ready; evidence can be added later.",
        }
      : sourcesReady
        ? {
            title: "Sources ready",
            detail: "Extract requirements as the next step.",
          }
        : {
            title: "Ready to help",
            detail: "Add information or choose a suggested next step.",
          };

  return (
    <ProductShell
      activeNavId="proposals"
      title={northstarEvent.title}
      subtitle="AI assistant"
      headerMode="workspace"
    >
      <ProposalJourney active="information" />
      <div className="mx-auto grid w-full max-w-6xl gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-5">
        <section
          aria-label="Proposal conversation"
          className="order-2 flex min-h-[34rem] min-w-0 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:order-1 lg:h-[38rem]"
        >
          <div
            role="region"
            aria-label="Proposal conversation history"
            tabIndex={0}
            className="demo-scrollbar min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6"
          >
            <ol className="space-y-4">
              <li className="flex justify-end">
                <p className="max-w-[88%] rounded-2xl rounded-br-md border border-[#00c2c9]/30 bg-[#00c2c9]/10 px-4 py-2.5 text-sm leading-6 text-slate-900 sm:max-w-[76%]">
                  {prefilledPrompt}
                </p>
              </li>

              <li className="flex items-start gap-2.5 sm:gap-3">
                <AssistantAvatar />
                <div className="min-w-0 max-w-3xl flex-1 rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700 shadow-sm">
                  <p>
                    I started a draft for{" "}
                    <strong className="font-semibold text-slate-900">
                      {northstarEvent.title}
                    </strong>
                    . Continue from this conversation now, or add the planning brief and
                    venue addendum if you want each extracted requirement linked to evidence.
                  </p>
                </div>
              </li>

              {ingestBusy ? (
                <li className="flex items-start gap-2.5 sm:gap-3">
                  <AssistantAvatar busy />
                  <p
                    role="status"
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm"
                  >
                    <Loader2 size={13} className="motion-safe:animate-spin text-[#00aeb5]" aria-hidden />
                    {phaseCopy[phase].label}…
                  </p>
                </li>
              ) : null}

              {sourcesReady && !extracted ? (
                <li className="flex items-start gap-2.5 sm:gap-3">
                  <AssistantAvatar />
                  <div className="min-w-0 max-w-3xl flex-1 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-950">
                    Both documents are ready. Choose <strong>Extract requirements</strong> in
                    Suggested tasks and I’ll turn them into cited proposal details.
                  </div>
                </li>
              ) : null}

              {extracted && !scene.sourcesAdded ? (
                <li className="flex items-start gap-2.5 sm:gap-3">
                  <AssistantAvatar />
                  <article className="min-w-0 max-w-3xl flex-1 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-800">
                      Conversation path
                    </p>
                    <h2 className="mt-1 text-base font-extrabold text-slate-900">
                      Ready without files
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-slate-700">
                      I’ll use the event description and your confirmed answers to build the proposal. You can attach files or notes later when evidence is useful.
                    </p>
                  </article>
                </li>
              ) : null}

              {extracted && scene.sourcesAdded ? (
                <li className="flex items-start gap-2.5 sm:gap-3">
                  <AssistantAvatar />
                  <article className="min-w-0 max-w-3xl flex-1 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-100 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#087f69]">
                            Cited extraction
                          </p>
                          <h2
                            data-testid="cited-extraction"
                            className="mt-1 text-base font-extrabold text-slate-900"
                          >
                            Details captured
                          </h2>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
                          <Check size={12} aria-hidden />
                          {extractedFacts.length} cited details
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        I read both sources, attached evidence to every detail, and kept
                        one planning question open instead of guessing. Some of these set
                        context; the technical and commercial ones become requirements
                        vendors are scored against.
                      </p>
                    </div>

                    <ul className="divide-y divide-slate-100" aria-label="Captured details">
                      {extractedFacts.map((fact) => {
                        const source = sourceById(fact.citation.sourceId);
                        return (
                          <li key={fact.id} data-testid={`fact-${fact.id}`} className="p-4">
                            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                              {fact.label}
                            </p>
                            <p className="mt-1 text-sm font-semibold leading-5 text-slate-900">
                              {fact.value}
                            </p>
                            <button
                              type="button"
                              data-demo-anchor={`fact-citation-${fact.id}`}
                              data-testid={`fact-citation-${fact.id}`}
                              onClick={() => openCitation(fact.id)}
                              aria-label={`View source for ${fact.label}`}
                              className="mt-2 inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-[11px] font-semibold text-[#087f69] transition-colors hover:border-[#00c2c9] hover:bg-cyan-50"
                            >
                              <Quote size={11} className="shrink-0" aria-hidden />
                              <span className="min-w-0 break-words">
                                {source?.reference ?? "Source"} · {fact.citation.section}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </article>
                </li>
              ) : null}
            </ol>
          </div>

          <div className="shrink-0 border-t border-slate-100 bg-white p-3 sm:px-6 sm:py-4">
            <div className="flex items-end gap-2 rounded-2xl border border-slate-200 bg-slate-50/60 p-2">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-300" aria-hidden>
                <Paperclip size={17} />
              </span>
              <label htmlFor="proposal-follow-up" className="sr-only">
                Message the proposal assistant
              </label>
              <textarea
                id="proposal-follow-up"
                rows={1}
                disabled
                placeholder="Ask about this proposal…"
                className="min-h-10 min-w-0 flex-1 resize-none bg-transparent py-2.5 text-sm text-slate-500 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed"
              />
              <button
                type="button"
                disabled
                aria-label="Send follow-up message"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#087f69] text-white opacity-40"
              >
                <ArrowUp size={17} aria-hidden />
              </button>
            </div>
          </div>
        </section>

        <aside
          aria-label="Proposal assistant tools"
          className="order-1 min-w-0 space-y-4 rounded-3xl border border-slate-200/80 bg-white/50 p-2 shadow-[0_18px_50px_-30px_rgba(15,23,42,0.45)] lg:order-2 lg:p-0"
        >
          <section className="relative overflow-hidden rounded-2xl border border-cyan-200/80 bg-[#075569] p-4 text-white shadow-lg">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/25 bg-white/10">
                {ingestBusy ? (
                  <Loader2 size={18} className="motion-safe:animate-spin" aria-hidden />
                ) : (
                  <Sparkles size={18} aria-hidden />
                )}
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-100">
                  AI workspace
                </p>
                <h2 className="mt-1 text-sm font-bold">{status.title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-cyan-50/80">
                  {status.detail}
                </p>
              </div>
            </div>

            <dl className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-white/15 bg-white/10 p-2">
                <dt className="text-[9px] uppercase tracking-wide text-cyan-50">Sources</dt>
                <dd className="mt-0.5 text-sm font-bold">{scene.sourcesAdded ? 2 : 0}</dd>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 p-2">
                <dt className="text-[9px] uppercase tracking-wide text-cyan-50">Details</dt>
                <dd className="mt-0.5 text-sm font-bold">
                  {extracted ? extractedFacts.length : 0}
                </dd>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/10 p-2">
                <dt className="text-[9px] uppercase tracking-wide text-cyan-50">Open</dt>
                <dd className="mt-0.5 text-sm font-bold">{extracted ? 1 : 0}</dd>
              </div>
            </dl>

            <p className="mt-3 flex items-center gap-2 text-[10px] font-semibold text-cyan-50/80">
              <span
                className={`h-2 w-2 rounded-full ${ingestBusy ? "bg-cyan-300 motion-safe:animate-pulse" : "bg-emerald-300"}`}
                aria-hidden
              />
              {ingestBusy ? "AI is actively working" : "Secure proposal context is ready"}
            </p>
            <p className="mt-2 text-[10px] leading-4 text-cyan-50/75">
              Details are confirmed proposal facts from the conversation, notes, or files. Open shows questions that still need a decision.
            </p>
          </section>

          <section
            aria-labelledby="assistant-sources-title"
            aria-busy={ingestBusy}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <h2 id="assistant-sources-title" className="text-sm font-bold text-slate-900">
              Sources
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">Add files or notes to this proposal</p>

            {scene.sourcesAdded ? (
              <ul className="mt-3 space-y-1.5" aria-label="Attached sources">
                {northstarSources.map((source) => (
                  <li
                    key={source.id}
                    data-testid={`source-${source.id}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs"
                  >
                    <div className="flex items-start gap-2">
                      <FileText size={14} className="mt-0.5 shrink-0 text-[#087f69]" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-slate-700" title={source.fileName}>
                          {source.fileName}
                        </span>
                        <span className="mt-1 inline-flex rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                          {phaseCopy[phase].label}
                        </span>
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-slate-500">
                No sources yet. Continue from the conversation, or add a file or notes for source-linked extraction.
              </p>
            )}

            {!sourcesReady ? (
              <button
                type="button"
                data-demo-anchor="sources-use-samples"
                data-testid="use-sample-files"
                onClick={addSources}
                disabled={scene.sourcesAdded}
                className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#087f69] bg-white px-3 py-2 text-xs font-semibold text-[#087f69] transition-colors hover:bg-emerald-50 disabled:cursor-wait disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-500"
              >
                {ingestBusy ? (
                  <Loader2 size={13} className="motion-safe:animate-spin" aria-hidden />
                ) : (
                  <Paperclip size={13} aria-hidden />
                )}
                {scene.sourcesAdded ? phaseCopy[phase].label : "Use sample files"}
              </button>
            ) : null}

            <p role="status" aria-live="polite" className="mt-3 text-[11px] leading-4 text-slate-500">
              {phaseCopy[phase].detail}{" "}
              {scene.sourcesAdded
                ? "Files are scanned and processed privately for this proposal."
                : "Files are optional and can be attached later."}
            </p>
          </section>

          <section
            aria-labelledby="assistant-tasks-title"
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <h2 id="assistant-tasks-title" className="text-sm font-bold text-slate-900">
              Suggested tasks
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                data-demo-anchor="assistant-continue-from-chat"
                data-testid="continue-from-chat"
                onClick={continueFromChat}
                disabled={scene.sourcesAdded || extracted}
                className="inline-flex min-h-11 items-center rounded-full border border-[#087f69] bg-[#087f69] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#066b5a] disabled:cursor-default disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
              >
                Use what I&apos;ve told you
              </button>

              <button
                type="button"
                data-demo-anchor="assistant-extract-requirements"
                data-testid={sourcesReady ? "extract-requirements" : undefined}
                onClick={extractRequirements}
                disabled={!sourcesReady || extracted}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#087f69] px-3 py-1.5 text-xs font-semibold text-[#087f69] transition-colors hover:bg-emerald-50 disabled:cursor-default disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
              >
                {extracted ? <Check size={13} aria-hidden /> : null}
                {extracted ? "Requirements extracted" : "Extract requirements"}
              </button>

              {unavailableTasks.map((task) => (
                <button
                  key={task}
                  type="button"
                  disabled
                  className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-400"
                >
                  {task}
                </button>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-4 text-slate-500">
              Files and notes are optional. Add them when you want source-linked extraction; otherwise continue from the conversation.
            </p>
          </section>
        </aside>
      </div>

      <Drawer
        open={Boolean(openFact)}
        testId="citation-drawer"
        eyebrow="Source evidence"
        title={openFact?.label ?? "Source"}
        subtitle={openSource?.label}
        onClose={closeCitation}
      >
        {openFact && openSource ? (
          <>
            <article className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="flex items-start gap-2 font-mono text-sm font-extrabold text-slate-900">
                <FileText size={15} className="mt-0.5 shrink-0 text-[#087f69]" aria-hidden />
                <span className="min-w-0 break-all">{openSource.fileName}</span>
              </p>
              <p className="mt-2 font-mono text-xs text-slate-500">
                {openFact.citation.section} · {openFact.citation.locator}
              </p>
              <blockquote className="mt-3 border-l-2 border-[#00aeb5] pl-3 text-sm leading-6 text-slate-600">
                {openFact.citation.excerpt}
              </blockquote>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                Extracted value
              </p>
              <p className="mt-1.5 text-sm font-semibold leading-6 text-slate-900">
                {openFact.value}
              </p>
            </article>
          </>
        ) : null}
      </Drawer>
    </ProductShell>
  );
}
