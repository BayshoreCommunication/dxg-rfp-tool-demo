"use client";

import {
  Copy,
  Eye,
  FileText,
  MessageSquareText,
  MousePointerClick,
  Send,
  Share2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { useDemo } from "@/components/demo-player/DemoStore";
import ProductShell from "@/components/product-shell/ProductShell";
import { greetingFor } from "@/data/demo-clock";
import { dashboardMetrics, dashboardProposals } from "@/data/northstar";
import { cn } from "@/lib/cn";
import NewProposalButton from "./NewProposalButton";

const defaultMetricPresentation: { icon: LucideIcon; className: string } = {
  icon: FileText,
  className: "bg-indigo-700",
};

const metricPresentation: Record<string, typeof defaultMetricPresentation> = {
  proposals: defaultMetricPresentation,
  "email-sent": { icon: Send, className: "bg-emerald-700" },
  "email-clicked": { icon: MousePointerClick, className: "bg-cyan-800" },
  views: { icon: Eye, className: "bg-orange-700" },
  responses: { icon: MessageSquareText, className: "bg-purple-800" },
};

const proposalViews: Record<string, number> = {
  northstar: 12,
  meridian: 34,
  cascade: 2,
};

const proposalClients: Record<string, string> = {
  northstar: "Northstar Health Collaborative",
  meridian: "Meridian Partners",
  cascade: "Cascade Clinical Network",
};

function DashboardAction({
  icon,
  label,
  emphasis = false,
}: {
  icon: ReactNode;
  label: string;
  emphasis?: boolean;
}) {
  return (
    <button
      type="button"
      disabled
      title={`${label} is available in the full product`}
      aria-label={`${label} — available in the full product`}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold disabled:cursor-not-allowed",
        emphasis
          ? "border-brand-deep bg-brand-deep px-3 text-white"
          : "w-11 border-slate-200 bg-white text-slate-500",
      )}
    >
      {icon}
      {emphasis ? <span>Share</span> : null}
    </button>
  );
}

export default function DashboardHomeScene() {
  const { phase, completeInteraction, goToStep } = useDemo();

  const openProposals = () => {
    if (phase === "explore") goToStep(2);
    else completeInteraction("dashboard.open-proposals");
  };

  return (
    <ProductShell
      activeNavId="dashboard"
      title="Dashboard"
      subtitle={greetingFor("Jordan")}
      headerMode="page"
      headerAside={
        <NewProposalButton
          onClick={() => {
            if (phase === "explore") goToStep(9);
          }}
        />
      }
    >
      <section
        aria-label="Workspace summary"
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5"
      >
        {dashboardMetrics.map((metric) => {
          const presentation = metricPresentation[metric.id] ?? defaultMetricPresentation;
          const Icon = presentation.icon;
          const metricContent = (
            <>
              <Icon
                size={96}
                strokeWidth={1.2}
                className="pointer-events-none absolute -bottom-5 -right-4 opacity-15"
                aria-hidden
              />
              <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-white/15">
                <Icon size={20} strokeWidth={2.2} aria-hidden />
              </span>
              <p className="relative mt-4 text-sm font-semibold text-white/90">
                {metric.label}
              </p>
              <p className="relative mt-0.5 text-4xl font-extrabold leading-none">
                {metric.value}
              </p>
              <p className="relative mt-2 text-xs font-semibold text-white/90">
                {metric.detail}
              </p>
            </>
          );

          if (metric.id === "proposals") {
            return (
              <button
                key={metric.id}
                type="button"
                onClick={openProposals}
                data-demo-anchor="dashboard-total-proposals"
                data-testid="dashboard-total-proposals"
                data-allow-visual-clipping="true"
                aria-label="Open all proposals"
                className={cn(
                  "relative min-h-36 overflow-hidden rounded-2xl p-5 text-left text-white shadow-[0_16px_30px_-24px_rgba(15,23,42,0.75)] transition-[transform,box-shadow] hover:-translate-y-0.5 hover:shadow-[0_20px_36px_-22px_rgba(15,23,42,0.85)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300/70",
                  presentation.className,
                )}
              >
                {metricContent}
              </button>
            );
          }

          return (
            <article
              key={metric.id}
              data-allow-visual-clipping="true"
              className={cn(
                "relative min-h-36 overflow-hidden rounded-2xl p-5 text-white shadow-[0_16px_30px_-24px_rgba(15,23,42,0.75)]",
                presentation.className,
              )}
            >
              {metricContent}
            </article>
          );
        })}
      </section>

      <section
        aria-labelledby="latest-proposals-title"
        className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <h2 id="latest-proposals-title" className="text-base font-extrabold text-slate-900">
              Latest Proposals
            </h2>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
              {dashboardProposals.length}
            </span>
          </div>
          <p className="text-xs font-semibold text-slate-500">Your most recently updated work</p>
        </div>

        <div className="demo-scrollbar overflow-x-auto">
          <table className="min-w-[900px] w-full border-separate border-spacing-0 text-left">
            <caption className="sr-only">
              Latest proposals with status, views, and available actions
            </caption>
            <thead>
              <tr className="bg-slate-50">
                {["Proposal", "Client", "Status", "Updated", "Views", "Actions"].map(
                  (heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="border-b border-slate-200 px-5 py-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-500"
                    >
                      {heading}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {dashboardProposals.map((proposal) => (
                <tr key={proposal.id} className="last:[&>td]:border-b-0 last:[&>th]:border-b-0">
                  <th scope="row" className="border-b border-slate-100 px-5 py-3.5">
                    <span className="flex items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-xs font-extrabold text-white">
                        {proposal.title
                          .split(" ")
                          .slice(0, 2)
                          .map((word) => word[0])
                          .join("")}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-slate-800">
                          {proposal.title}
                        </span>
                        <span className="block truncate font-mono text-[10px] font-normal text-slate-400">
                          {proposal.id}
                        </span>
                      </span>
                    </span>
                  </th>
                  <td className="border-b border-slate-100 px-5 py-3.5 text-xs font-medium text-slate-600">
                    {proposalClients[proposal.id] ?? "—"}
                  </td>
                  <td className="border-b border-slate-100 px-5 py-3.5">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold",
                        proposal.status === "Published"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-slate-100 text-slate-700",
                      )}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          proposal.status === "Published" ? "bg-emerald-500" : "bg-slate-400",
                        )}
                        aria-hidden
                      />
                      {proposal.status}
                    </span>
                  </td>
                  <td className="border-b border-slate-100 px-5 py-3.5 text-xs font-medium text-slate-600">
                    {proposal.updated}
                  </td>
                  <td className="border-b border-slate-100 px-5 py-3.5 text-xs font-bold text-slate-700">
                    <span className="inline-flex items-center gap-1.5">
                      <Eye size={13} className="text-slate-400" aria-hidden />
                      {proposalViews[proposal.id] ?? 0}
                    </span>
                  </td>
                  <td className="border-b border-slate-100 px-5 py-3.5">
                    <div
                      role="group"
                      aria-label={`Actions for ${proposal.title}`}
                      className="flex items-center gap-2"
                    >
                      <DashboardAction icon={<Copy size={15} aria-hidden />} label="Copy" />
                      <DashboardAction icon={<Eye size={15} aria-hidden />} label="View" />
                      <DashboardAction
                        icon={<Share2 size={15} aria-hidden />}
                        label="Share"
                        emphasis
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </ProductShell>
  );
}
