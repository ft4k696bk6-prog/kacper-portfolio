import { notFound } from "next/navigation";
import { BaiOutcomePage, outcomeMetadata } from "@/components/BaiOutcomePage";
import { outcomeKeys, outcomeKeyForSlug, outcomePath } from "@/content/bai-outcomes";
export const dynamicParams=false;
export function generateStaticParams(){return outcomeKeys.map(key=>({slug:outcomePath(key,"pl").split("/").at(-1)!}));}
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props){const key=outcomeKeyForSlug((await params).slug,"pl");if(!key)notFound();return outcomeMetadata(key,"pl");}
export default async function Page({params}:Props){const key=outcomeKeyForSlug((await params).slug,"pl");if(!key)notFound();return <BaiOutcomePage keyName={key} lang="pl"/>;}
