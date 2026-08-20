"use client";

import { Check, CircleHelp, Quote } from "lucide-react";

import { useDemo } from "@/components/demo-player/DemoStore";
import ProductShell from "@/components/product-shell/ProductShell";
import StatusChip from "@/components/ui/StatusChip";
import { surface } from "@/components/ui/surfaces";
import { cn } from "@/lib/cn";
import { clarification, northstarEvent, sourceById } from "@/data/northstar";

export default function ClarificationScene() {
  const { scene, dispatchScene, completeInteraction } = useDemo();

  const chosen = scene.clarificationChoiceId;
  const applied = scene.clarificationApplied;
  const source = sourceById(clarification.citation.sourceId);

  const apply = () => {
    if (!chosen || applied) return;
    dispatchScene({ type: "apply-clarification" });
    completeInteraction("clarification.apply");
  };

  return (
    <ProductShell
      activeNavId="proposals"
      title={northstarEvent.title}
      subtitle="AI assistant · open questions"
      headerAside={
        <StatusChip
          status={applied ? "complete" : "attention"}
          label={applied ? "0 open questions" : "1 open question"}
        />
      }
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className={surface.card} aria-labelledby="key-question-title">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className={surface.eyebrow}>Key question</p>
              <h2 id="key-question-title" className={`mt-1.5 ${surface.sectionTitle}`}>
                Resolve what the brief does not answer
              </h2>
            </div>
            <StatusChip status="attention" label={`Impact · ${clarification.impact}`} />
          </div>

          <div className={cn(surface.panel, "mt-4")}>
            <p className="flex items-start gap-2 text-base font-extrabold leading-6 text-navy">
              <CircleHelp size={18} className="mt-0.5 shrink-0 text-brand-deep" aria-hidden />
              {clarification.question}
            </p>
            <p className="mt-2.5 text-sm leading-6 text-gray">{clarification.context}</p>
            <p className="mt-3 flex items-start gap-1.5 border-t border-gray-border pt-3 font-mono text-[11px] text-gray-soft">
              <Quote size={11} className="mt-0.5 shrink-0 text-brand-deep" aria-hidden />
              <span className="min-w-0 break-all">
                {source?.fileName} · {clarification.citation.section} ·{" "}
                {clarification.citation.locator}
              </span>
            </p>
          </div>

          <fieldset className="mt-4" disabled={applied}>
            <legend className="text-xs font-extrabold uppercase tracking-wide text-gray-soft">
              Choose an answer
            </legend>
            <div role="radiogroup" aria-label="Answer options" className="mt-2.5 space-y-2">
              {clarification.options.map((option) => {
                const selected = chosen === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-demo-anchor={`clarification-option-${option.id}`}
                    data-testid={`clarification-option-${option.id}`}
                    onClick={() =>
                      dispatchScene({ type: "choose-clarification", optionId: option.id })
                    }
                    className={cn(
                      "flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-colors",
                      selected
                        ? "border-brand bg-brand-tint"
                        : "border-gray-border bg-white hover:bg-gray-panel",
                      applied && !selected && "opacity-50",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2",
                        selected ? "border-brand-deep bg-brand-deep text-white" : "border-gray-border",
                      )}
                    >
                      {selected ? <Check size={12} strokeWidth={3.5} /> : null}
                    </span>
                    <span>
                      <span className="block text-sm font-extrabold text-navy">
                        {option.label}
                      </span>
                      <span className="mt-0.5 block text-xs leading-5 text-gray-soft">
                        {option.detail}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-border pt-4">
            <button
              type="button"
              data-demo-anchor="clarification-apply"
              data-testid="clarification-apply"
              onClick={apply}
              disabled={!chosen || applied}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-deep px-4 text-sm font-extrabold text-white transition-colors hover:bg-[#005882] disabled:cursor-not-allowed disabled:bg-gray-border disabled:text-gray"
            >
              {applied ? "Answer applied" : "Apply answer"}
            </button>
            <button
              type="button"
              disabled={applied}
              className="inline-flex h-11 items-center rounded-xl border border-gray-border bg-white px-4 text-sm font-extrabold text-navy transition-colors hover:bg-gray-panel disabled:opacity-50"
            >
              Skip for now
            </button>
            <p className="text-xs text-gray-soft">
              Skipping keeps the item visible as an open planning question.
            </p>
          </div>
        </section>

        <section className={surface.card} aria-labelledby="draft-impact-title">
          <p className={surface.eyebrow}>Draft</p>
          <h2 id="draft-impact-title" className={`mt-1.5 ${surface.sectionTitle}`}>
            Breakout rooms
          </h2>

          <div className={cn(surface.block, "mt-4")}>
            <p className="text-xs font-bold uppercase tracking-wide text-gray-soft">
              Harbor B and Harbor C
            </p>
            <p className="mt-1.5 text-sm leading-6 text-navy">
              Presentation display, laptop connectivity, audio reinforcement, one wireless
              lavalier, one handheld microphone, and a technician per room.
            </p>
            <p className="mt-2.5 text-sm leading-6 text-gray">
              Recording:{" "}
              <span
                className={cn(
                  "font-extrabold",
                  applied ? "text-navy" : "text-gray-soft",
                )}
                data-testid="breakout-recording-value"
              >
                {applied ? "Priced as a labeled option" : "Unresolved"}
              </span>
            </p>
          </div>

          <div
            aria-live="polite"
            className={cn(
              "mt-3 rounded-2xl border p-3.5 transition-colors",
              applied
                ? "border-brand bg-brand-tint"
                : "border-gray-border bg-gray-panel",
            )}
          >
            {applied ? (
              <p
                data-testid="clarification-confirmation"
                className="flex items-start gap-2 text-sm font-bold leading-6 text-navy"
              >
                <Check size={16} strokeWidth={3} className="mt-0.5 shrink-0 text-brand-deep" aria-hidden />
                {clarification.appliedConfirmation}
              </p>
            ) : (
              <p className="text-sm leading-6 text-gray-soft">
                The draft updates as soon as you apply an answer. Until then this item stays
                open — RFPilot will not choose on your behalf.
              </p>
            )}
          </div>
        </section>
      </div>
    </ProductShell>
  );
}
