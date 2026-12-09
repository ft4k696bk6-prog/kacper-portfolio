import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";

export const metadata = automationMetadata("cost", "en");

export default function Page() {
  return <AutomationGrowthPage kind="cost" lang="en" />;
}
