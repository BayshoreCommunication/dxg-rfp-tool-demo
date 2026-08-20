"use client";

import { ArrowRight, CheckCircle2, Globe, Send, ShieldCheck } from "lucide-react";

import { useDemo } from "@/components/demo-player/DemoStore";
import ProductShell from "@/components/product-shell/ProductShell";
import Modal from "@/components/ui/Modal";
import StatusChip from "@/components/ui/StatusChip";
import { surface } from "@/components/ui/surfaces";
import { cn } from "@/lib/cn";
import { northstarEvent, proposalOutline } from "@/data/northstar";

export default function PublishScene() {
  const { scene, dispatchScene, completeInteraction } = useDemo();
  const published = scene.published;

  return (
    <ProductShell
      activeNavId="proposals"
      title={northstarEvent.title}
      subtitle="Final review and publish"
      headerAside={
        <StatusChip
          status={published ? "complete" : "in_progress"}
          label={published ? "Published and live" : "Draft"}
        />
      }
    >
      <section className={surface.card} aria-labelledby="final-review-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className={surface.eyebrow}>Final review</p>
            <h2 id="final-review-title" className={`mt-1.5 ${surface.sectionTitle}`}>
              Publish with human control
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray">
              RFPilot drafted this proposal. It does not publish it. Publishing is an
              explicit action you take, and it still does not select or award a vendor.
            </p>
          </div>

          {published ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-demo-anchor="publish-view-responses"
                data-testid="view-vendor-responses"
                onClick={() => completeInteraction("publish.view-responses")}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-deep px-4 text-sm font-extrabold text-white transition-colors hover:bg-[#005882]"
              >
                View vendor responses
                <ArrowRight size={15} aria-hidden />
              </button>
            </div>
          ) : (
            <button
              type="button"
              data-demo-anchor="publish-button"
              data-testid="publish-proposal"
              onClick={() => dispatchScene({ type: "open-publish-dialog" })}
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-brand-deep px-4 text-sm font-extrabold text-white transition-colors hover:bg-[#005882]"
            >
              <Send size={15} aria-hidden />
              Publish proposal
            </button>
          )}
        </div>

        <div
          aria-live="polite"
          className={cn(
            "mt-4 flex flex-wrap items-center gap-2.5 rounded-2xl border p-3.5",
            published ? "border-brand bg-brand-tint" : "border-gray-border bg-gray-panel",
          )}
        >
          <CheckCircle2
            size={18}
            className={published ? "text-brand-deep" : "text-gray-soft"}
            aria-hidden
          />
          <p className="text-sm font-bold leading-6 text-navy">
            {published
              ? "Published and live · vendors can now submit responses through a scoped link."
              : "Validation passed · required information is complete across all 7 sections."}
          </p>
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <section className={surface.card} aria-labelledby="outline-title">
          <p className={surface.eyebrow}>Proposal outline</p>
          <h2 id="outline-title" className={`mt-1.5 ${surface.sectionTitle}`}>
            What a vendor will see
          </h2>
          <ol className="mt-4 space-y-2">
            {proposalOutline.map((section, index) => (
              <li
                key={section.id}
                className={cn(surface.block, "flex items-start gap-3 p-3")}
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-gray-panel text-xs font-extrabold text-navy">
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-extrabold text-navy">
                    {section.title}
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-gray-soft">
                    {section.detail}
                  </span>
                </span>
                <StatusChip status="complete" label="Complete" className="ml-auto shrink-0" />
              </li>
            ))}
          </ol>
        </section>

        <section className={surface.card} aria-labelledby="publish-rules-title">
          <p className={surface.eyebrow}>What publishing does</p>
          <h2 id="publish-rules-title" className={`mt-1.5 ${surface.sectionTitle}`}>
            And what it does not
          </h2>
          <ul className="mt-4 space-y-2.5">
            {[
              {
                id: "does-1",
                allowed: true,
                text: "Makes the RFP readable at a scoped vendor link",
              },
              {
                id: "does-2",
                allowed: true,
                text: "Opens response submission until the stated due date",
              },
              {
                id: "not-1",
                allowed: false,
                text: "Does not email vendors — you choose recipients afterwards",
              },
              {
                id: "not-2",
                allowed: false,
                text: "Does not select, rank, or award a vendor",
              },
            ].map((rule) => (
              <li key={rule.id} className="flex items-start gap-2.5">
                <span
                  aria-hidden
                  className={cn(
                    "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-extrabold",
                    rule.allowed
                      ? "bg-brand-muted text-brand-deep"
                      : "bg-navy-muted text-navy",
                  )}
                >
                  {rule.allowed ? "✓" : "—"}
                </span>
                <span className="text-sm leading-6 text-gray">{rule.text}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-start gap-2 border-t border-gray-border pt-3.5 text-xs leading-5 text-gray-soft">
            <ShieldCheck size={14} className="mt-0.5 shrink-0 text-brand-deep" aria-hidden />
            Responses due {northstarEvent.responsesDueLabel}.
          </p>
        </section>
      </div>

      <Modal
        open={scene.publishDialogOpen}
        testId="publish-modal"
        title="Publish this proposal?"
        onClose={() => dispatchScene({ type: "close-publish-dialog" })}
        footer={
          <>
            <button
              type="button"
              onClick={() => dispatchScene({ type: "close-publish-dialog" })}
              className="inline-flex h-11 items-center rounded-xl border border-gray-border bg-white px-4 text-sm font-extrabold text-navy transition-colors hover:bg-gray-panel"
            >
              Cancel
            </button>
            <button
              type="button"
              data-testid="confirm-publish"
              onClick={() => dispatchScene({ type: "confirm-publish" })}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand-deep px-4 text-sm font-extrabold text-white transition-colors hover:bg-[#005882]"
            >
              <Globe size={15} aria-hidden />
              Publish proposal
            </button>
          </>
        }
      >
        <p>
          Publishing makes <strong className="font-extrabold text-navy">{northstarEvent.title}</strong>{" "}
          live at a scoped vendor link and opens response submission until{" "}
          {northstarEvent.responsesDueLabel}.
        </p>
        <p>
          It does not notify any vendor, and it does not select, rank, or award a vendor.
          Those remain your decisions.
        </p>
        <p className="rounded-xl border border-gray-border bg-gray-panel p-3 text-xs leading-5">
          You can unpublish or issue a revised version at any time before the due date.
        </p>
      </Modal>
    </ProductShell>
  );
}
