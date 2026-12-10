import {describe,expect,it} from "vitest";
import {enCaseStudies,plCaseStudies} from "./case-studies";

describe("Cardevo native portfolio case",()=>{
 it("describes the shipped Wallet flow and team scope in both languages",()=>{
  const [pl,en]=[plCaseStudies,enCaseStudies].map(({items})=>items.find(({slug})=>slug==="cardevo"));
  expect(pl?.liveUrl).toBe("https://cardevo.pl/");
  expect(en?.liveUrl).toBe(pl?.liveUrl);
  expect(pl?.images?.[0]?.src).toBe("/images/projects/cardevo-website-r2.jpg");
  expect(en?.images).toHaveLength(2);
  expect(pl?.limitations).toMatch(/zespołow/);
  expect(en?.limitations).toMatch(/team/i);
 });
});
