"use client";

import { Check, Flag, Info, Scale } from "lucide-react";

import { useDemo } from "@/components/demo-player/DemoStore";
import IntelligenceTabs, {
  useReturnToComparison,
} from "@/components/product-shell/IntelligenceTabs";
import ProductShell from "@/components/product-shell/ProductShell";
import StatusChip from "@/components/ui/StatusChip";
import { surface } from "@/components/ui/surfaces";
import { cn } from "@/lib/cn";
import {
  comparisonRequirements,
  northstarEvent,
  recommendation,
  vendorById,
  vendorResponses,
} from "@/data/northstar";

const addressedCount = (vendorId: string) =>
  comparisonRequirements.filter((requirement) =>
    requirement.assessments.some(
      (assessment) =>
        assessment.vendorId === vendorId && assessment.verdict === "addressed",
    ),
  ).length;

export default function RecommendationScene() {
  const { phase, completeInteraction, finish } = useDemo();
  const selectTab = useReturnToComparison();
  const leader = vendorById(recommendation.vendorId);

  return (
    <ProductShell
      activeNavId="proposals"
      title="Proposal intelligence"
      subtitle={`${northstarEvent.title} · comparison overview`}
      headerAside={<StatusChip status="complete" label="Run complete" />}
    >
      <IntelligenceTabs activeTab={null} onSelect={selectTab} />

      <section
        className={cn(surface.card, "mt-4 border-brand")}
        aria-labelledby="recommendation-title"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-brand-deep">
              <Scale size={14} aria-hidden />
              Recommendation
            </p>
            <h2
              id="recommendation-title"
              className="mt-2 text-xl font-extrabold leading-snug text-navy sm:text-2xl"
            >
              {recommendation.headline}
            </h2>
          </div>
          <StatusChip status="attention" label="Advisory" className="shrink-0" />
        </div>

        <div className={cn(surface.panel, "mt-4 flex flex-wrap items-center gap-x-6 gap-y-2")}>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-gray-soft">
              Recommended
            </p>
            <p className="mt-0.5 text-lg font-extrabold text-navy">{leader.name}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-gray-soft">
              Commercial total
            </p>
            <p className="mt-0.5 text-lg font-extrabold text-navy">
              {leader.commercialTotalLabel}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-gray-soft">
              Requirements addressed
            </p>
            <p className="mt-0.5 text-lg font-extrabold text-navy">
              {addressedCount(leader.id)} of {comparisonRequirements.length}
            </p>
          </div>
        </div>

        <ul className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {recommendation.reasons.map((reason) => (
            <li key={reason.id} className={cn(surface.block, "p-3.5")}>
              <p className="flex items-start gap-2 text-sm font-extrabold leading-5 text-navy">
                <Check
                  size={15}
                  strokeWidth={3}
                  className="mt-0.5 shrink-0 text-brand-deep"
                  aria-hidden
                />
                {reason.title}
              </p>
              <p className="mt-1.5 text-xs leading-5 text-gray">{reason.detail}</p>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-border pt-4">
          <p className="flex items-start gap-2 text-sm font-extrabold leading-6 text-navy">
            <Info size={16} className="mt-0.5 shrink-0 text-navy" aria-hidden />
            Advisory decision support. {recommendation.disclaimer}
          </p>
          <button
            type="button"
            data-demo-anchor="recommendation-finish"
            data-testid="finish-tour"
            onClick={() => {
              if (phase === "explore") finish();
              else completeInteraction("recommendation.finish");
            }}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-brand-deep px-4 text-sm font-extrabold text-white transition-colors hover:bg-[#005882]"
          >
            <Flag size={15} aria-hidden />
            Finish tour
          </button>
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className={surface.card} aria-labelledby="alternatives-title">
          <p className={surface.eyebrow}>Alternatives</p>
          <h2 id="alternatives-title" className={`mt-1.5 ${surface.sectionTitle}`}>
            Why the others rank lower
          </h2>
          <ul className="mt-4 space-y-2.5">
            {recommendation.alternatives.map((alternative) => {
              const vendor = vendorById(alternative.vendorId);
              return (
                <li key={alternative.vendorId} className={cn(surface.block, "p-3.5")}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-navy">{vendor.name}</p>
                    <span className="font-mono text-xs text-gray-soft">
                      {vendor.commercialTotalLabel}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-6 text-gray">{alternative.note}</p>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={surface.card} aria-labelledby="coverage-title">
          <p className={surface.eyebrow}>Coverage</p>
          <h2 id="coverage-title" className={`mt-1.5 ${surface.sectionTitle}`}>
            Requirements addressed
          </h2>
          <ul className="mt-4 space-y-3">
            {vendorResponses.map((vendor) => {
              const count = addressedCount(vendor.id);
              const percent = Math.round((count / comparisonRequirements.length) * 100);
              return (
                <li key={vendor.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-navy">{vendor.name}</p>
                    <p className="font-mono text-xs text-gray">
                      {count} of {comparisonRequirements.length}
                    </p>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${vendor.name}: ${count} of ${comparisonRequirements.length} requirements addressed`}
                    className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-gray-panel ring-1 ring-inset ring-gray-border"
                  >
                    <div
                      className={cn(
                        "h-full rounded-full",
                        vendor.id === leader.id ? "bg-brand" : "bg-gray-soft",
                      )}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-xs leading-5 text-gray-soft">
            Coverage counts requirements a response addressed with a cited passage. It is
            not a weighted score and it does not decide the award.
          </p>
        </section>
      </div>
    </ProductShell>
  );
}
