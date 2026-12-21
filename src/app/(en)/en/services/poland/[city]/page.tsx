import { notFound } from "next/navigation";
import { OperationsPage, operationsMetadata } from "@/components/OperationsPage";
import { scenarioCities, scenarioForSlug } from "@/content/operations-paths";

type PageProps = { params: Promise<{ city: string }> };

export function generateStaticParams() {
  return scenarioCities.map(({ key }) => ({ city: key }));
}

export async function generateMetadata({ params }: PageProps) {
  const key = scenarioForSlug((await params).city);
  return key ? operationsMetadata(key, true) : {};
}

export default async function CityServicesPage({ params }: PageProps) {
  const key = scenarioForSlug((await params).city);
  if (!key) notFound();
  return <OperationsPage scenario={key} en={true} />;
}
