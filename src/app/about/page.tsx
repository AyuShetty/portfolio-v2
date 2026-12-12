import type { Metadata } from "next";
import { AboutWorld } from "@/components/AboutWorld";
import { MagneticCursor } from "@/components/MagneticCursor";
import { SmoothScroll } from "@/components/SmoothScroll";

export const metadata: Metadata = {
  title: "About Ayush Shetty — Living World & Craft",
  description:
    "Interactive 2.5D About Me world of Ayush N Shetty — systems engineering, curiosity, tactile craft, and community.",
};

export default function AboutPage() {
  return (
    <SmoothScroll>
      <MagneticCursor />
      <main className="min-h-screen bg-[#09090B] text-[#F4F1EA]">
        <AboutWorld standalone />
      </main>
    </SmoothScroll>
  );
}
