import { AutomationDemos } from "@/components/AutomationDemos";
import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";
export const metadata=automationMetadata("case","pl");
export default function Page(){return <AutomationGrowthPage kind="case" lang="pl" demos={<AutomationDemos kind="case" lang="pl" />} />;}
