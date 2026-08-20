import { cn } from "@/lib/cn";
import { surface } from "./surfaces";
import { Check, CircleAlert, CircleDashed, CircleSlash, Clock, Minus } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Status vocabulary mirrored from the product. Every state pairs a colour with
 * an icon and a word, so status never depends on colour alone.
 */
export type DemoStatus =
  | "complete"
  | "partial"
  | "attention"
  | "unavailable"
  | "in_progress"
  | "not_started";

const presentation: Record<DemoStatus, { label: string; className: string; icon: ReactNode }> = {
  complete: {
    label: "Complete",
    className: "border-brand bg-white text-brand-deep",
    icon: <Check size={12} strokeWidth={3} aria-hidden />,
  },
  partial: {
    label: "Partial",
    className: "border-gray-soft bg-gray-panel text-navy",
    icon: <Minus size={12} strokeWidth={3} aria-hidden />,
  },
  attention: {
    label: "Needs attention",
    className: "border-navy bg-white text-navy",
    icon: <CircleAlert size={12} strokeWidth={2.6} aria-hidden />,
  },
  unavailable: {
    label: "Not stated",
    className: "border-gray-soft bg-gray-panel text-gray",
    icon: <CircleSlash size={12} strokeWidth={2.6} aria-hidden />,
  },
  in_progress: {
    label: "In progress",
    className: "border-brand bg-brand-muted text-brand-deep",
    icon: <Clock size={12} strokeWidth={2.6} aria-hidden />,
  },
  not_started: {
    label: "Not started",
    className: "border-gray-border bg-gray-panel text-gray",
    icon: <CircleDashed size={12} strokeWidth={2.6} aria-hidden />,
  },
};

export default function StatusChip({
  status,
  label,
  className,
}: {
  status: DemoStatus;
  label?: string;
  className?: string;
}) {
  const preset = presentation[status];
  return (
    <span
      data-demo-status={status}
      className={cn(surface.chip, preset.className, className)}
    >
      {preset.icon}
      {label ?? preset.label}
    </span>
  );
}
