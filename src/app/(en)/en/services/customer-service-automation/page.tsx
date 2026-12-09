import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";

export const metadata = automationMetadata("support", "en");

export default function Page() {
  return <AutomationGrowthPage kind="support" lang="en" />;
}
