import { Guide } from "@/components/operations/Guide"
import { workflowMeta } from "@/components/operations/workflow"
import { areaKeys, workflowIndex, operationFor } from "@/content/operations"
import { notFound } from "next/navigation"

const lang="en"
type Props={params:Promise<{slug:string}>}
export function generateStaticParams(){
  return areaKeys.map(id=>({slug:workflowIndex[id].slug[lang]}))
}
export async function generateMetadata({params}:Props){
  const id=operationFor(lang,(await params).slug)
  if(!id) notFound()
  return workflowMeta(lang,id)
}
export default async function Page({params}:Props){
  const id=operationFor(lang,(await params).slug)
  if(!id) notFound()
  return <Guide key={id} lang={lang} id={id}/>
}
