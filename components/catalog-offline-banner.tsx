import { isPublicApiConfigured, publicApiUrl } from "@/lib/env";

type Props = {
  live: boolean;
};

export function CatalogOfflineBanner({ live }: Props) {
  if (live) return null;

  const configured = isPublicApiConfigured();

  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-950">
      {!configured ? (
        <p>
          Preview mode — sample catalogue on screen. Set{" "}
          <code className="rounded bg-amber-100 px-1 py-0.5">
            NEXT_PUBLIC_API_URL
          </code>{" "}
          to your API Gateway URL in Amplify (Environment variables), then
          redeploy.
        </p>
      ) : (
        <p>
          Could not load the live catalogue from{" "}
          <code className="rounded bg-amber-100 px-1 py-0.5 break-all">
            {publicApiUrl()}
          </code>
          . Check the API is deployed and healthy, then refresh.
        </p>
      )}
    </div>
  );
}