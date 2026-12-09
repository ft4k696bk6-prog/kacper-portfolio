import { AutomationDemos } from "@/components/AutomationDemos";
import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";
export const metadata=automationMetadata("social","pl");
export default function Page(){return <AutomationGrowthPage kind="social" lang="pl" demos={<AutomationDemos kind="social" lang="pl" />} />;}
