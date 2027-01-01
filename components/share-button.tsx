"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { Icon } from "@/components/icons/icon";
import { copyText } from "@/lib/copy-text";

/** Opens the phone's own share menu, or copies the link where there is none. */
export function ShareButton({ title, path }: { title: string; path: string }) {
  async function share() {
    const url = new URL(path, window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // They closed the menu.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await copyText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link. Copy it from the address bar.");
    }
  }

  return (
    <button
      type="button"
      onClick={() => void share()}
      className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-stone-800 transition-colors hover:text-stone-950"
    >
      <Icon icon={Share2} className="size-5" />
      Share
    </button>
  );
}
