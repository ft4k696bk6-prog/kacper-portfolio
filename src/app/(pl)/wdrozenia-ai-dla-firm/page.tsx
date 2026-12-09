import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";

export const metadata = automationMetadata("ai", "pl");

export default function Page() {
  return <AutomationGrowthPage kind="ai" lang="pl" />;
}
