"use client";

import { useEffect, type ReactNode } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function scrollToSection(target: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("ayu:scroll-to", { detail: { target } })
  );
}

interface SmoothScrollProps {
  children: ReactNode;
}

export function SmoothScroll({ children }: SmoothScrollProps) {
  useEffect(() => {
    const isTouch =
      window.matchMedia?.("(pointer: coarse)").matches ||
      (window.matchMedia?.("(hover: none)").matches &&
        ("ontouchstart" in window || navigator.maxTouchPoints > 0));

    if (isTouch) {
      const onNativeScrollTo = (e: Event) => {
        const detail = (e as CustomEvent<{ target?: string }>).detail;
        if (!detail?.target) return;
        const el = document.querySelector(detail.target);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      };

      window.addEventListener("ayu:scroll-to", onNativeScrollTo);
      return () => {
        window.removeEventListener("ayu:scroll-to", onNativeScrollTo);
      };
    }

    const ua = navigator.userAgent;
    const isSafari =
      /Safari/i.test(ua) &&
      !/Chrome|Chromium|CriOS|Edg|OPR|Android/i.test(ua);

    const lenis = new Lenis({
      lerp: isSafari ? 0.14 : 0.085,
      smoothWheel: true,
      wheelMultiplier: isSafari ? 1.0 : 0.95,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    const onScrollTo = (e: Event) => {
      const detail = (e as CustomEvent<{ target?: string }>).detail;
      if (!detail?.target) return;
      lenis.scrollTo(detail.target, {
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    };

    window.addEventListener("ayu:scroll-to", onScrollTo);

    return () => {
      window.removeEventListener("ayu:scroll-to", onScrollTo);
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
