import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PolicyDocument } from "@/components/policy-document";
import { POLICIES, shopPage } from "@/lib/shop-pages";
import { getShopContent } from "@/lib/store-settings";

const getPolicy = (slug: string) => POLICIES.find((p) => p.slug === slug);

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return POLICIES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const policy = getPolicy(slug);
  if (!policy) {
    return { title: "Policy" };
  }
  return {
    title: policy.title,
    description: shopPage(await getShopContent(), slug)?.summary,
  };
}

export default async function PolicyPage({ params }: Props) {
  const { slug } = await params;
  const policy = getPolicy(slug);
  if (!policy) notFound();
  return <PolicyDocument policy={policy} />;
}