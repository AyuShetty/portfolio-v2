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
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });

    ScrollTrigger.config({ ignoreMobileResize: true });

    const isTouch =
      window.matchMedia?.("(pointer: coarse)").matches ||
      (window.matchMedia?.("(hover: none)").matches &&
        ("ontouchstart" in window || navigator.maxTouchPoints > 0));

    const ua = navigator.userAgent;
    const isSafari =
      /Safari/i.test(ua) &&
      !/Chrome|Chromium|CriOS|Edg|OPR|Android/i.test(ua);

    // Safari already provides hardware-accelerated momentum scrolling;
    // running Lenis wheel hijacking on WebKit causes scroll jitter with ScrollTrigger pins.
    if (isTouch || isSafari) {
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

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    lenis.scrollTo(0, { immediate: true });
    const resetRafId = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      lenis.scrollTo(0, { immediate: true });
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
      window.cancelAnimationFrame(resetRafId);
      window.removeEventListener("ayu:scroll-to", onScrollTo);
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
