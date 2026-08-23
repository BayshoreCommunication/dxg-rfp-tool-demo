"use client";

import { CalendarClock, GitCompare, Paperclip, TriangleAlert } from "lucide-react";

import { useDemo } from "@/components/demo-player/DemoStore";
import ProductShell from "@/components/product-shell/ProductShell";
import StatusChip from "@/components/ui/StatusChip";
import { surface } from "@/components/ui/surfaces";
import { cn } from "@/lib/cn";
import { demoClock } from "@/data/demo-clock";
import { northstarEvent, vendorResponses } from "@/data/northstar";

export default function ResponsesScene() {
  const { dispatchScene, completeInteraction } = useDemo();

  const compare = () => {
    dispatchScene({ type: "request-comparison" });
    completeInteraction("responses.compare");
  };

  return (
    <ProductShell
      activeNavId="vendor-responses"
      title="Vendor responses"
      subtitle={`${northstarEvent.title} · ${vendorResponses.length} responses received`}
      headerAside={
        <button
          type="button"
          data-demo-anchor="responses-compare"
          data-testid="compare-responses"
          onClick={compare}
          className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-brand-deep px-3.5 text-xs font-extrabold text-white transition-colors hover:bg-[#005882]"
        >
          <GitCompare size={15} aria-hidden />
          Compare {vendorResponses.length} responses
        </button>
      }
    >
      <section className={surface.card} aria-labelledby="responses-title">
        <p className={surface.eyebrow}>Responses</p>
        <h2 id="responses-title" className={`mt-1.5 ${surface.sectionTitle}`}>
          Normalized into one shape
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-gray">
          Every response is read the same way: version, when it arrived, its commercial
          total, how much of it could actually be parsed, and anything that needs a human
          to look at it. Totals are quoted as submitted; nothing is estimated.
        </p>
        <p className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-xl border border-gray-border bg-gray-panel px-3 py-2 text-xs font-bold text-gray">
          <CalendarClock size={14} aria-hidden className="shrink-0" />
          The demo skips ahead: the response window closed{" "}
          {demoClock.responsesDueShort}, and these arrived in the days before it.
        </p>
      </section>

      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {vendorResponses.map((vendor) => (
          <article
            key={vendor.id}
            data-testid={`response-${vendor.id}`}
            className={cn(surface.card, "flex flex-col")}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-base font-extrabold leading-snug text-navy">
                  {vendor.name}
                </h3>
                <p className="mt-0.5 font-mono text-[11px] text-gray-soft">
                  {vendor.version} · {vendor.receivedLabel}
                </p>
              </div>
              <StatusChip
                status={vendor.sourceReadiness === "ready" ? "complete" : "partial"}
                label={vendor.sourceReadinessLabel}
              />
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-2">
              <div className={cn(surface.panel, "p-3")}>
                <dt className="text-[11px] font-bold uppercase tracking-wide text-gray-soft">
                  Commercial total
                </dt>
                <dd className="mt-0.5 text-xl font-extrabold tracking-tight text-navy">
                  {vendor.commercialTotalLabel}
                </dd>
              </div>
              <div className={cn(surface.panel, "p-3")}>
                <dt className="text-[11px] font-bold uppercase tracking-wide text-gray-soft">
                  Attachments
                </dt>
                <dd className="mt-0.5 flex items-center gap-1.5 text-xl font-extrabold tracking-tight text-navy">
                  <Paperclip size={15} className="text-gray-soft" aria-hidden />
                  {vendor.attachments}
                </dd>
              </div>
            </dl>

            <p className="mt-3 text-sm leading-6 text-gray">{vendor.summary}</p>

            <div className="mt-4 border-t border-gray-border pt-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wide text-gray-soft">
                Attention flags
              </p>
              {vendor.flags.length === 0 ? (
                <p className="mt-1.5 text-sm text-gray">
                  None. Every required field was read from a cited passage.
                </p>
              ) : (
                <ul className="mt-1.5 space-y-1.5">
                  {vendor.flags.map((flag) => (
                    <li key={flag} className="flex items-start gap-2 text-sm leading-6 text-navy">
                      <TriangleAlert
                        size={14}
                        className="mt-1 shrink-0 text-navy"
                        aria-hidden
                      />
                      {flag}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        ))}
      </div>

      <p className="mt-4 text-xs leading-5 text-gray-soft">
        A lower total is not automatically a better response. The comparison in the next
        step checks each requirement against the passage that supports it.
      </p>
    </ProductShell>
  );
}
