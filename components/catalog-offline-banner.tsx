type Props = {
  live: boolean;
};

export function CatalogOfflineBanner({ live }: Props) {
  if (live) return null;
  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-950">
      <p>
        Preview mode — sample catalogue on screen. Start the API with{" "}
        <code className="rounded bg-amber-100 px-1 py-0.5">npm run dev:api</code>{" "}
        and set{" "}
        <code className="rounded bg-amber-100 px-1 py-0.5">NEXT_PUBLIC_API_URL</code>{" "}
        (often{" "}
        <code className="rounded bg-amber-100 px-1 py-0.5">http://localhost:30001</code>{" "}
        with port-forward).
      </p>
    </div>
  );
}