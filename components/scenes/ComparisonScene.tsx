"use client";

import {
  ArrowRight,
  FileSearch,
  Quote,
  ShieldAlert,
  TriangleAlert,
  UserCheck,
} from "lucide-react";

import { useDemo } from "@/components/demo-player/DemoStore";
import ProductShell from "@/components/product-shell/ProductShell";
import Drawer from "@/components/ui/Drawer";
import StatusChip, { type DemoStatus } from "@/components/ui/StatusChip";
import { surface } from "@/components/ui/surfaces";
import { cn } from "@/lib/cn";
import {
  comparisonRequirements,
  gatedRequirementId,
  northstarEvent,
  recommendation,
  vendorById,
  vendorResponses,
  type ComparisonRequirement,
  type Verdict,
} from "@/data/northstar";
import { intelligenceTabs, type IntelligenceTab } from "@/lib/scene-state";

const verdictLabel: Record<Verdict, string> = {
  addressed: "Addressed",
  partially_addressed: "Partially addressed",
  missing: "Missing",
};

const verdictStatus: Record<Verdict, DemoStatus> = {
  addressed: "complete",
  partially_addressed: "partial",
  missing: "unavailable",
};

const tabLabel: Record<IntelligenceTab, string> = {
  overview: "Overview",
  requirements: "Requirements",
  technical: "Technical",
  commercial: "Commercial",
  risks: "Risks",
  evaluation: "Evaluation",
  reports: "Reports",
};

const requirementsForTab = (tab: IntelligenceTab): ComparisonRequirement[] => {
  if (tab === "technical") {
    return comparisonRequirements.filter((item) => item.category === "Technical");
  }
  if (tab === "commercial") {
    return comparisonRequirements.filter((item) => item.category === "Commercial");
  }
  return comparisonRequirements;
};

function InspectButton({
  requirementId,
  onOpen,
  variant,
  testId,
}: {
  requirementId: string;
  onOpen: () => void;
  variant: "table" | "card";
  testId: string;
}) {
  return (
    <button
      type="button"
      data-demo-anchor={`comparison-inspect-${requirementId}`}
      data-testid={testId}
      onClick={onOpen}
      className={cn(
        "inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-gray-border bg-white px-3 py-2 text-[11px] font-extrabold text-brand-deep transition-colors hover:border-brand hover:bg-brand-muted",
        variant === "card" && "w-full justify-center text-xs",
      )}
    >
      <FileSearch size={12} aria-hidden />
      Inspect citations
    </button>
  );
}

