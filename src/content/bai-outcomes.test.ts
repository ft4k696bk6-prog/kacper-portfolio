import {describe,expect,it} from "vitest";
import sitemap from "../app/sitemap";
import {outcomeMetadata} from "../components/BaiOutcomePage";
import {isOutcomeTopic,outcomeAlternates,outcomeContact,outcomeCopy,outcomeKeys,outcomeLabel,outcomeKeyForSlug,outcomeOrigin,outcomePageKeys,outcomePath} from "./bai-outcomes";
import {automationRoutes} from "./automation-routes";

describe("B-AI commercial outcome cluster",()=>{
 it("adds 10 distinct outcome intents and hub, with reciprocal canonical editions",()=>{
  const entries=sitemap(),routes=outcomePageKeys.flatMap(key=>(["pl","en"] as const).map(lang=>outcomePath(key,lang)));
  expect(routes).toHaveLength(22);expect(new Set(routes).size).toBe(22);
  expect(routes).not.toContain(automationRoutes.workers.pl);expect(routes).not.toContain(automationRoutes.workers.en);
  expect(entries.some(entry=>entry.url===outcomeOrigin+automationRoutes.workers.pl)).toBe(true);
  for(const key of outcomePageKeys)for(const lang of ["pl","en"] as const){
   const path=outcomePath(key,lang),url=outcomeOrigin+path,meta=outcomeMetadata(key,lang),label="B-AI · "+outcomeLabel(key,lang);
   expect(entries.filter(entry=>entry.url===url)).toHaveLength(1);expect(entries.find(entry=>entry.url===url)?.alternates?.languages).toEqual(outcomeAlternates(key));
   expect(meta.alternates).toEqual({canonical:url,languages:outcomeAlternates(key)});expect(meta.robots).toEqual({index:true,follow:true});expect(isOutcomeTopic(label,lang==="en")).toBe(true);expect(label.length).toBeLessThan(100);
   const contact=new URL(outcomeContact(key,lang),outcomeOrigin);expect(contact.pathname).toBe(lang==="en"?"/en/contact":"/kontakt");expect(contact.searchParams.get(lang==="en"?"service":"usluga")).toBe(label);expect(contact.hash).toBe("#zapytanie");
   if(key!=="hub")expect(outcomeKeyForSlug(path.split("/").at(-1)!,lang)).toBe(key);
  }
  expect(outcomeKeyForSlug("unrelated", "pl")).toBeUndefined();expect(isOutcomeTopic("arbitrary user query",false)).toBe(false);expect(entries.some(e=>e.url.endsWith("/404"))).toBe(false);
 });
 it("requires complete language-specific outcome, sample rows, human boundary, acceptance, and distinct metadata",()=>{
  for(const lang of ["pl","en"] as const){
   expect(new Set(outcomeKeys.map(key=>outcomeCopy[key][lang].title)).size).toBe(10);expect(new Set(outcomeKeys.map(key=>outcomeCopy[key][lang].description)).size).toBe(10);
   for(const key of outcomeKeys){const p=outcomeCopy[key][lang];expect(p.intro.length).toBeGreaterThan(100);expect(p.workflow).toHaveLength(3);expect(p.items).toHaveLength(3);expect(p.faq).toHaveLength(2);expect(p.boundary.length).toBeGreaterThan(75);expect(p.acceptance.length).toBeGreaterThan(75);expect(p.intro).not.toBe(outcomeCopy[key][lang==="pl"?"en":"pl"].intro);}
  }
 });
});
