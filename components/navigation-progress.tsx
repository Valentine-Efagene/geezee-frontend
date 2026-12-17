"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

const TRICKLE_MS = 160;
const COMPLETE_MS = 400;
/** Give up on a navigation that ended where it began, for example through a redirect. */
const STUCK_MS = 15_000;

/** Top track + fill only while an App Router navigation is in flight. */
function NavigationProgressInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const trickleRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const completeRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navigatingRef = useRef(false);

  const clearTrickle = () => {
    if (trickleRef.current) {
      clearInterval(trickleRef.current);
      trickleRef.current = null;
    }
  };

  const clearComplete = () => {
    if (completeRef.current) {
      clearTimeout(completeRef.current);
      completeRef.current = null;
    }
  };

  const startNavigation = () => {
    clearTrickle();
    clearComplete();
    navigatingRef.current = true;
    setActive(true);
    setProgress(0.12);
    trickleRef.current = setInterval(() => {
      setProgress((p) => {
        if (p >= 0.99) return p;
        const step = (1 - p) * (0.12 + Math.random() * 0.08);
        return Math.min(0.99, p + step);
      });
    }, TRICKLE_MS);
    completeRef.current = setTimeout(() => {
      navigatingRef.current = false;
      clearTrickle();
      setProgress(0);
      setActive(false);
    }, STUCK_MS);
  };

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      const target = event.target as HTMLElement;
      const anchor = target.closest("a");
      if (!anchor?.href || anchor.target || anchor.hasAttribute("download")) {
        return;
      }
      // These open a new tab or window, or save the link.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const next = `${url.pathname}${url.search}`;
      const current = `${window.location.pathname}${window.location.search}`;
      if (next !== current) {
        startNavigation();
      }
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  useEffect(() => {
    if (!navigatingRef.current) return;
    navigatingRef.current = false;
    clearTrickle();
    clearComplete();
    setProgress(1);
    completeRef.current = setTimeout(() => {
      setProgress(0);
      setActive(false);
    }, COMPLETE_MS);
    return () => clearComplete();
  }, [pathname, searchParams]);

  useEffect(
    () => () => {
      clearTrickle();
      clearComplete();
    },
    [],
  );

  const fillWidth = `${progress * 100}%`;
  const finishing = progress >= 1;
  const visible = active || progress > 0;

  if (!visible) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-stone-300/90"
      role="progressbar"
      aria-hidden={progress <= 0}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
    >
      <div
        className={`h-full max-w-full bg-stone-900 ease-out motion-reduce:transition-none ${
          finishing ? "transition-[width] duration-300" : "transition-[width] duration-150"
        }`}
        style={{ width: fillWidth }}
      />
    </div>
  );
}

export function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressInner />
    </Suspense>
  );
}