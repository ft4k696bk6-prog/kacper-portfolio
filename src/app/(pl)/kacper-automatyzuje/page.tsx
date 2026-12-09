import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";

export const metadata = automationMetadata("author", "pl");

export default function Page() {
  return <AutomationGrowthPage kind="author" lang="pl" />;
}
