import type { Metadata } from "next";
import { AboutSpiralWorld } from "@/components/AboutSpiralWorld";
import { MagneticCursor } from "@/components/MagneticCursor";

export const metadata: Metadata = {
  title: "About Ayush Shetty // Beyond the Code",
  description:
    "Beyond the code, life in motion: 34 spiraling fragments across photography, COPE NMAMIT, Diya Ghar, Shiphouse Bali, DieCast 1:64, analog synths, and Bengaluru nights.",
};

export default function AboutPage() {
  return (
    <>
      <MagneticCursor />
      <main className="min-h-screen overflow-hidden bg-[#06070A] text-[#F4F1EA]">
        <AboutSpiralWorld />
      </main>
    </>
  );
}