export default function ComparisonScene() {
  const { scene, dispatchScene, completeInteraction, next } = useDemo();

  const tab = scene.intelligenceTab;
  const rows = requirementsForTab(tab);

  const openRequirement = comparisonRequirements.find(
    (item) => item.id === scene.openEvidenceRequirementId,
  );

  const inspect = (requirementId: string) => {
    dispatchScene({ type: "open-evidence", requirementId });
    if (requirementId === gatedRequirementId) {
      completeInteraction("comparison.inspect-citations");
    }
  };

  const closeEvidence = () => {
    dispatchScene({ type: "close-evidence" });
  };

  const closeAndContinue = () => {
    closeEvidence();
    next();
  };

  const failingGate = comparisonRequirements
    .filter((item) => item.eligibilityGate)
    .flatMap((item) =>
      item.assessments
        .filter((assessment) => assessment.verdict === "missing")
        .map((assessment) => ({ requirement: item, assessment })),
    );

  const reviewFlags = comparisonRequirements.flatMap((item) =>
    item.assessments
      .filter((assessment) => assessment.needsHumanReview)
      .map((assessment) => ({ requirement: item, assessment })),
  );

  return (
    <ProductShell
      activeNavId="proposals"
      title="Proposal intelligence"
      subtitle={`${northstarEvent.title} · comparison run 2 · ${vendorResponses.length} respondents`}
      headerAside={<StatusChip status="complete" label="Run complete" />}
    >
      <nav
        aria-label="Comparison sections"
        data-testid="comparison-tabs"
        className="demo-scrollbar overflow-x-auto overscroll-x-contain"
      >
        <ul className="flex min-w-max items-center gap-1 rounded-2xl border border-gray-border bg-white p-1">
          {intelligenceTabs.map((item) => (
            <li key={item}>
              <button
                type="button"
                onClick={() => dispatchScene({ type: "set-intelligence-tab", tab: item })}
                aria-current={tab === item ? "page" : undefined}
                data-testid={`intelligence-tab-${item}`}
                className={cn(
                  "min-h-11 rounded-xl px-3.5 py-2 text-xs font-extrabold transition-colors",
                  tab === item
                    ? "bg-navy text-white"
                    : "text-gray hover:bg-gray-panel hover:text-navy",
                )}
              >
                {tabLabel[item]}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Eligibility gate */}
      <section
        className={cn(surface.card, "mt-4 border-navy")}
        aria-labelledby="eligibility-title"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-navy">
              <ShieldAlert size={14} aria-hidden />
              Eligibility gate
            </p>
            <h2 id="eligibility-title" className={`mt-1.5 ${surface.sectionTitle}`}>
              Backup general-session stream path
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray">
              A mandatory requirement from the venue addendum. A response that does not
              state a backup path is recorded as{" "}
              <strong className="font-extrabold text-navy">not stated</strong> — compliance
              is never inferred from silence.
            </p>
          </div>
          <div className="shrink-0">
            <InspectButton
              requirementId={gatedRequirementId}
              variant="table"
              testId="inspect-gate"
              onOpen={() => inspect(gatedRequirementId)}
            />
          </div>
        </div>

        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {comparisonRequirements
            .find((item) => item.id === gatedRequirementId)!
            .assessments.map((assessment) => (
              <li
                key={assessment.vendorId}
                className={cn(
                  surface.block,
                  "p-3",
                  assessment.verdict === "missing" && "border-navy bg-navy-muted",
                )}
              >
                <p className="truncate text-sm font-extrabold text-navy">
                  {vendorById(assessment.vendorId).name}
                </p>
                <StatusChip
                  status={verdictStatus[assessment.verdict]}
                  label={
                    assessment.verdict === "missing"
                      ? "Fails gate · not stated"
                      : "Passes gate"
                  }
                  className="mt-1.5"
                />
              </li>
            ))}
        </ul>
      </section>

      {/* Tab bodies */}
      {tab === "overview" ? (
        <section className={cn(surface.card, "mt-4")} aria-labelledby="overview-title">
          <p className={surface.eyebrow}>Run overview</p>
          <h2 id="overview-title" className={`mt-1.5 ${surface.sectionTitle}`}>
            What this comparison covers
          </h2>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: "Requirements compared", value: String(comparisonRequirements.length) },
              { label: "Responses in run", value: String(vendorResponses.length) },
              { label: "Human-review flags", value: String(reviewFlags.length) },
            ].map((item) => (
              <div key={item.label} className={cn(surface.panel, "p-3.5")}>
                <dt className="text-[11px] font-bold uppercase tracking-wide text-gray-soft">
                  {item.label}
                </dt>
                <dd className="mt-0.5 text-2xl font-extrabold tracking-tight text-navy">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm leading-6 text-gray">
            Each cell records a verdict, the rationale RFPilot persisted, and the vendor
            passage it came from. Open Requirements to read them side by side.
          </p>
        </section>
      ) : null}

      {tab === "risks" ? (
        <section className={cn(surface.card, "mt-4")} aria-labelledby="risks-title">
          <p className={surface.eyebrow}>Risks</p>
          <h2 id="risks-title" className={`mt-1.5 ${surface.sectionTitle}`}>
            Where a human needs to look
          </h2>
          <ul className="mt-4 space-y-2.5">
            {failingGate.map(({ requirement, assessment }) => (
              <li
                key={`${requirement.id}-${assessment.vendorId}`}
                className={cn(surface.block, "border-navy p-3.5")}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="text-sm font-extrabold text-navy">
                    {vendorById(assessment.vendorId).name} · {requirement.title}
                  </p>
                  <StatusChip status="unavailable" label="Fails eligibility gate" />
                </div>
                <p className="mt-1.5 text-sm leading-6 text-gray">{assessment.rationale}</p>
              </li>
            ))}
            {reviewFlags.map(({ requirement, assessment }) => (
              <li
                key={`${requirement.id}-${assessment.vendorId}`}
                className={cn(surface.block, "p-3.5")}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="text-sm font-extrabold text-navy">
                    {vendorById(assessment.vendorId).name} · {requirement.title}
                  </p>
                  <StatusChip status="attention" label="Human review" />
                </div>
                <p className="mt-1.5 text-sm leading-6 text-gray">{assessment.reviewReason}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {tab === "evaluation" ? (
        <section className={cn(surface.card, "mt-4")} aria-labelledby="evaluation-title">
          <p className={surface.eyebrow}>Evaluation</p>
          <h2 id="evaluation-title" className={`mt-1.5 ${surface.sectionTitle}`}>
            Advisory only
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray">
            RFPilot summarises coverage, risk, and commercial position. It does not compute
            a winner, and it does not award. {recommendation.disclaimer}
          </p>
          <ul className="mt-4 space-y-2">
            {vendorResponses.map((vendor) => {
              const addressed = comparisonRequirements.filter((requirement) =>
                requirement.assessments.some(
                  (assessment) =>
                    assessment.vendorId === vendor.id && assessment.verdict === "addressed",
                ),
              ).length;
              return (
                <li
                  key={vendor.id}
                  className={cn(surface.block, "flex flex-wrap items-center justify-between gap-2 p-3.5")}
                >
                  <span className="text-sm font-extrabold text-navy">{vendor.name}</span>
                  <span className="font-mono text-xs text-gray">
                    {addressed}/{comparisonRequirements.length} addressed ·{" "}
                    {vendor.commercialTotalLabel}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {tab === "reports" ? (
        <section className={cn(surface.card, "mt-4")} aria-labelledby="reports-title">
          <p className={surface.eyebrow}>Reports</p>
          <h2 id="reports-title" className={`mt-1.5 ${surface.sectionTitle}`}>
            Export the evidence, not just the answer
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray">
            A report carries every verdict together with the passage behind it, so a
            procurement decision can be defended later. Export is disabled in this demo.
          </p>
          <div className={cn(surface.panel, "mt-4 flex flex-wrap gap-2 p-3.5")}>
            {["Executive summary", "Requirement matrix", "Evidence appendix"].map((item) => (
              <span
                key={item}
                className="inline-flex items-center rounded-xl border border-gray-border bg-white px-3 py-2 text-xs font-extrabold text-gray-soft"
              >
                {item}
              </span>
            ))}
          </div>
        </section>
      ) : null}

      {tab === "requirements" || tab === "technical" || tab === "commercial" ? (
        <section className={cn(surface.card, "mt-4")} aria-labelledby="matrix-title">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className={surface.eyebrow}>Comparison</p>
              <h2 id="matrix-title" className={`mt-1.5 ${surface.sectionTitle}`}>
                Requirement matrix
              </h2>
            </div>
            <span className="font-mono text-xs text-gray-soft">
              {rows.length} requirements · {vendorResponses.length} responses
            </span>
          </div>

          {/* Desktop: matrix */}
          <div
            data-testid="comparison-table"
            className="demo-scrollbar mt-4 hidden overflow-x-auto rounded-2xl border border-gray-border xl:block"
          >
            <table className="min-w-full border-separate border-spacing-0 text-left">
              <caption className="sr-only">
                Requirement verdicts for each vendor response
              </caption>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="sticky left-0 z-10 min-w-[280px] border-b border-r border-gray-border bg-gray-panel p-3 text-xs font-extrabold text-navy"
                  >
                    Requirement
                  </th>
                  {vendorResponses.map((vendor) => (
                    <th
                      key={vendor.id}
                      scope="col"
                      className="min-w-[210px] border-b border-gray-border bg-gray-panel p-3 align-top text-xs font-extrabold text-navy"
                    >
                      {vendor.name}
                      <span className="mt-0.5 block font-mono text-[11px] font-normal text-gray-soft">
                        {vendor.version}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((requirement) => (
                  <tr key={requirement.id}>
                    <th
                      scope="row"
                      className="sticky left-0 z-10 border-b border-r border-gray-border bg-white p-3 text-left align-top"
                    >
                      <span className="block text-sm font-extrabold leading-5 text-navy">
                        {requirement.title}
                      </span>
                      <span className="mt-1 block text-[11px] font-normal text-gray-soft">
                        {requirement.category}
                        {requirement.mandatory ? " · Mandatory" : ""}
                        {requirement.eligibilityGate ? " · Eligibility gate" : ""}
                      </span>
                      <span className="mt-2 block">
                        <InspectButton
                          requirementId={requirement.id}
                          variant="table"
                          testId={`inspect-${requirement.id}-table`}
                          onOpen={() => inspect(requirement.id)}
                        />
                      </span>
                    </th>
                    {vendorResponses.map((vendor) => {
                      const assessment = requirement.assessments.find(
                        (item) => item.vendorId === vendor.id,
                      );
                      if (!assessment) return <td key={vendor.id} />;
                      return (
                        <td
                          key={vendor.id}
                          className="border-b border-gray-border p-3 align-top"
                        >
                          <StatusChip
                            status={verdictStatus[assessment.verdict]}
                            label={verdictLabel[assessment.verdict]}
                          />
                          {assessment.needsHumanReview ? (
                            <StatusChip
                              status="attention"
                              label="Human review"
                              className="ml-1.5 mt-1.5"
                            />
                          ) : null}
                          <p className="mt-2 text-xs leading-5 text-gray">
                            {assessment.rationale}
                          </p>
                          <p className="mt-2 font-mono text-[11px] text-gray-soft">
                            {assessment.evidence
                              ? assessment.evidence.locator
                              : "No source passage stored"}
                          </p>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile: one card per requirement, vendors stacked inside */}
          <ul data-testid="comparison-cards" className="mt-4 space-y-3 xl:hidden">
            {rows.map((requirement) => (
              <li key={requirement.id} className={cn(surface.block, "p-3.5")}>
                <p className="text-sm font-extrabold leading-5 text-navy">
                  {requirement.title}
                </p>
                <p className="mt-1 text-[11px] text-gray-soft">
                  {requirement.category}
                  {requirement.mandatory ? " · Mandatory" : ""}
                  {requirement.eligibilityGate ? " · Eligibility gate" : ""}
                </p>
                <ul className="mt-3 space-y-2">
                  {requirement.assessments.map((assessment) => (
                    <li
                      key={assessment.vendorId}
                      className="rounded-xl border border-gray-border bg-gray-panel p-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-navy">
                          {vendorById(assessment.vendorId).name}
                        </p>
                        <StatusChip
                          status={verdictStatus[assessment.verdict]}
                          label={verdictLabel[assessment.verdict]}
                        />
                      </div>
                      {assessment.needsHumanReview ? (
                        <StatusChip status="attention" label="Human review" className="mt-2" />
                      ) : null}
                      <p className="mt-2 text-xs leading-5 text-gray">
                        {assessment.rationale}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="mt-3">
                  <InspectButton
                    requirementId={requirement.id}
                    variant="card"
                    testId={`inspect-${requirement.id}-card`}
                    onOpen={() => inspect(requirement.id)}
                  />
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-3 text-xs leading-5 text-gray-soft">
            Verdicts describe what each response states. Nothing is scored, averaged, or
            estimated, and a missing passage is never read as compliance.
          </p>
        </section>
      ) : null}

      <Drawer
        open={Boolean(openRequirement)}
        testId="evidence-drawer"
        eyebrow="Source evidence"
        title={openRequirement?.title ?? "Requirement"}
        subtitle={openRequirement?.sourceLabel}
        onClose={closeEvidence}
        footer={
          openRequirement?.id === gatedRequirementId ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-bold leading-5 text-gray-soft">
                Evidence reviewed. Continue to the recommendation.
              </p>
              <button
                type="button"
                onClick={closeAndContinue}
                data-testid="evidence-close-continue"
                className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-deep px-4 text-sm font-extrabold text-white transition-colors hover:bg-[#005882] sm:w-auto"
              >
                Close &amp; continue to step 9
                <ArrowRight size={15} aria-hidden />
              </button>
            </div>
          ) : undefined
        }
      >
        {openRequirement
          ? openRequirement.assessments.map((assessment) => {
              const vendor = vendorById(assessment.vendorId);
              return (
                <article
                  key={assessment.vendorId}
                  data-testid={`evidence-${assessment.vendorId}`}
                  className={surface.block}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-navy">{vendor.name}</p>
                    <StatusChip
                      status={verdictStatus[assessment.verdict]}
                      label={verdictLabel[assessment.verdict]}
                    />
                  </div>

                  <p className="mt-2.5 text-xs font-extrabold uppercase tracking-wide text-gray-soft">
                    Persisted rationale
                  </p>
                  <p className="mt-1 text-sm leading-6 text-gray">{assessment.rationale}</p>

                  {assessment.evidence ? (
                    <>
                      <p className="mt-3 flex items-center gap-1.5 font-mono text-[11px] text-gray-soft">
                        <Quote size={11} className="text-brand-deep" aria-hidden />
                        {assessment.evidence.locator}
                      </p>
                      <blockquote className="mt-1.5 border-l-2 border-brand pl-3 text-sm leading-6 text-gray">
                        {assessment.evidence.excerpt}
                      </blockquote>
                    </>
                  ) : (
                    <p className="mt-3 flex items-start gap-2 rounded-xl border border-navy bg-navy-muted p-3 text-sm leading-6 text-navy">
                      <TriangleAlert size={15} className="mt-0.5 shrink-0" aria-hidden />
                      No source passage stored. The requirement reads as not stated.
                    </p>
                  )}

                  {assessment.needsHumanReview ? (
                    <p className="mt-3 flex items-start gap-2 border-t border-gray-border pt-3 text-sm leading-6 text-navy">
                      <UserCheck size={15} className="mt-0.5 shrink-0 text-navy" aria-hidden />
                      <span>
                        <strong className="font-extrabold">Flagged for human review.</strong>{" "}
                        {assessment.reviewReason}
                      </span>
                    </p>
                  ) : null}
                </article>
              );
            })
          : null}
      </Drawer>
    </ProductShell>
  );
}
