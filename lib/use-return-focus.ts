import { useRef } from "react";

/**
 * For dialogs opened from elsewhere on the page: puts keyboard focus back on the button that opened them. Radix only
 * does this by itself when that button is its own `Trigger`.
 */
export function useReturnFocus() {
  const opener = useRef<HTMLElement | null>(null);
  return {
    onOpenAutoFocus: () => {
      opener.current = document.activeElement as HTMLElement | null;
    },
    onCloseAutoFocus: (event: Event) => {
      event.preventDefault();
      if (opener.current?.isConnected) opener.current.focus({ preventScroll: true });
    },
  };
}
