import { describe, expect, it } from "vitest";
import { readParameter } from "./local-number";
import { evaluateModel, getModel, operationsModels, type ScenarioKey } from "./operations-models";
import { serviceCities } from "./service-cities";
import { scenarioAlternates, scenarioCities, scenarioForSlug } from "../content/operations-paths";
import { operationsExamples } from "../content/operations-examples";

const expected: Record<ScenarioKey, [number,number,number]> = {
  warszawa: [5,21,36], krakow:[1591.2,1836,244.8], wroclaw:[33.6,1260,1680],
  poznan:[167,18,29.7], gdansk:[1,7,14], szczecin:[1625.4,378,6.5016], lodz:[7.5,90,4.5],
  katowice:[5,125,25], lublin:[6.3,18,756], rzeszow:[169,59,110/24], bialystok:[12,6,1080],
  kielce:[3.8,56,19], olsztyn:[125,125*100/240,240], torun:[3,14,658], bydgoszcz:[306,12,765],
  opole:[2900/42,8,5], "zielona-gora":[162,1,8], "gorzow-wielkopolski":[36,36,24],
};

describe("Operational examples for regional service pages",()=>{
  it("uses a separate model per city with complete PL/EN text and paired canonical URLs", () => {
    const slugs = serviceCities.map(({slug})=>slug).sort();
    expect(slugs).toHaveLength(18);
    for(const table of [operationsModels,operationsExamples,expected]) expect(Object.keys(table).sort()).toEqual(slugs);
    for(const lang of [0,1]) {
      for(const field of ["topic","title","situation","rule","question","check","proposal","scope"] as const) {
        expect(new Set(Object.values(operationsExamples).map(ex=>ex[field][lang])).size).toBe(slugs.length);
      }
    }
    for (const {key} of scenarioCities) {
      expect(scenarioAlternates(key)).toEqual({"pl-PL":"https://bernecki.dev/uslugi/"+key,en:"https://bernecki.dev/en/services/poland/"+key});
      expect(operationsExamples[key].next).not.toBe(key);
      expect(scenarioForSlug(operationsExamples[key].next)).toBeDefined();
    }
    for(const invalid of ["","__proto__","constructor","not-a-place"]) expect(scenarioForSlug(invalid)).toBeUndefined();
  });

  for (const {key} of scenarioCities) it("checks default, boundary and invalid values for "+key,()=>{
    const fields = getModel(key).fields;
    const values = fields.map(field=>field.value);
    const { result } = evaluateModel(key,values);
    expected[key].forEach((value,i)=>expect(result?.[i]).toBeCloseTo(value,7));
    for (const edge of ["min","max"] as const) {
      const current = evaluateModel(key,fields.map(field=>field[edge]));
      if (!current.reason) expect(current.result?.every(Number.isFinite)).toBe(true);
    }
    expect(evaluateModel(key,[]).result).toBeNull();
    fields.forEach(({min,max,decimals},i) => {
      for (const n of [min-1,max+1,NaN,Infinity,min+10**(-decimals-1)]) {
        const input = values.slice();
        input[i]=n;
        expect(evaluateModel(key,input).result).toBeNull();
      }
    });
  });
  it("accepts numbers with Polish and English separators while rejecting ambiguous strings",()=>{
    for (const text of ["2\u00a0350,50","2350.50","2 350.5"]) expect(readParameter(text,2)).toBe(2350.5);
    for (const text of ["","  ","2 3","2,4.5","3.999","1e3","200kg","0x40","-1"]) expect(readParameter(text,2)).toBeNaN();
    expect(readParameter("3,1",0)).toBeNaN();
  });
  it("does not split bookings, round away shortfalls or silently discard loss scenarios",()=>{
    expect(evaluateModel("gdansk",[2,3,4,5]).result).toEqual([0,4,9]);
    expect(evaluateModel("bialystok",[13,12,90]).result).toEqual([2,11,180]);
    expect(evaluateModel("torun",[51,25,350,10]).result).toEqual([3,24,-540]);
    expect(evaluateModel("warszawa",[4,5,12,4]).result).toEqual([4,0,5]);
    expect(evaluateModel("wroclaw",[0,0.07,8,0]).result?.[0]).toBe(0.07);
    expect(evaluateModel("olsztyn",[1,1,10.01,10]).result).toEqual([2,200,1]);
    expect(evaluateModel("opole",[20,21,19]).reason).not.toBeNull();
    expect(evaluateModel("opole",[20,19,20]).reason).not.toBeNull();
    expect(evaluateModel("katowice",[30,15,2,40]).reason).not.toBeNull();
  });
});
