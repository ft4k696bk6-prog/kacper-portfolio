import { notFound } from "next/navigation";
import { OperationsPage, operationsMetadata } from "@/components/OperationsPage";
import { scenarioCities, scenarioForSlug } from "@/content/operations-paths";

type PageProps = { params: Promise<{ miasto: string }> };

export function generateStaticParams() {
  return scenarioCities.map(({ key }) => ({ miasto: key }));
}

export async function generateMetadata({ params }: PageProps) {
  const key = scenarioForSlug((await params).miasto);
  return key ? operationsMetadata(key, false) : {};
}

export default async function CityServicesPage({ params }: PageProps) {
  const key = scenarioForSlug((await params).miasto);
  if (!key) notFound();
  return <OperationsPage scenario={key} en={false} />;
}
