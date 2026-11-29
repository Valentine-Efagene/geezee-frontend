"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

/** Scroll past this on the homepage before switching to solid chrome. */
const HOME_OVERLAY_SCROLL_PX = 56;

type StorefrontChromeState = {
  /** Header sits over hero media (homepage, top of page). */
  overlay: boolean;
  scrolled: boolean;
};

const StorefrontChromeContext = createContext<StorefrontChromeState>({
  overlay: false,
  scrolled: false,
});

export function useStorefrontChrome() {
  return useContext(StorefrontChromeContext);
}

export function StorefrontChromeProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [scrollY, setScrollY] = useState(0);
  const heroOverlayRoute = pathname === "/";

  useEffect(() => {
    function onScroll() {
      setScrollY(window.scrollY);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const value = useMemo<StorefrontChromeState>(() => {
    const scrolled = scrollY > 6;
    const overlay = heroOverlayRoute && scrollY < HOME_OVERLAY_SCROLL_PX;
    return { overlay, scrolled };
  }, [heroOverlayRoute, scrollY]);

  return (
    <StorefrontChromeContext.Provider value={value}>
      {children}
    </StorefrontChromeContext.Provider>
  );
}