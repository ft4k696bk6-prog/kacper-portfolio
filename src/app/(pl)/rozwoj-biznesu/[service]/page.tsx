import { notFound } from "next/navigation";
import { BusinessGrowthOfferPage, growthOfferMetadata } from "@/components/BusinessGrowthOfferPage";
import { findGrowthOffer, growthOffers } from "@/content/business-growth-offers";

const lang = "pl" as const;
type PageProps = { params: Promise<{ service: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return growthOffers.map(offer => ({ service: offer[lang].slug }));
}
export async function generateMetadata({ params }: PageProps) {
  const offer = findGrowthOffer((await params).service, lang);
  if (!offer) notFound();
  return growthOfferMetadata(offer, lang);
}
export default async function GrowthOfferRoute({ params }: PageProps) {
  const offer = findGrowthOffer((await params).service, lang);
  if (!offer) notFound();
  return <BusinessGrowthOfferPage offer={offer} lang={lang}/>;
}
