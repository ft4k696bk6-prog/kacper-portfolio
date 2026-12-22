import { describe, it, expect } from "vitest"
import { workflowIndex, operationPath, operationDraft, type AreaKey, type Region } from "./operations"
import { stories } from "./operating-stories"
import { priceTime, labNotes } from "../lib/operating-cost"
import sitemap from "../app/sitemap"
import { episodes } from "../lib/bai/factory"
import { advice } from "../lib/bai/journey"

const entries=Object.keys(workflowIndex) as AreaKey[]
const addresses=sitemap()
const domain="https://bernecki.dev"

describe("Find the right process before choosing a system",()=>{
  it("only starts authored prompts from the allowlist",()=>{
    for(const unsafe of ["#ask-work-__proto__","#ask-work-constructor","#ask-work-warranty?text=x","#ask-work-toString","#ask-work-","#ask-work-claims%0aevil"]) expect(operationDraft(unsafe,false)).toBe("")
  })
  it("covers thirty different operational problems",()=>{
    expect(entries.length).toBeGreaterThanOrEqual(30)
    expect(Object.keys(stories).sort()).toEqual([...entries].sort())
  })
  for(const lang of ["pl","en"] as Region[]) it("has original paired pages, contextual demos and specific questions in "+lang,()=>{
    const en=lang==="en",seen=new Set<string>()
    for(const id of [undefined,...entries]){
      const url=domain+operationPath(lang,id)
      const found=addresses.filter(row=>row.url===url)
      expect(found,url).toHaveLength(1)
      expect(found[0].alternates?.languages).toMatchObject({"pl-PL":domain+operationPath("pl",id),en:domain+operationPath("en",id)})
      if(!id)continue
      const story=stories[id][lang],meta=workflowIndex[id],draft=operationDraft("#ask-work-"+id,en)
      expect(episodes(en)[meta.scene]).toBeDefined()
      expect(draft.length).toBeGreaterThan(30)
      expect(advice(draft,en)?.context?.example,draft).toBe(meta.scene)
      expect(story.examples.length).toBeGreaterThanOrEqual(6)
      expect(story.trials.map(t=>t.verdict).sort()).toEqual(["check","hold","pass"])
      expect(story.faq.length).toBeGreaterThanOrEqual(2)
      expect(story.related.every(k=>entries.includes(k)&&k!==id)).toBe(true)
      expect(story.description.length).toBeLessThan(171)
      for(const value of [story.title,story.description,story.question,story.reply,...story.examples.flat(),...story.faq.flat()]){
        expect(value.length).toBeGreaterThan(8)
        expect(seen.has(value),value).toBe(false)
        seen.add(value)
      }
      const notes=labNotes(id,lang,story,meta.sample.map(String))
      expect(notes).toContain(url)
      expect(notes).toContain(story.trials[0].reaction)
      expect(notes).toContain(story.measure)
    }
  })
})
describe("Time is capacity. Only avoided costs can service a cash outlay.",()=>{
  it("includes checks, separates monthly cash and setup and counts labour once",()=>{
    expect(priceTime(["400","9","3","60","400","600","1000"])).toEqual({hours:40,labour:2400,cash:200,months:5})
    expect(priceTime(["400","9","3","60","0","0","0"])).toEqual({hours:40,labour:2400,cash:0,months:null})
    expect(priceTime(["400","9","10,5","60","50","0","100"])).toEqual({hours:-10,labour:-600,cash:-50,months:null})
    expect(priceTime(["40","2.5","2","60","20","80","0"])?.months).toBe(0)
    expect(priceTime(["30","1","1","0","3.4","3.45","0.1"])?.months).toBe(2)
  })
  it("does not coerce missing, invalid or implausible data into money",()=>{
    for(const a of [" ","","1e3","12xyz","-12","infinity","1,0,1","3.2.1","1.2345","999999999999"]){
      expect(priceTime(["310",a,"1","2","0","0","0"])).toBeNull()
    }
    for (const n of ["0","0.4","3,2"]) expect(priceTime([n,"1","1","1","1","0","0"])).toBeNull()
    expect(priceTime(["1","2"])).toBeNull()
  })
})
