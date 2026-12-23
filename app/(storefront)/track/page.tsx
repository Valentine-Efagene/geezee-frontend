import type { Metadata } from "next";
import { TrackOrder } from "@/components/track-order";

export const metadata: Metadata = {
  title: "Track order",
  description: "See where your Geezee Hairs order is.",
};

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { order } = await searchParams;
  return <TrackOrder orderNumber={typeof order === "string" ? order : ""} />;
}
