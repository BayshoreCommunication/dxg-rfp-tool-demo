import { Logomark } from "@/components/ui/Logo";

/** Static placeholder rendered while the client player resolves its deep link. */
export default function DemoFallback() {
  return (
    <div className="grid h-dvh place-items-center bg-gray-shell">
      <div className="flex flex-col items-center gap-3">
        <Logomark size={44} />
        <p className="text-sm font-extrabold text-navy">Loading the RFPilot demo…</p>
      </div>
    </div>
  );
}
