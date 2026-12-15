"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { audioEngine } from "@/lib/audio";
import { ScrollNextPortal } from "@/components/ScrollNextPortal";

interface AdjacentMeta {
  id: string;
  index: string;
  title: string;
  category: string;
  tagline: string;
}

interface ProjectScrollChainProps {
  prevProject: AdjacentMeta;
  nextProject: AdjacentMeta;
  currentPosition: number;
  totalCount: number;
  accentColor?: string;
}

export function ProjectScrollChain({
  prevProject,
  nextProject,
  currentPosition,
  totalCount,
  accentColor = "#C89B6E",
}: ProjectScrollChainProps) {
  const router = useRouter();
  const [scrollRatio, setScrollRatio] = useState(0);

  useEffect(() => {
    const updateScroll = () => {
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollRatio(Math.max(0, Math.min(1, window.scrollY / max)));
    };
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => window.removeEventListener("scroll", updateScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        audioEngine.playClickHarmonic();
        router.push(`/projects/${nextProject.id}`);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        audioEngine.playClickHarmonic();
        router.push(`/projects/${prevProject.id}`);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [nextProject.id, prevProject.id, router]);

  return (
    <section
      aria-label="Project sequence progression"
      className="mt-16 border-t border-white/[0.08] pt-10"
    >
      {/* Page Read Progress */}
      <div className="mb-6 flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.18em] text-zinc-400">
        <span>
          SEQUENCE {String(currentPosition).padStart(2, "0")} /{" "}
          {String(totalCount).padStart(2, "0")}
        </span>
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full transition-all duration-150"
            style={{
              width: `${Math.round(scrollRatio * 100)}%`,
              backgroundColor: accentColor,
            }}
          />
        </div>
        <span style={{ color: accentColor }}>
          {Math.round(scrollRatio * 100)}% READ
        </span>
      </div>

      {/* Scroll-Triggered Next Artifact Portal */}
      <ScrollNextPortal
        href={`/projects/${nextProject.id}`}
        eyebrow={`CONTINUE SEQUENCE // NEXT ARTIFACT ${nextProject.index}`}
        title={nextProject.title}
        subtitle={nextProject.tagline}
        ctaLabel="OPEN NEXT"
        accentColor={accentColor}
      />

      {/* Previous Link */}
      <div className="mt-4 flex items-center justify-between font-mono text-[10px] tracking-[0.16em] text-zinc-500">
        <Link
          href={`/projects/${prevProject.id}`}
          data-cursor="PREV"
          onClick={() => audioEngine.playClickHarmonic()}
          className="inline-flex items-center gap-1.5 hover:text-[#D6B48C]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>
            {`PREVIOUS: ${prevProject.index} // ${prevProject.title}`}
          </span>
        </Link>
        <span className="hidden sm:inline">USE ← / → ARROWS TO STEP</span>
      </div>
    </section>
  );
}
