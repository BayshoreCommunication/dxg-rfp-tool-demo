"use client";

import {
  ArrowLeft,
  Bell,
  Bot,
  ChevronRight,
  House,
  LogOut,
  Mail,
  MessageSquareText,
  NotepadTextDashed,
  Settings,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import { useDemo } from "@/components/demo-player/DemoStore";
import { Logomark } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";

const navItems = [
  { id: "dashboard", title: "Dashboard", icon: House },
  { id: "proposals", title: "Proposals", icon: NotepadTextDashed },
  { id: "email", title: "Email", icon: Mail },
  { id: "vendor-responses", title: "Vendor Response", icon: MessageSquareText },
  { id: "settings", title: "Setting", icon: Settings },
] as const;

const navStepById: Partial<Record<(typeof navItems)[number]["id"], number>> = {
  dashboard: 1,
  proposals: 2,
  email: 15,
  "vendor-responses": 16,
};

export type ProductHeaderMode = "page" | "workspace" | "hidden";

type ProductShellProps = {
  activeNavId: string;
  title: string;
  subtitle: string;
  headerAside?: ReactNode;
  headerMode?: ProductHeaderMode;
  children: ReactNode;
};

function PageHeader({
  title,
  subtitle,
  headerAside,
}: Pick<ProductShellProps, "title" | "subtitle" | "headerAside">) {
  return (
    <header
      data-testid="product-header"
      className="mb-5 flex flex-col gap-4 sm:mb-7 sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="min-w-0">
        <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand-deep">
          <Sparkles size={14} strokeWidth={2.4} aria-hidden />
          Overview
        </p>
        <h1
          tabIndex={-1}
          className="mt-1.5 text-[28px] font-extrabold leading-none tracking-[-0.03em] text-navy outline-none sm:text-[30px]"
        >
          {title}
        </h1>
        <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-gray-soft sm:text-sm">
          <span
            aria-hidden
            className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 ring-4 ring-emerald-100"
          />
          <span className="truncate">{subtitle}</span>
        </p>
      </div>
      {headerAside ? <div className="shrink-0">{headerAside}</div> : null}
    </header>
  );
}

function WorkspaceHeader({
  title,
  subtitle,
  headerAside,
  onBack,
}: Pick<ProductShellProps, "title" | "subtitle" | "headerAside"> & {
  onBack?: () => void;
}) {
  return (
    <header
      data-testid="product-header"
      className="mb-5 flex min-h-11 flex-col gap-3 sm:mb-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-slate-600 sm:text-sm">
        <button
          type="button"
          onClick={onBack}
          disabled={!onBack}
          title={onBack ? "Back to all proposals" : "Navigation unlocks in Explore mode"}
          className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg px-1.5 text-slate-600 transition-colors enabled:hover:bg-slate-100 enabled:hover:text-slate-900 disabled:cursor-not-allowed"
        >
          <ArrowLeft size={15} className="shrink-0" aria-hidden />
          <span className="hidden shrink-0 sm:inline">All proposals</span>
        </button>
        <ChevronRight size={13} className="shrink-0 text-gray-muted" aria-hidden />
        <h1 tabIndex={-1} className="truncate text-sm font-semibold text-slate-800 outline-none">
          {title}
        </h1>
        <p className="sr-only">
          {subtitle}
        </p>
      </div>
      {headerAside ? <div className="shrink-0">{headerAside}</div> : null}
    </header>
  );
}

/**
 * The simulated product chrome mirrors the real 90px navigation rail. Page
 * headings live in the route canvas, while focused workspaces can opt into a
 * compact breadcrumb header or render their own header entirely.
 */
export default function ProductShell({
  activeNavId,
  title,
  subtitle,
  headerAside,
  headerMode = "page",
  children,
}: ProductShellProps) {
  const { phase, step, goToStep } = useDemo();
  const activeNav = navItems.find((item) => item.id === activeNavId);
  const navigationEnabled = phase === "explore";
  const shellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!navigationEnabled) return;
    const frame = window.requestAnimationFrame(() => {
      shellRef.current?.querySelector<HTMLElement>("h1")?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [navigationEnabled, step.number]);

  return (
    <div
      ref={shellRef}
      data-testid="product-shell"
      className="flex h-full min-h-0 bg-[#F4F7FA]"
    >
      <nav
        aria-label="RFPilot sections"
        className="hidden w-[90px] shrink-0 flex-col overflow-hidden border-r border-slate-200 bg-white lg:flex"
      >
        <div className="flex h-[68px] shrink-0 items-center justify-center border-b border-slate-100">
          <Logomark size={48} className="h-12 w-12 p-1" />
          <span className="sr-only">RFPilot</span>
        </div>

        <ul className="demo-scrollbar flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeNavId;
            // Sections the demo does not simulate. They stay visible so the
            // product's real shape is legible, but they need to read as
            // unavailable rather than as buttons that silently do nothing.
            const unavailable = navStepById[item.id] === undefined;

            return (
              <li key={item.id} className="w-full">
                <button
                  type="button"
                  disabled={!navigationEnabled || navStepById[item.id] === undefined}
                  onClick={() => {
                    const destination = navStepById[item.id];
                    if (destination !== undefined) goToStep(destination);
                  }}
                  aria-current={active ? "page" : undefined}
                  title={
                    navStepById[item.id] === undefined
                      ? `${item.title} is available in the full product`
                      : navigationEnabled
                        ? `Open ${item.title}`
                        : "Navigation unlocks in Explore mode"
                  }
                  className={cn(
                    "relative flex w-full flex-col items-center gap-1 rounded-2xl px-1 py-3 transition-colors disabled:cursor-not-allowed",
                    active ? "bg-brand-tint" : "enabled:hover:bg-slate-50",
                    unavailable && !active ? "opacity-45" : null,
                  )}
                >
                  {active ? (
                    <span
                      aria-hidden
                      className="absolute -left-3 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full bg-brand"
                    />
                  ) : null}
                  <span
                    className={cn(
                      "grid h-10 w-10 place-items-center rounded-xl transition-colors",
                      active
                        ? "bg-brand-muted text-brand-deep"
                        : "text-slate-500",
                    )}
                  >
                    <Icon size={20} strokeWidth={active ? 2.35 : 1.9} aria-hidden />
                  </span>
                  <span
                    className={cn(
                      "w-full text-center text-[9.5px] font-bold leading-[1.05]",
                      active ? "text-brand-deep" : "text-slate-500",
                    )}
                  >
                    {item.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex shrink-0 flex-col items-center gap-1 border-t border-slate-200 px-3 py-3">
          <button
            type="button"
            disabled={!navigationEnabled}
            onClick={() => goToStep(9)}
            title={navigationEnabled ? "Open AI assistant" : "Navigation unlocks in Explore mode"}
            className="grid h-11 w-11 place-items-center rounded-xl bg-brand-tint text-brand-deep disabled:cursor-not-allowed"
          >
            <Bot size={19} aria-hidden />
            <span className="sr-only">AI assistant</span>
          </button>
          <button
            type="button"
            disabled
            title="Notifications are available in the full product"
            className="relative grid h-11 w-11 cursor-not-allowed place-items-center rounded-xl text-slate-400"
          >
            <Bell size={19} aria-hidden />
            <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-rose-500 ring-2 ring-white" />
            <span className="sr-only">Notifications</span>
          </button>
          <button
            type="button"
            disabled
            title="Sign out is available in the full product"
            className="grid h-11 w-11 cursor-not-allowed place-items-center rounded-xl text-slate-400"
          >
            <LogOut size={19} aria-hidden />
            <span className="sr-only">Sign out</span>
          </button>
        </div>
      </nav>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3 lg:hidden">
          <div className="flex min-w-0 items-center gap-2.5">
            <Logomark size={36} className="h-9 w-9 shrink-0 p-0.5" />
            <span className="truncate text-sm font-extrabold text-navy">
              {activeNav?.title ?? title}
            </span>
          </div>
          <div className="flex items-center gap-1 text-slate-500">
            <button
              type="button"
              disabled={!navigationEnabled}
              onClick={() => goToStep(9)}
              title={navigationEnabled ? "Open AI assistant" : "Navigation unlocks in Explore mode"}
              className="grid h-11 w-11 place-items-center rounded-xl bg-brand-tint text-brand-deep disabled:cursor-not-allowed"
            >
              <Bot size={18} aria-hidden />
              <span className="sr-only">AI assistant</span>
            </button>
            <button
              type="button"
              disabled
              title="Notifications are available in the full product"
              className="relative grid h-11 w-11 cursor-not-allowed place-items-center rounded-xl"
            >
              <Bell size={18} aria-hidden />
              <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-rose-500 ring-2 ring-white" />
              <span className="sr-only">Notifications</span>
            </button>
          </div>
        </div>

        <div
          data-testid="product-scroll-region"
          data-tour-active={phase === "touring" ? "true" : undefined}
          className={cn(
            "demo-scrollbar min-h-0 flex-1 overflow-y-auto overflow-x-hidden",
            phase === "touring" && "max-md:scroll-pb-72",
          )}
        >
          <div
            data-testid="product-scroll-content"
            className={cn(
              "mx-auto w-full max-w-[1760px] p-3 sm:p-5 lg:p-6",
              phase === "touring" && "max-md:pb-72",
            )}
          >
            {headerMode === "page" ? (
              <PageHeader title={title} subtitle={subtitle} headerAside={headerAside} />
            ) : null}
            {headerMode === "workspace" ? (
              <WorkspaceHeader
                title={title}
                subtitle={subtitle}
                headerAside={headerAside}
                onBack={navigationEnabled ? () => goToStep(2) : undefined}
              />
            ) : null}
            {children}
          </div>
        </div>

        <nav
          aria-label="RFPilot mobile sections"
          className="grid h-[66px] shrink-0 grid-cols-5 border-t border-slate-200 bg-white px-1 lg:hidden"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeNavId;
            // Sections the demo does not simulate. They stay visible so the
            // product's real shape is legible, but they need to read as
            // unavailable rather than as buttons that silently do nothing.
            const unavailable = navStepById[item.id] === undefined;

            return (
              <button
                key={item.id}
                type="button"
                disabled={!navigationEnabled || navStepById[item.id] === undefined}
                onClick={() => {
                  const destination = navStepById[item.id];
                  if (destination !== undefined) goToStep(destination);
                }}
                aria-current={active ? "page" : undefined}
                title={
                  navStepById[item.id] === undefined
                    ? `${item.title} is available in the full product`
                    : navigationEnabled
                      ? `Open ${item.title}`
                      : "Navigation unlocks in Explore mode"
                }
                className={cn(
                  "flex min-w-0 flex-col items-center justify-center gap-0.5 text-[9px] font-bold disabled:cursor-not-allowed",
                  active ? "text-brand-deep" : "text-slate-500",
                  unavailable && !active ? "opacity-45" : null,
                )}
              >
                <span
                  className={cn(
                    "grid h-8 w-9 place-items-center rounded-xl",
                    active && "bg-brand-tint",
                  )}
                >
                  <Icon size={17} strokeWidth={active ? 2.4 : 1.9} aria-hidden />
                </span>
                <span className="max-w-full truncate px-0.5">{item.title}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
