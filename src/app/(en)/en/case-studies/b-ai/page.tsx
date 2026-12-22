import BaiApp from "@world/bai/App";
import { AutomationDemos } from "@/components/AutomationDemos";
import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";
export const metadata=automationMetadata("case","en");
export default function Page(){return <AutomationGrowthPage kind="case" lang="en" story={<BaiApp project en={true} />} demos={<AutomationDemos kind="case" lang="en" />} />;}
