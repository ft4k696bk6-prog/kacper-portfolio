import BaiApp from "@world/bai/App";
import { AutomationDemos } from "@/components/AutomationDemos";
import { AutomationGrowthPage, automationMetadata } from "@/components/AutomationGrowthPage";
export const metadata=automationMetadata("case","pl");
export default function Page(){return <AutomationGrowthPage kind="case" lang="pl" story={<BaiApp project en={false} />} demos={<AutomationDemos kind="case" lang="pl" />} />;}
