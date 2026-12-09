import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";

export const metadata = automationMetadata("booking", "en");

export default function Page() {
  return <AutomationGrowthPage kind="booking" lang="en" />;
}
