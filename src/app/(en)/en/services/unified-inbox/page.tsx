import { AutomationDemos } from "@/components/AutomationDemos";
import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";
export const metadata=automationMetadata("inbox","en");
export default function Page(){return <AutomationGrowthPage kind="inbox" lang="en" demos={<AutomationDemos kind="inbox" lang="en" />} />;}
