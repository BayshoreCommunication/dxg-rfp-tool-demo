"use client";

import { CircleHelp, Info, Lock, TriangleAlert } from "lucide-react";

import { useDemo } from "@/components/demo-player/DemoStore";
import ProductShell from "@/components/product-shell/ProductShell";
import StatusChip from "@/components/ui/StatusChip";
import { surface } from "@/components/ui/surfaces";
import { cn } from "@/lib/cn";
import { northstarEvent, readiness } from "@/data/northstar";

const total =
  readiness.confirmedCount + readiness.assumptionCount + readiness.openItemCount;
const confirmedPercent = Math.round((readiness.confirmedCount / total) * 100);

export default function ReadinessScene() {
  const { dispatchScene, completeInteraction } = useDemo();

  const review = () => {
    dispatchScene({ type: "review-readiness" });
    completeInteraction("readiness.review");
  };

  return (
    <ProductShell
      activeNavId="proposals"
      title={northstarEvent.title}
      subtitle="Readiness and guidance"
      headerAside={<StatusChip status="in_progress" label="Draft · not published" />}
    >
      <section className={surface.card} aria-labelledby="readiness-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className={surface.eyebrow}>Readiness</p>
            <h2 id="readiness-title" className={`mt-1.5 ${surface.sectionTitle}`}>
              Review readiness before anything goes live
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray">
              This is a completeness view of your own draft, not a procurement score. It
              counts what your sources confirmed, what RFPilot had to assume, and what is
              still an open decision.
            </p>
          </div>
          <button
            type="button"
            data-demo-anchor="readiness-review"
            data-testid="review-final-proposal"
            onClick={review}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-brand-deep px-4 text-sm font-extrabold text-white transition-colors hover:bg-[#005882]"
          >
            Review final proposal
          </button>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            {
              id: "confirmed",
              label: "Confirmed requirements",
              value: readiness.confirmedCount,
              detail: "Each backed by a cited passage",
              status: "complete" as const,
              icon: Info,
            },
            {
              id: "assumptions",
              label: "Assumptions",
              value: readiness.assumptionCount,
              detail: "Stated in the RFP so vendors can price them",
              status: "partial" as const,
              icon: TriangleAlert,
            },
            {
              id: "open",
              label: "Open planning items",
              value: readiness.openItemCount,
              detail: "Waiting on a decision from your team",
              status: "attention" as const,
              icon: CircleHelp,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.id}
                data-testid={`readiness-${card.id}`}
                className={cn(surface.block, "flex flex-col gap-1.5")}
              >
                <span className="flex items-center gap-2">
                  <Icon size={15} className="text-brand-deep" aria-hidden />
                  <span className="text-xs font-bold uppercase tracking-wide text-gray-soft">
                    {card.label}
                  </span>
                </span>
                <span className="text-3xl font-extrabold tracking-tight text-navy">
                  {card.value}
                </span>
                <span className="text-xs leading-5 text-gray-soft">{card.detail}</span>
                <StatusChip status={card.status} className="mt-1 self-start" />
              </article>
            );
          })}
        </div>

        <div className="mt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-extrabold uppercase tracking-wide text-gray-soft">
              Draft completeness
            </p>
            <p className="font-mono text-xs text-gray">
              {readiness.confirmedCount} of {total} items confirmed
            </p>
          </div>
          <div
            role="progressbar"
            aria-valuenow={confirmedPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Share of draft items confirmed by a cited source"
            className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-gray-panel ring-1 ring-inset ring-gray-border"
          >
            <div
              className="h-full rounded-full bg-brand"
              style={{ width: `${confirmedPercent}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs leading-5 text-gray-soft">
            A completeness measure of this draft only. It does not rate vendors, predict
            outcomes, or represent an objective procurement score.
          </p>
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className={surface.card} aria-labelledby="assumptions-title">
          <p className={surface.eyebrow}>Assumptions</p>
          <h2 id="assumptions-title" className={`mt-1.5 ${surface.sectionTitle}`}>
            Stated, not hidden
          </h2>
          <ul className="mt-4 space-y-2.5">
            {readiness.assumptions.map((item) => (
              <li key={item.id} className={cn(surface.block, "p-3.5")}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="text-sm font-extrabold text-navy">{item.title}</p>
                  <StatusChip status="partial" label="Assumption" />
                </div>
                <p className="mt-1.5 text-sm leading-6 text-gray">{item.detail}</p>
                <p className="mt-2 font-mono text-[11px] text-gray-soft">{item.source}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={surface.card} aria-labelledby="open-items-title">
          <p className={surface.eyebrow}>Open planning items</p>
          <h2 id="open-items-title" className={`mt-1.5 ${surface.sectionTitle}`}>
            Your decision to make
          </h2>
          <ul className="mt-4 space-y-2.5">
            {readiness.openItems.map((item) => (
              <li key={item.id} className={cn(surface.block, "p-3.5")}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="text-sm font-extrabold text-navy">{item.title}</p>
                  <StatusChip status="attention" label="Open" />
                </div>
                <p className="mt-1.5 text-sm leading-6 text-gray">{item.detail}</p>
                <p className="mt-2 font-mono text-[11px] text-gray-soft">{item.source}</p>
              </li>
            ))}
          </ul>

          <p className="mt-4 flex items-start gap-2 rounded-2xl border border-navy bg-white p-3.5 text-sm font-extrabold leading-6 text-navy">
            <Lock size={16} className="mt-0.5 shrink-0" aria-hidden />
            Nothing is published automatically.
          </p>
        </section>
      </div>
    </ProductShell>
  );
}
