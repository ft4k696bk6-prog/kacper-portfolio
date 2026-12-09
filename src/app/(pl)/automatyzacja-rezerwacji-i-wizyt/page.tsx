import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";

export const metadata = automationMetadata("booking", "pl");

export default function Page() {
  return <AutomationGrowthPage kind="booking" lang="pl" />;
}
