import type { Metadata } from "next";
import { AboutWorld } from "@/components/AboutWorld";
import { MagneticCursor } from "@/components/MagneticCursor";
import { SmoothScroll } from "@/components/SmoothScroll";

export const metadata: Metadata = {
  title: "About Ayush Shetty // Beyond the Code",
  description:
    "The human world of Ayush N Shetty: analog synths, DieCast motorsport culture, stargazing, photography, COPE NMAMIT, Diya Ghar, and global community.",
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
