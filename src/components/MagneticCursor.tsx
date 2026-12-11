"use client";

import { useEffect, useRef, useState } from "react";
import { audioEngine } from "@/lib/audio";

export function MagneticCursor() {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [isPressed, setIsPressed] = useState(false);
  const [isTouch, setIsTouch] = useState(false);
  const [visible, setVisible] = useState(false);

  const targetPos = useRef({ x: -100, y: -100 });
  const currentPos = useRef({ x: -100, y: -100 });
  const activeLabelRef = useRef<string | null>(null);
  const visibleRef = useRef(false);

  useEffect(() => {
    const coarse =
      window.matchMedia("(pointer: coarse)").matches ||
      navigator.maxTouchPoints > 0;
    if (coarse) {
      const id = window.requestAnimationFrame(() => setIsTouch(true));
      return () => window.cancelAnimationFrame(id);
    }

    let rafId = 0;

    const handleMouseMove = (e: MouseEvent) => {
      targetPos.current.x = e.clientX;
      targetPos.current.y = e.clientY;
      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }

      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest<HTMLElement>("[data-cursor]");
      const nextLabel = cursorEl?.getAttribute("data-cursor") ?? null;

      if (nextLabel !== activeLabelRef.current) {
        activeLabelRef.current = nextLabel;
        setLabel(nextLabel);
        if (nextLabel) {
          audioEngine.playHoverTick();
        }
      }
    };

    const handleMouseLeave = () => {
      visibleRef.current = false;
      setVisible(false);
      activeLabelRef.current = null;
      setLabel(null);
    };

    const handleMouseDown = () => setIsPressed(true);
    const handleMouseUp = () => setIsPressed(false);

    const animate = () => {
      // Smooth spring-like interpolation
      const dx = targetPos.current.x - currentPos.current.x;
      const dy = targetPos.current.y - currentPos.current.y;
      currentPos.current.x += dx * 0.18;
      currentPos.current.y += dy * 0.18;

      if (outerRef.current) {
        outerRef.current.style.transform = `translate3d(${currentPos.current.x}px, ${currentPos.current.y}px, 0)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetPos.current.x}px, ${targetPos.current.y}px, 0)`;
      }

      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (isTouch) return null;

  const hasLabel = Boolean(label);

  return (
    <>
      {/* Outer spring ring / morphing pill */}
      <div
        ref={outerRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[70] -translate-x-1/2 -translate-y-1/2 will-change-transform"
        style={{
          opacity: visible ? 1 : 0,
          transition: "opacity 0.2s ease",
        }}
      >
        <div
          className={`flex items-center justify-center rounded-full transition-all duration-200 ease-out ${
            hasLabel
              ? "h-8 min-w-[68px] bg-[#F4F1EA] px-3.5 shadow-[0_6px_24px_rgba(0,0,0,0.45)]"
              : isPressed
                ? "h-7 w-7 border border-[#D6B48C] bg-[#D6B48C]/15"
                : "h-9 w-9 border border-white/25 bg-white/[0.02] backdrop-blur-[1px]"
          }`}
        >
          {hasLabel && (
            <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#09090B] whitespace-nowrap">
              {label}
            </span>
          )}
        </div>
      </div>

      {/* Instant tracking precision dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[71] -translate-x-1/2 -translate-y-1/2 will-change-transform"
        style={{
          opacity: visible && !hasLabel ? 1 : 0,
          transition: "opacity 0.15s ease",
        }}
      >
        <div
          className={`h-1.5 w-1.5 rounded-full transition-transform duration-150 ${
            isPressed ? "scale-150 bg-[#F4F1EA]" : "bg-[#D6B48C]"
          }`}
        />
      </div>
    </>
  );
}
