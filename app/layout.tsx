import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "RFPilot interactive demo",
    template: "%s · RFPilot",
  },
  description:
    "Click through RFPilot: turn an event brief into cited requirements, a publishable RFP, and an evidence-backed vendor comparison.",
  robots: { index: false, follow: false },
  icons: { icon: "/brand/rfpilot-logomark.png" },
};

export const viewport: Viewport = {
  themeColor: "#008ad2",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="bg-white text-gray antialiased">{children}</body>
    </html>
  );
}
