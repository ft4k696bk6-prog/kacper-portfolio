import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";

export const metadata = automationMetadata("workers", "en");

export default function Page() {
  return <AutomationGrowthPage kind="workers" lang="en" />;
}
