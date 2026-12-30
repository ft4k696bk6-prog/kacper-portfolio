import { notFound } from "next/navigation";
import { AiRescuePage, rescueMetadata } from "@/components/AiRescuePage";
import { rescueKeys, rescueKeyForSlug, rescuePath } from "@/content/ai-rescue";
export const dynamicParams = false;
export function generateStaticParams(){return rescueKeys.filter(k=>k!=="hub").map(k=>({slug:rescuePath(k,"pl").split("/").at(-1)!}));}
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props){const key=rescueKeyForSlug((await params).slug,"pl");if(!key)notFound();return rescueMetadata(key,"pl");}
export default async function Page({params}:Props){const key=rescueKeyForSlug((await params).slug,"pl");if(!key)notFound();return <AiRescuePage keyName={key} lang="pl"/>;}
