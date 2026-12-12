import type { Metadata } from "next";
import { AboutPreloader } from "@/components/AboutPreloader";
import { AboutSpiralWorld } from "@/components/AboutSpiralWorld";
import { AboutEditorial } from "@/components/AboutEditorial";
import { MagneticCursor } from "@/components/MagneticCursor";
import { SmoothScroll } from "@/components/SmoothScroll";

export const metadata: Metadata = {
  title: "About Ayush Shetty // Beyond the Code",
  description:
    "Beyond the code, life in motion: 47 spiraling fragments across 37 personal photographs, COPE NMAMIT, Diya Ghar, ETHMumbai, IBW25, Devcon India, DieCast 1:64, analog synths, and Bengaluru nights.",
};

export default function AboutPage() {
  return (
    <SmoothScroll>
      <AboutPreloader />
      <MagneticCursor />
      <main className="min-h-screen overflow-x-hidden bg-[#06070A] text-[#F4F1EA]">
        <AboutSpiralWorld />
        <AboutEditorial />
      </main>
    </SmoothScroll>
  );
}
