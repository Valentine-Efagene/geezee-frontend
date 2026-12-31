import { useCallback, useEffect, useRef } from "react";

export const LIVE_REFRESH_MS = 30_000;

/**
 * Asks again while the page is on screen, and at once when someone comes back to it. A failed refresh is ignored: what is
 * shown stays, and the next one may work.
 *
 * @param key what is being watched. Null while there is nothing to watch.
 * @returns call it when this page changes the data itself, so an answer already on its way does not undo that.
 */
export function useLiveRefresh<T>(
  key: string | null,
  load: () => Promise<T>,
  apply: (found: T) => void,
) {
  const latest = useRef({ load, apply });
  const version = useRef(0);

  useEffect(() => {
    latest.current = { load, apply };
  });

  useEffect(() => {
    if (key === null) return;
    let stopped = false;
    let busy = false;
    async function refresh() {
      if (busy || document.visibilityState !== "visible") return;
      busy = true;
      const started = version.current;
      try {
        const found = await latest.current.load();
        if (!stopped && started === version.current) latest.current.apply(found);
      } catch {
        // See above.
      } finally {
        busy = false;
      }
    }
    const timer = window.setInterval(refresh, LIVE_REFRESH_MS);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [key]);

  return useCallback(() => {
    version.current += 1;
  }, []);
}
