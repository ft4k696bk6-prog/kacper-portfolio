import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";
import { isServiceKey } from "@/content/service-routes";
import { ServiceOffer, serviceMetadata } from "@/components/ServiceOffer";
import { commercialServiceSlugs } from "@/content/commercial-services";

type Props = { params: Promise<{ usluga: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return commercialServiceSlugs.map((usluga) => ({ usluga }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { usluga } = await params;
  if (usluga === "automatyzacja-obslugi-klienta") return automationMetadata("support", "pl");
  if (!isServiceKey(usluga)) notFound();
  return serviceMetadata(usluga, false);
}

export default async function ServiceHubPage({ params }: Props) {
  const { usluga } = await params;
  if (usluga === "automatyzacja-obslugi-klienta") return <AutomationGrowthPage kind="support" lang="pl" />;
  if (!isServiceKey(usluga)) notFound();
  return <ServiceOffer serviceKey={usluga} en={false} />;
}
