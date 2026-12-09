import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";

export const metadata = automationMetadata("ai", "en");

export default function Page() {
  return <AutomationGrowthPage kind="ai" lang="en" />;
}
