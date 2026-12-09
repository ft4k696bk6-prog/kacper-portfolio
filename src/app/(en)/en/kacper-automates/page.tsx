import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";

export const metadata = automationMetadata("author", "en");

export default function Page() {
  return <AutomationGrowthPage kind="author" lang="en" />;
}
