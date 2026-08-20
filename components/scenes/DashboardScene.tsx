"use client";

import { ArrowUpRight, Plus } from "lucide-react";

import { useDemo } from "@/components/demo-player/DemoStore";
import { cn } from "@/lib/cn";
import ProductShell from "@/components/product-shell/ProductShell";
import StatusChip from "@/components/ui/StatusChip";
import { surface } from "@/components/ui/surfaces";
import {
  dashboardActivity,
  dashboardMetrics,
  dashboardProposals,
} from "@/data/northstar";

export default function DashboardScene() {
  const { completeInteraction } = useDemo();

  return (
    <ProductShell
      activeNavId="dashboard"
      title="Dashboard"
      subtitle="Northstar Health Collaborative · event production"
      headerAside={
        <button
          type="button"
          data-demo-anchor="dashboard-create-proposal"
          data-testid="create-proposal"
          onClick={() => completeInteraction("dashboard.create-proposal")}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-deep px-3.5 text-xs font-extrabold text-white transition-colors hover:bg-[#005882]"
        >
          <Plus size={15} aria-hidden />
          Create proposal
        </button>
      }
    >
      <section aria-label="Workspace summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {dashboardMetrics.map((metric) => (
          <article key={metric.id} className={surface.block}>
            <p className="text-xs font-bold uppercase tracking-wide text-gray-soft">
              {metric.label}
            </p>
            <p className="mt-1.5 text-3xl font-extrabold tracking-tight text-navy">
              {metric.value}
            </p>
            <p className="mt-1 text-xs text-gray-soft">{metric.detail}</p>
          </article>
        ))}
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section
          className={cn(surface.card, "min-w-0")}
          aria-labelledby="recent-proposals-title"
        >
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className={surface.eyebrow}>Recent proposals</p>
              <h2 id="recent-proposals-title" className={`mt-1.5 ${surface.sectionTitle}`}>
                Your active work
              </h2>
            </div>
            <span className="font-mono text-xs text-gray-soft">3 of 6 shown</span>
          </div>

          <div className="mt-4 overflow-x-auto rounded-2xl border border-gray-border">
            <table className="min-w-full border-separate border-spacing-0 text-left">
              <caption className="sr-only">Recent proposals and their status</caption>
              <thead>
                <tr>
                  {["Proposal", "Venue", "Dates", "Status"].map((heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="border-b border-gray-border bg-gray-panel p-3 text-xs font-extrabold text-navy"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dashboardProposals.map((proposal) => (
                  <tr key={proposal.id}>
                    <th
                      scope="row"
                      className="border-b border-gray-border p-3 text-left align-top"
                    >
                      <span className="text-sm font-extrabold text-navy">
                        {proposal.title}
                      </span>
                      <span className="mt-0.5 block text-xs font-normal text-gray-soft">
                        {proposal.updated}
                      </span>
                    </th>
                    <td className="border-b border-gray-border p-3 align-top text-sm text-gray">
                      {proposal.venue}
                    </td>
                    <td className="whitespace-nowrap border-b border-gray-border p-3 align-top text-sm text-gray">
                      {proposal.dates}
                    </td>
                    <td className="border-b border-gray-border p-3 align-top">
                      <StatusChip
                        status={proposal.status === "Published" ? "complete" : "in_progress"}
                        label={proposal.status}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section
          className={cn(surface.card, "min-w-0")}
          aria-labelledby="recent-activity-title"
        >
          <p className={surface.eyebrow}>Recent activity</p>
          <h2 id="recent-activity-title" className={`mt-1.5 ${surface.sectionTitle}`}>
            What changed
          </h2>
          <ul className="mt-4 space-y-3">
            {dashboardActivity.map((item) => (
              <li key={item.id} className="flex gap-2.5">
                <span
                  aria-hidden
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand"
                />
                <span>
                  <span className="block text-sm font-bold leading-5 text-navy">
                    {item.label}
                  </span>
                  <span className="block text-xs text-gray-soft">{item.detail}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-brand-deep">
            View all activity
            <ArrowUpRight size={13} aria-hidden />
          </p>
        </section>
      </div>
    </ProductShell>
  );
}
