import type { Metadata } from "next"
import { areaKeys, workflowIndex, operationPath, type AreaKey, type Region } from "@/content/operations"
import { stories } from "@/content/operating-stories"

export const base="https://bernecki.dev"
export const languages=(en:boolean)=>(pl:string,eng:string)=>en?eng:pl
export const name=(lang:Region)=>lang==="en"?"Business software":"Programy dla firm"
export function guideName(lang:Region,id?:AreaKey){
  return id?stories[id][lang].title:name(lang)+(lang==="en"?" and workflow automation":" i automatyzacja pracy")
}
export function introduction(lang:Region,id?:AreaKey){
  return id?stories[id][lang].description:lang==="en"?
    "Explore 30 workflows for sales, logistics, manufacturing, customer service and finance. Find the right software for your team and see how B-AI fits.":
    "Poznaj 30 zastosowań dla sprzedaży, logistyki, produkcji, obsługi i finansów. Wybierz program dla firmy i sprawdź, co przejmie B-AI."
}
export function workflowMeta(lang:Region,id?:AreaKey):Metadata{
  const title=guideName(lang,id)+" | Bernecki.dev", description=introduction(lang,id)
  const canonical=base+operationPath(lang,id)
  const image=base+"/bai/share-"+lang+".jpg"
  return {title,description,
    alternates:{canonical,languages:{"pl-PL":base+operationPath("pl",id),en:base+operationPath("en",id)}},
    openGraph:{title,description,type:"website",url:canonical,locale:lang==="pl"?"pl_PL":"en_US",images:[image]},
    twitter:{card:"summary_large_image",title,description,images:[image]}}
}

export function structured(lang:Region,id?:AreaKey){
  const en=lang==="en",url=base+operationPath(lang,id)
  const crumbs=[[en?"Home":"Strona główna",en?base+"/en":base+"/"],[name(lang),base+operationPath(lang)]]
  if(id)crumbs.push([workflowIndex[id].name[lang],url])
  const person={"@type":"Person","@id":base+"/#person",name:"Kacper Bernecki",url:base}
  const common={name:guideName(lang,id),url,description:introduction(lang,id)}
  const story=id&&stories[id][lang]
  const subject=story?
    {"@type":"Service",...common,"@id":url+"#service",provider:person,serviceType:story.title}:
    {"@type":"ItemList","@id":url+"#list",numberOfItems:areaKeys.length,
      itemListElement:areaKeys.map((key,i)=>({"@type":"ListItem",position:i+1,name:stories[key][lang].title,url:base+operationPath(lang,key)}))}
  const faq=story?{"@type":"FAQPage","@id":url+"#faq",inLanguage:lang,
    mainEntity:story.faq.map(([question,text])=>({"@type":"Question",name:question,acceptedAnswer:{"@type":"Answer",text}}))}:undefined
  return {"@context":"https://schema.org","@graph":[
    {...common,"@type":story?"WebPage":"CollectionPage","@id":url+"#page",inLanguage:lang,
      mainEntity:{"@id":subject["@id"]},author:person,breadcrumb:{"@id":url+"#path"},
      ...(faq&&{hasPart:{"@id":faq["@id"]}})},
    {"@type":"BreadcrumbList","@id":url+"#path",itemListElement:crumbs.map(([name,item],i)=>({"@type":"ListItem",position:i+1,name,item}))},
    subject,...(faq?[faq]:[])]}
}
