"use client";

import { Bot, FileText, Quote, Sparkles } from "lucide-react";

import { useDemo } from "@/components/demo-player/DemoStore";
import ProductShell from "@/components/product-shell/ProductShell";
import Drawer from "@/components/ui/Drawer";
import StatusChip from "@/components/ui/StatusChip";
import { surface } from "@/components/ui/surfaces";
import { cn } from "@/lib/cn";
import {
  extractedFacts,
  northstarEvent,
  prefilledPrompt,
  sourceById,
} from "@/data/northstar";

export default function RequirementsScene() {
  const { scene, dispatchScene, completeInteraction } = useDemo();

  const openFact = extractedFacts.find((fact) => fact.id === scene.openFactCitationId);
  const openSource = openFact ? sourceById(openFact.citation.sourceId) : undefined;

  const openCitation = (factId: string) => {
    dispatchScene({ type: "open-fact-citation", factId });
    completeInteraction("requirements.open-citation");
  };

  return (
    <ProductShell
      activeNavId="proposals"
      title={northstarEvent.title}
      subtitle="AI assistant · cited extraction"
      headerAside={<StatusChip status="in_progress" label="Draft" />}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <section className={surface.card} aria-labelledby="assistant-response-title">
          <p className={surface.eyebrow}>Assistant</p>
          <h2 id="assistant-response-title" className={`mt-1.5 ${surface.sectionTitle}`}>
            What I found
          </h2>

          <div className="mt-4 flex justify-end">
            <p className="rounded-2xl rounded-tr-sm border border-brand/30 bg-brand-tint p-3.5 text-sm leading-6 text-navy">
              {prefilledPrompt}
            </p>
          </div>

          <div className="mt-3 flex gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand/10 text-brand-deep">
              <Bot size={17} aria-hidden />
            </span>
            <div className="min-w-0 rounded-2xl rounded-tl-sm border border-gray-border bg-gray-panel p-3.5">
              <p className="text-sm leading-6 text-gray">
                I read both documents and drafted the RFP from what they actually say.
                I extracted <strong className="font-extrabold text-navy">9 requirements</strong>{" "}
                with citations, carried{" "}
                <strong className="font-extrabold text-navy">2 assumptions</strong> where the
                sources were incomplete, and left{" "}
                <strong className="font-extrabold text-navy">1 planning question</strong> for
                you to answer.
              </p>
              <p className="mt-2.5 text-sm leading-6 text-gray">
                Where the addendum is more specific than the brief, I used the addendum:
                it states that vendors should use it for labor planning, equipment
                selection, and investment assumptions.
              </p>
            </div>
          </div>

          <div className={cn(surface.panel, "mt-4")}>
            <p className="flex items-center gap-1.5 text-sm font-extrabold text-navy">
              <Sparkles size={15} className="text-brand-deep" aria-hidden />
              How to read this
            </p>
            <p className="mt-1.5 text-xs leading-5 text-gray">
              Every requirement below exists because a source says so. Open any citation to
              read the passage it came from. Nothing here is inferred from a requirement
              that was not written down.
            </p>
          </div>
        </section>

        <section className={surface.card} aria-labelledby="draft-context-title">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className={surface.eyebrow}>Proposal context</p>
              <h2 id="draft-context-title" className={`mt-1.5 ${surface.sectionTitle}`}>
                Cited requirements
              </h2>
            </div>
            <span className="font-mono text-xs text-gray-soft">
              {extractedFacts.length} extracted
            </span>
          </div>

          <ul className="mt-4 space-y-2.5">
            {extractedFacts.map((fact) => {
              const source = sourceById(fact.citation.sourceId);
              return (
                <li
                  key={fact.id}
                  data-testid={`fact-${fact.id}`}
                  className={cn(surface.block, "p-3.5")}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="text-xs font-bold uppercase tracking-wide text-gray-soft">
                      {fact.label}
                    </p>
                    <StatusChip
                      status={fact.kind === "confirmed" ? "complete" : "partial"}
                      label={fact.kind === "confirmed" ? "Confirmed" : "Assumption"}
                    />
                  </div>
                  <p className="mt-1 text-sm font-bold leading-6 text-navy">{fact.value}</p>
                  <button
                    type="button"
                    data-demo-anchor={`fact-citation-${fact.id}`}
                    data-testid={`fact-citation-${fact.id}`}
                    onClick={() => openCitation(fact.id)}
                    aria-label={`View source for ${fact.label}`}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-gray-border bg-gray-panel px-2 py-1 text-[11px] font-extrabold text-brand-deep transition-colors hover:border-brand hover:bg-brand-muted"
                  >
                    <Quote size={11} aria-hidden />
                    {source?.reference ?? "Source"} · {fact.citation.section}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <Drawer
        open={Boolean(openFact)}
        testId="citation-drawer"
        eyebrow="Source evidence"
        title={openFact?.label ?? "Source"}
        subtitle={openSource?.label}
        onClose={() => dispatchScene({ type: "close-fact-citation" })}
      >
        {openFact && openSource ? (
          <>
            <article className={surface.block}>
              <p className="flex items-start gap-2 font-mono text-sm font-extrabold text-navy">
                <FileText size={15} className="mt-0.5 shrink-0 text-brand-deep" aria-hidden />
                <span className="min-w-0 break-all">{openSource.fileName}</span>
              </p>
              <p className="mt-2 font-mono text-xs text-gray-soft">
                {openFact.citation.section} · {openFact.citation.locator}
              </p>
              <blockquote className="mt-3 border-l-2 border-brand pl-3 text-sm leading-6 text-gray">
                {openFact.citation.excerpt}
              </blockquote>
            </article>

            <article className={surface.block}>
              <p className="text-xs font-extrabold uppercase tracking-wide text-gray-soft">
                Extracted value
              </p>
              <p className="mt-1.5 text-sm font-bold leading-6 text-navy">
                {openFact.value}
              </p>
              <p className="mt-2.5 text-sm leading-6 text-gray">
                Confirmed directly by the passage above. If the sources had disagreed, this
                requirement would be flagged as a conflict for a human to resolve rather
                than filled in automatically.
              </p>
            </article>
          </>
        ) : null}
      </Drawer>
    </ProductShell>
  );
}
