import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";

export const metadata = automationMetadata("cost", "pl");

export default function Page() {
  return <AutomationGrowthPage kind="cost" lang="pl" />;
}
