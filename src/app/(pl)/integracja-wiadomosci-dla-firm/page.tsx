import { AutomationDemos } from "@/components/AutomationDemos";
import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";
export const metadata=automationMetadata("inbox","pl");
export default function Page(){return <AutomationGrowthPage kind="inbox" lang="pl" demos={<AutomationDemos kind="inbox" lang="pl" />} />;}
