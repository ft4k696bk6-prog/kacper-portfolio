import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";

export const metadata = automationMetadata("workers", "pl");

export default function Page() {
  return <AutomationGrowthPage kind="workers" lang="pl" />;
}
