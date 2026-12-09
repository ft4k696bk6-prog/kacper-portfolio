import { AutomationDemos } from "@/components/AutomationDemos";
import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";
export const metadata=automationMetadata("social","en");
export default function Page(){return <AutomationGrowthPage kind="social" lang="en" demos={<AutomationDemos kind="social" lang="en" />} />;}
