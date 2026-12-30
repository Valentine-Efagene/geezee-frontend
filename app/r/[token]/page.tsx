import type { Metadata } from "next";
import { RiderHandoffForm } from "@/components/rider-handoff-form";

// The address is the rider's key to this delivery, so keep it out of search and away from other sites.
export const metadata: Metadata = {
  title: "Confirm delivery",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function RiderHandoffPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return (
    <main className="flex flex-1 flex-col">
      <RiderHandoffForm token={token} />
    </main>
  );
}
