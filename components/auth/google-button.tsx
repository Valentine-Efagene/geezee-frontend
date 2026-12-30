"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

type GoogleIdentity = {
  initialize: (options: {
    client_id: string;
    callback: (response: { credential: string }) => void;
  }) => void;
  renderButton: (parent: HTMLElement, options: Record<string, string | number>) => void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentity } };
  }
}

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim();

/** Google's own button, which their rules require. Nothing shows until a client ID is set. */
export function GoogleButton({
  onCredential,
}: {
  onCredential: (credential: string) => void;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const latest = useRef(onCredential);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    latest.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    const google = window.google?.accounts.id;
    if (!ready || !google || !holder.current || !clientId) return;
    google.initialize({
      client_id: clientId,
      callback: ({ credential }) => latest.current(credential),
    });
    google.renderButton(holder.current, {
      theme: "outline",
      shape: "rectangular",
      size: "large",
      text: "continue_with",
      width: holder.current.clientWidth,
    });
  }, [ready]);

  if (!clientId) return null;
  return (
    <div className="mb-8">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setReady(true)}
      />
      <div ref={holder} className="min-h-10" />
      <p className="mt-8 flex items-center gap-4 text-xs text-stone-500 before:h-px before:flex-1 before:bg-stone-200 after:h-px after:flex-1 after:bg-stone-200">
        or use your email
      </p>
    </div>
  );
}
