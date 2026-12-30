import { notFound } from "next/navigation";
import { AiRescuePage, rescueMetadata } from "@/components/AiRescuePage";
import { rescueKeys, rescueKeyForSlug, rescuePath } from "@/content/ai-rescue";
export const dynamicParams = false;
export function generateStaticParams(){return rescueKeys.filter(k=>k!=="hub").map(k=>({slug:rescuePath(k,"en").split("/").at(-1)!}));}
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props){const key=rescueKeyForSlug((await params).slug,"en");if(!key)notFound();return rescueMetadata(key,"en");}
export default async function Page({params}:Props){const key=rescueKeyForSlug((await params).slug,"en");if(!key)notFound();return <AiRescuePage keyName={key} lang="en"/>;}
