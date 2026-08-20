"use client";

import {
  Bell,
  Bot,
  House,
  Mail,
  MessageSquareText,
  NotepadTextDashed,
  Settings,
} from "lucide-react";
import type { ReactNode } from "react";

import { Logomark } from "@/components/ui/Logo";
import { cn } from "@/lib/cn";
import { northstarEvent } from "@/data/northstar";

const navItems = [
  { id: "dashboard", title: "Dashboard", icon: House },
  { id: "proposals", title: "Proposals", icon: NotepadTextDashed },
  { id: "email", title: "Email", icon: Mail },
  { id: "vendor-responses", title: "Vendor Response", icon: MessageSquareText },
  { id: "settings", title: "Setting", icon: Settings },
] as const;

/**
 * The simulated RFPilot chrome: narrow left rail plus a workspace header.
 * It reproduces the product's navigation shape without any of its data layer.
 */
export default function ProductShell({
  activeNavId,
  title,
  subtitle,
  headerAside,
  children,
}: {
  activeNavId: string;
  title: string;
  subtitle: string;
  headerAside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full min-h-0 bg-gray-shell">
      <nav
        aria-label="RFPilot sections"
        className="hidden w-[90px] shrink-0 flex-col border-r border-gray-border bg-white sm:flex"
      >
        <div className="flex h-[60px] shrink-0 items-center justify-center border-b border-gray-border">
          <Logomark size={34} className="h-9 w-9 p-0.5" />
          <span className="sr-only">RFPilot</span>
        </div>
        <ul className="demo-scrollbar flex flex-1 flex-col items-center gap-1 overflow-y-auto px-2 py-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeNavId;
            return (
              <li key={item.id} className="w-full">
                <span
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex w-full flex-col items-center gap-1 rounded-2xl px-1 py-2.5 transition-colors",
                    active ? "bg-brand/10" : "hover:bg-brand/5",
                  )}
                >
                  {active ? (
                    <span
                      aria-hidden
                      className="absolute -left-2 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-brand"
                    />
                  ) : null}
                  <span
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-xl",
                      active ? "bg-brand/15 text-brand-deep" : "text-gray-soft",
                    )}
                  >
                    <Icon size={20} aria-hidden />
                  </span>
                  <span
                    className={cn(
                      "w-full text-center text-[9px] font-bold leading-tight",
                      active ? "text-brand-deep" : "text-gray-soft",
                    )}
                  >
                    {item.title}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
        <div className="flex shrink-0 flex-col items-center gap-2 border-t border-gray-border px-2 py-3">
          <span className="grid h-9 w-9 place-items-center rounded-2xl border border-brand/25 bg-brand/10 text-brand-deep">
            <Bot size={18} aria-hidden />
            <span className="sr-only">AI assistant</span>
          </span>
        </div>
      </nav>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-gray-border bg-white px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Logomark size={32} className="h-8 w-8 shrink-0 p-0.5 sm:hidden" />
            <div className="min-w-0">
              <h1 className="truncate text-base font-extrabold text-navy sm:text-lg">
                {title}
              </h1>
              <p className="truncate text-xs text-gray-soft">{subtitle}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {headerAside}
            <span className="hidden h-9 w-9 place-items-center rounded-xl border border-gray-border text-gray-soft sm:grid">
              <Bell size={16} aria-hidden />
              <span className="sr-only">Notifications</span>
            </span>
            <span className="flex items-center gap-2 rounded-xl border border-gray-border py-1 pl-1 pr-2.5">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-navy text-[11px] font-extrabold text-white">
                JL
              </span>
              <span className="hidden text-xs font-bold text-navy sm:inline">
                {northstarEvent.plannerName}
              </span>
            </span>
          </div>
        </header>

        <div className="demo-scrollbar min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1180px] p-4 sm:p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
