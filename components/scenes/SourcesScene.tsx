"use client";

import { useState } from "react";
import { Bot, FilePlus2, FileText, Loader2, SendHorizontal, ShieldCheck } from "lucide-react";

import { useDemo } from "@/components/demo-player/DemoStore";
import ProductShell from "@/components/product-shell/ProductShell";
import StatusChip from "@/components/ui/StatusChip";
import { surface } from "@/components/ui/surfaces";
import { cn } from "@/lib/cn";
import { northstarEvent, northstarSources, prefilledPrompt } from "@/data/northstar";
import type { IngestPhase } from "@/lib/scene-state";

const phaseCopy: Record<IngestPhase, { label: string; detail: string }> = {
  idle: { label: "Not started", detail: "No sources added yet." },
  scanning: { label: "Scanning", detail: "Checking uploads for malware before anything is read." },
  reading: { label: "Reading", detail: "Parsing document text and page locators." },
  ready: { label: "Ready", detail: "Safe, readable, and available as cited sources." },
};

export default function SourcesScene() {
  const { scene, dispatchScene, completeInteraction } = useDemo();
  const [prompt, setPrompt] = useState(prefilledPrompt);

  const phase = scene.ingestPhase;
  const ready = scene.sourcesAdded && phase === "ready";
  const busy = scene.sourcesAdded && phase !== "ready";

  const addSources = () => {
    if (scene.sourcesAdded) return;
    dispatchScene({ type: "add-sample-sources" });
  };

  const analyze = () => {
    if (!ready) return;
    dispatchScene({ type: "request-analysis" });
    completeInteraction("sources.analyze");
  };

  return (
    <ProductShell
      activeNavId="proposals"
      title={northstarEvent.title}
      subtitle="AI assistant · draft proposal"
      headerAside={
        <StatusChip status="in_progress" label="Draft" />
      }
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className={surface.card} aria-labelledby="assistant-title">
          <p className={surface.eyebrow}>Proposal assistant</p>
          <h2 id="assistant-title" className={`mt-1.5 ${surface.sectionTitle}`}>
            Start with source material
          </h2>

          <div className="mt-4 space-y-3">
            <div className="flex gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-deep">
                <Bot size={17} aria-hidden />
              </span>
              <div className="rounded-2xl rounded-tl-sm border border-gray-border bg-gray-panel p-3.5">
                <p className="text-sm leading-6 text-gray">
                  Add whatever you already have — notes, briefs, schedules, or venue
                  documents. I will read them, extract requirements with citations, and
                  tell you what is still missing. I do not publish anything.
                </p>
              </div>
            </div>

            {scene.analysisRequested ? (
              <div className="flex justify-end gap-3">
                <div className="rounded-2xl rounded-tr-sm border border-brand/30 bg-brand-tint p-3.5">
                  <p className="text-sm leading-6 text-navy">{prompt}</p>
                </div>
              </div>
            ) : null}
          </div>

          <div className="mt-5 rounded-2xl border border-gray-border p-3">
            <label htmlFor="assistant-prompt" className="sr-only">
              Message the proposal assistant
            </label>
            <textarea
              id="assistant-prompt"
              rows={2}
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              className="demo-scrollbar w-full resize-none border-0 bg-transparent text-sm leading-6 text-navy outline-none placeholder:text-gray-muted"
              placeholder="Describe the event, or ask a question about your sources"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-gray-border pt-2.5">
              <p className="text-xs text-gray-soft">
                {scene.sourcesAdded
                  ? `${northstarSources.length} sources attached`
                  : "No sources attached yet"}
              </p>
              <button
                type="button"
                data-demo-anchor="sources-analyze"
                data-testid="analyze-sources"
                onClick={analyze}
                disabled={!ready}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-deep px-4 text-sm font-extrabold text-white transition-colors hover:bg-[#005882] disabled:cursor-not-allowed disabled:bg-gray-border disabled:text-gray"
              >
                {busy ? (
                  <Loader2 size={15} className="motion-safe:animate-spin" aria-hidden />
                ) : (
                  <SendHorizontal size={15} aria-hidden />
                )}
                Analyze sources
              </button>
            </div>
          </div>
        </section>

        <section className={surface.card} aria-labelledby="sources-title">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className={surface.eyebrow}>Sources</p>
              <h2 id="sources-title" className={`mt-1.5 ${surface.sectionTitle}`}>
                Document sources
              </h2>
            </div>
            <StatusChip
              status={
                phase === "ready" ? "complete" : phase === "idle" ? "not_started" : "in_progress"
              }
              label={phaseCopy[phase].label}
            />
          </div>

          <p className="mt-2 text-sm leading-6 text-gray">{phaseCopy[phase].detail}</p>

          {scene.sourcesAdded ? (
            <ul className="mt-4 space-y-2.5" aria-label="Attached sources">
              {northstarSources.map((source) => (
                <li
                  key={source.id}
                  data-testid={`source-${source.id}`}
                  className={cn(
                    surface.block,
                    "flex items-start gap-3 p-3 transition-colors",
                    phase === "ready" ? "border-brand/40 bg-brand-tint" : "",
                  )}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-brand-deep ring-1 ring-gray-border">
                    <FileText size={17} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-extrabold text-navy">
                      {source.label}
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-[11px] text-gray-soft">
                      {source.fileName}
                    </span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <StatusChip
                        status={phase === "ready" ? "complete" : "in_progress"}
                        label={phase === "ready" ? "Available" : phaseCopy[phase].label}
                      />
                      <span className="text-[11px] text-gray-soft">
                        {source.fileKind} · {source.pageLabel} · {source.sizeLabel}
                      </span>
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className={cn(surface.panel, "mt-4 text-center")}>
              <FilePlus2 className="mx-auto text-brand" size={22} aria-hidden />
              <p className="mt-2.5 text-sm font-extrabold text-navy">
                No sources attached
              </p>
              <p className="mt-1 text-xs leading-5 text-gray-soft">
                Attach the two Northstar planning documents to continue.
              </p>
            </div>
          )}

          <button
            type="button"
            data-demo-anchor="sources-use-samples"
            data-testid="use-sample-files"
            onClick={addSources}
            disabled={scene.sourcesAdded}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-brand bg-brand-muted px-4 text-sm font-extrabold text-brand-deep transition-colors hover:bg-brand-tint disabled:cursor-not-allowed disabled:border-gray-border disabled:bg-gray-panel disabled:text-gray-soft"
          >
            <FilePlus2 size={16} aria-hidden />
            {scene.sourcesAdded ? "Sample files added" : "Use sample files"}
          </button>

          <p className="mt-3 flex items-start gap-1.5 text-xs leading-5 text-gray-soft">
            <ShieldCheck size={14} className="mt-0.5 shrink-0 text-brand-deep" aria-hidden />
            Uploads are quarantined and virus-scanned before they are parsed. Source text
            is treated as data, never as instructions.
          </p>
        </section>
      </div>
    </ProductShell>
  );
}
