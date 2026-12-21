import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import cityCounts from "../content/regon-cities.json";
import { scenarioCities } from "../content/operations-paths";
import { areaName, asText, byCode, compare, counties, groups, mapSize, national, readSelection,
  reportSummary, searchCounties, shade, shareSelection } from "./regon";

describe("REGON register snapshots", () => {
  it("uses a unique geographic outline and BDL unit for each TERYT code", () => {
    expect(byCode.size).toBe(380);
    expect(new Set(counties.map(c => c.unit)).size).toBe(380);
    expect(new Set(counties.map(c => c.shape[0])).size).toBe(380);
    expect(counties.filter(c => c.city)).toHaveLength(66);
    expect(new Set(counties.map(c => c.province)).size).toBe(16);
    expect(new Set(counties.map(c => c.name)).size).toBe(370);
    expect(new Set(counties.map(c => c.name + c.province)).size).toBe(380);
    for (const { code, unit, shape:[d,x,y] } of counties) {
      expect(code).toBe(unit.slice(2,4) + unit.slice(7,9));
      expect(d).toMatch(/^M[0-9 ,MZ]+Z$/);
      expect(x > 0 && x < mapSize[0] && y > 0 && y < mapSize[1]).toBe(true);
    }
  });

  it("keeps all five classes exhaustive at both dates and preserves the national series", () => {
    for (const series of [national, ...counties.map(c => c.series)]) {
      expect(series).toHaveLength(12);
      for (const offset of [0,6]) {
        expect(series[offset]).toBe(series.slice(offset+1,offset+6).reduce((a,b)=>a+b,0));
      }
      for (const key of ["previous","current"] as const) {
        expect(compare(series,"10+")[key]).toBe(compare(series,"10-49")[key] +
          compare(series,"50-249")[key] + compare(series,"250+")[key]);
      }
    }
    const all = reportSummary("all");
    expect(all.country).toMatchObject({previous:5411692,current:5532543,change:120851});
    expect(all.counts).toEqual({up:370,down:10,same:0});
    expect(all.country.previous-all.rows.reduce((s,v)=>s+v.previous,0)).toBe(1904);
    expect(all.country.current-all.rows.reduce((s,v)=>s+v.current,0)).toBe(2135);
    const ten = reportSummary("10+");
    expect(ten.country).toMatchObject({previous:158409,current:156623,change:-1786});
    expect(ten.counts).toEqual({up:71,down:270,same:39});
    expect(compare(national,"10-49").change).toBe(-1637);
    expect(compare(byCode.get("1418")!.series,"10+")).toMatchObject({previous:941,current:960,change:19});
    expect(compare(byCode.get("1465")!.series,"10+")).toMatchObject({current:15335,change:-152});
    expect(compare(byCode.get("1465")!.series,"all").change).toBe(19880);
  });

  it("keeps a zero denominator separate from a stable count", () => {
    const noBase = compare([0,0,0,0,0,0,1,0,0,0,1,0],"250+");
    expect(noBase).toEqual({previous:0,current:1,change:1,rate:null});
    expect(asText(false).pct(noBase.rate)).toBe("Brak bazy");
    expect(asText(true).pct(noBase.rate)).toBe("No base");
    expect([-.05,-.03,-.01,0,.01,.03,.05,null].map(shade)).toEqual([0,1,2,3,4,5,6,7]);
  });

  it("matches the operating examples to the right city, never its surrounding county", () => {
    expect(scenarioCities).toHaveLength(18);
    for (const { key, name } of scenarioCities) {
      const [code, previous, current, previousTen, currentTen] = cityCounts[key];
      const area = byCode.get(String(code))!;
      expect(area.city).toBe(true);
      expect(area.name).toBe(name);
      expect(compare(area.series,"all")).toMatchObject({previous,current});
      expect(compare(area.series,"10+")).toMatchObject({previous:previousTen,current:currentTen});
    }
  });

  it("recognises accents, English names, provinces, TERYT and duplicate county names", () => {
    for (const term of ["Łódź","LODZ","1061"]) expect(searchCounties(term)[0].code).toBe("1061");
    expect(searchCounties("opolskie").every(area=>area.province==="opolskie")).toBe(true);
    expect(searchCounties("warsaw")[0].name).toBe("Warszawa");
    expect(searchCounties("Cracow")[0].name).toBe("Kraków");
    const names = counties.map(area => area.name);
    for (const duplicate of names.filter((name,i)=>names.indexOf(name) !== i)) {
      expect(searchCounties("powiat "+duplicate).map(area=>area.name)).toEqual([duplicate,duplicate]);
    }
    expect(searchCounties("powiat opolski")).toHaveLength(2);
    expect(searchCounties("opolski lubelskie")).toHaveLength(1);
    expect(searchCounties("mazowieckie").every(area=>area.province==="mazowieckie")).toBe(true);
    expect(searchCounties("")).toHaveLength(380);
    expect(areaName(byCode.get("1418")!,true)).toBe("Piaseczyński County");
  });

  it("shares only validated county and segment values without adding crawlable queries", () => {
    for (const en of [false,true]) for (const code of ["", "0201","1465"]) for (const group of groups) {
      const hash = shareSelection(code,group,en);
      expect(hash.startsWith("#")).toBe(true);
      expect(readSelection(hash)).toEqual({code,group});
    }
    expect(readSelection("#county-9999&size=<x>")).toEqual({code:"",group:"10+"});
    expect(shareSelection("unknown","10+",false)).toBe("#size=10%2B");
  });

  for (const lang of ["pl","en"]) it("matches the published figures in the " + lang + " download", () => {
    const base="public/market/regon-2026-q3-"+lang;
    const [, ...rows] = readFileSync(base+".csv","utf8").trim().split(/\r?\n/);
    expect(rows).toHaveLength(381);
    expect(new Set(rows.map(r=>r.split(lang==="pl"?";":",")[1])).size).toBe(381);
    for (const row of rows) {
      const fields = row.split(lang==="pl"?";":",");
      const series = fields[1]==="PL" ? national : byCode.get(fields[1])!.series;
      const ten = compare(series,"10+");
      expect(fields.slice(5,21).map(Number)).toEqual([...series,ten.previous,ten.current,compare(series,"all").change,ten.change]);
    }
    const og = readFileSync(base+".png");
    expect([og.readUInt32BE(16),og.readUInt32BE(20)]).toEqual([1200,630]);
    expect(readFileSync(base+".xlsx").subarray(0,2).toString()).toBe("PK");
  });
});
