"use client";

import { Suspense, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import {
  GA_MEASUREMENT_ID,
  trackEvent,
  trackPageView,
} from "@/lib/analytics";

const SECTION_SELECTOR =
  "#act-01, #act-02, #act-03, #act-04, #act-05, #act-06, #about-vortex, #about-editorial, [data-analytics-section]";
const MIN_DWELL_MS = 2000;
const VISIBILITY_THRESHOLDS = [0, 0.1, 0.2, 0.35];

interface SectionDwellState {
  visible: boolean;
  activeSinceMs: number | null;
  accumulatedMs: number;
}

function getSectionId(target: Element): string {
  return (
    target.getAttribute("data-analytics-section") ||
    target.getAttribute("id") ||
    ""
  );
}

function isSectionEngaged(entry: IntersectionObserverEntry): boolean {
  if (!entry.isIntersecting) return false;
  if (entry.intersectionRatio >= 0.35) return true;
  const viewportHeight =
    typeof window !== "undefined" ? window.innerHeight : 0;
  return viewportHeight > 0 && entry.intersectionRect.height >= viewportHeight * 0.35;
}

function AnalyticsTrackerInner() {
  const pathname = usePathname() || "/";
  const isFirstRouteRef = useRef(true);

  useEffect(() => {
    if (isFirstRouteRef.current) {
      isFirstRouteRef.current = false;
      return;
    }
    trackPageView(pathname);
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
      return;
    }

    const states = new Map<string, SectionDwellState>();

    const getState = (id: string): SectionDwellState => {
      let state = states.get(id);
      if (!state) {
        state = { visible: false, activeSinceMs: null, accumulatedMs: 0 };
        states.set(id, state);
      }
      return state;
    };

    const pauseSection = (id: string, now: number) => {
      const state = states.get(id);
      if (!state || state.activeSinceMs === null) return;
      state.accumulatedMs += Math.max(0, now - state.activeSinceMs);
      state.activeSinceMs = null;
    };

    const resumeSection = (id: string, now: number) => {
      const state = states.get(id);
      if (!state || !state.visible || document.hidden || state.activeSinceMs !== null) {
        return;
      }
      state.activeSinceMs = now;
    };

    const flushSection = (id: string, now: number) => {
      pauseSection(id, now);
      const state = states.get(id);
      if (!state) return;
      if (state.accumulatedMs >= MIN_DWELL_MS) {
        trackEvent("section_time_spent", {
          section_id: id,
          duration_seconds: Math.round(state.accumulatedMs / 1000),
          page_path: pathname,
        });
      }
      state.accumulatedMs = 0;
    };

    const flushAll = () => {
      const now = performance.now();
      for (const id of states.keys()) {
        flushSection(id, now);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const now = performance.now();
        for (const entry of entries) {
          const id = getSectionId(entry.target);
          if (!id) continue;
          const state = getState(id);
          if (isSectionEngaged(entry)) {
            state.visible = true;
            if (!document.hidden && state.activeSinceMs === null) {
              state.activeSinceMs = now;
            }
          } else {
            state.visible = false;
            flushSection(id, now);
          }
        }
      },
      { threshold: VISIBILITY_THRESHOLDS }
    );

    const observedElements = new Set<Element>();
    const observeMatchingSections = () => {
      document.querySelectorAll(SECTION_SELECTOR).forEach((el) => {
        if (!observedElements.has(el) && getSectionId(el)) {
          observedElements.add(el);
          observer.observe(el);
        }
      });
    };

    observeMatchingSections();
    const rafId = window.requestAnimationFrame(observeMatchingSections);

    const onVisibilityChange = () => {
      const now = performance.now();
      if (document.hidden) {
        for (const id of states.keys()) {
          pauseSection(id, now);
        }
      } else {
        for (const id of states.keys()) {
          resumeSection(id, now);
        }
      }
    };

    const onPageHide = () => {
      flushAll();
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      window.cancelAnimationFrame(rafId);
      flushAll();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [pathname]);

  if (!GA_MEASUREMENT_ID) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(
          GA_MEASUREMENT_ID
        )}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){window.dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', ${JSON.stringify(GA_MEASUREMENT_ID)}, { page_path: window.location.pathname });
        `}
      </Script>
    </>
  );
}

export function AnalyticsTracker() {
  return (
    <Suspense fallback={null}>
      <AnalyticsTrackerInner />
    </Suspense>
  );
}
