/**
 * Surface shapes shared by every simulated product screen. These mirror the
 * dashboard's `intelligenceSurfaceClasses` so the demo reads as the product.
 */
export const surface = {
  chip: "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold",
  block: "rounded-2xl border border-gray-border bg-white p-4",
  card: "rounded-3xl border border-gray-border bg-white p-4 shadow-[0_1px_2px_rgba(34,38,40,0.04)] sm:p-5 lg:p-6",
  panel: "rounded-2xl border border-gray-border bg-gray-panel p-4",
  eyebrow: "text-xs font-extrabold uppercase tracking-wide text-brand-deep",
  sectionTitle: "text-lg font-extrabold text-navy sm:text-xl",
  body: "text-sm leading-6 text-gray",
} as const;

export const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-xl text-sm font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export const buttonVariants = {
  primary: "bg-brand-deep text-white hover:bg-[#005882]",
  secondary: "border border-gray-border bg-white text-navy hover:bg-gray-panel",
  ghost: "text-brand-deep hover:bg-brand-tint",
  dark: "bg-navy text-white hover:bg-navy-light",
} as const;

export const buttonSizes = {
  sm: "h-11 px-3.5",
  md: "h-11 px-4",
  lg: "h-12 px-5 text-base",
} as const;
