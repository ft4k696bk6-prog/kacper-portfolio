import { describe, expect, it } from "vitest";
import sitemap from "../app/sitemap";
import { isRescueTopic, rescueAlternates, rescueContact, rescueContent, rescueKeyForSlug, rescueKeys, rescueOrigin, rescuePath } from "./ai-rescue";
import { rescueMetadata } from "../components/AiRescuePage";
import { commercialServiceSlugs } from "./commercial-services";

describe("AI rescue service cluster",()=>{
  it("has five distinct buyer intents and ten real canonical language routes",()=>{
    const routes=rescueKeys.flatMap(key=>(["pl","en"] as const).map(lang=>rescuePath(key,lang)));
    expect(new Set(routes).size).toBe(10); expect(routes).not.toContain("/oferta/dokonczenie-aplikacji");
    const entries=sitemap();
    for(const key of rescueKeys)for(const lang of ["pl","en"] as const){
      const path=rescuePath(key,lang),url=rescueOrigin+path,meta=rescueMetadata(key,lang),page=rescueContent[key][lang];
      expect(entries.filter(entry=>entry.url===url)).toHaveLength(1);
      expect(entries.find(entry=>entry.url===url)?.alternates?.languages).toEqual(rescueAlternates(key));
      expect(meta.alternates).toEqual({canonical:url,languages:rescueAlternates(key)});expect(meta.robots).toEqual({index:true,follow:true});
      expect(page.intro.length).toBeGreaterThan(95);expect(page.checks).toHaveLength(3);expect(page.symptoms).toHaveLength(3);expect(page.faq).toHaveLength(3);
      expect(page.title).not.toBe(rescueContent[key][lang==="en"?"pl":"en"].title);
      expect(page.intro).not.toBe(rescueContent[key][lang==="en"?"pl":"en"].intro);
      expect(isRescueTopic(page.label,lang==="en")).toBe(true);expect(page.label.length).toBeLessThan(100);
      const target=new URL(rescueContact(key,lang),rescueOrigin);expect(target.pathname).toBe(lang==="en"?"/en/contact":"/kontakt");expect(target.searchParams.get(lang==="en"?"service":"usluga")).toBe(page.label);
      expect(target.hash).toBe("#zapytanie");
      if(key!=="hub")expect(rescueKeyForSlug(path.split("/").at(-1)!,lang)).toBe(key);
    }
    expect(commercialServiceSlugs).toContain("dokonczenie-aplikacji");expect(entries.some(e=>e.url===rescueOrigin+"/oferta/dokonczenie-aplikacji")).toBe(true);
    expect(rescueKeyForSlug("unrelated", "pl")).toBeUndefined();expect(isRescueTopic("arbitrary query user input",false)).toBe(false);expect(entries.some(e=>e.url.endsWith("/404"))).toBe(false);
  });
  it("keeps titles unique in both locales",()=>{
    for(const lang of ["pl","en"] as const){expect(new Set(rescueKeys.map(key=>rescueContent[key][lang].title)).size).toBe(5);expect(new Set(rescueKeys.map(key=>rescueContent[key][lang].description)).size).toBe(5);}
  });
});
