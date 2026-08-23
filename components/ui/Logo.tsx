import Image from "next/image";
import { cn } from "@/lib/cn";

export function Logomark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <Image
      src="/brand/rfpilot-logomark.png"
      alt=""
      width={size}
      height={size}
      priority
      className={cn("object-contain", className)}
    />
  );
}

export function RfpilotWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Logomark size={32} />
      <span className="text-xl font-extrabold tracking-tight text-navy">RFPilot</span>
    </span>
  );
}
