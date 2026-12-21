import { readFileSync } from "node:fs";
import { strFromU8,unzipSync } from "fflate";
import { describe,expect,it } from "vitest";
import { compareOwnership, exampleOffers, feeLimit, monthLimit, seatLimit } from "./ownership";
import { ownershipWorkbook } from "./ownership-book";

describe("Software cost comparison",()=>{
  it("shows all switches, including the exact tie, without dropping exit fees",()=>{
    const model=compareOwnership(exampleOffers,12,36)!;
    expect(model.current.amounts).toEqual([6910000,5750000,6056000]);
    expect(model.current.spread).toBe(1160000);
    expect(model.periods).toEqual([
      {from:1,to:20,best:[0]},{from:21,to:44,best:[1]},
      {from:45,to:45,best:[1,2]},{from:46,to:60,best:[2]},
    ]);
    expect(model.sequence[11].low).toBe(2590000);
    expect(model.sequence[44].low).toBe(6695000);
    expect(model.sequence[59].low).toBe(7760000);
  });
  it("compares invoices using minor units and handles a free option",()=>{
    const same=Array.from({length:3},()=>[0.01,0.07,0.23,0.1,0.29]);
    expect(compareOwnership(same,3,7)?.current.low).toBe(632);
    const zero=Array.from({length:3},()=>Array(5).fill(0));
    const free=compareOwnership(zero,1,1)!;
    expect(free.periods).toEqual([{from:1,to:60,best:[0,1,2]}]);
    expect(free.current.spread).toBe(0);
  });
  it("keeps the largest valid totals safe to represent",()=>{
    const offers=Array.from({length:3},()=>Array(5).fill(feeLimit));
    const max=compareOwnership(offers,seatLimit,monthLimit)!;
    expect(max.current.amounts.every(Number.isSafeInteger)).toBe(true);
    expect(max.current.low).toBe((2+monthLimit*(2+seatLimit))*feeLimit*100);
  });
  it("requires complete comparable quotes",()=>{
    expect(compareOwnership(exampleOffers.slice(1),5,12)).toBeNull();
    for(const n of [NaN,Infinity,-1,0.009,feeLimit+1]){
      expect(compareOwnership([[0,1,n,0,0],...exampleOffers.slice(1)],2,12)).toBeNull();
    }
    for(const [people,months] of [[0,60],[1,61],[1.5,12],[1,0],[seatLimit+1,36]]) {
      expect(compareOwnership(exampleOffers,people,months)).toBeNull();
    }
    expect(()=>ownershipWorkbook(exampleOffers,1,36,"=A1" as "PLN",true)).toThrow();
  });
  for (const en of [false,true]) it("has a current, local-only formula workbook in "+(en?"English":"Polish"),()=>{
    const file="public/briefs/software-comparison-"+(en?"en":"pl")+".xlsx";
    const source=unzipSync(readFileSync(file));
    const output=unzipSync(ownershipWorkbook(exampleOffers,12,36,"PLN",en));
    expect(Object.keys(source)).toEqual(Object.keys(output));
    for (const key of Object.keys(output)) {
      expect(strFromU8(output[key])).toEqual(strFromU8(source[key]));
      expect(strFromU8(output[key])).not.toContain('TargetMode="External"');
    }
    const main=strFromU8(output["xl/worksheets/sheet1.xml"]);
    expect(main).toContain("<v>57500</v>");
    expect(main).toContain("B9*$C$4");
    expect(main).toContain(en?"Software cost comparison":"Porównanie kosztów oprogramowania");
    const trial=exampleOffers.map(p=>[...p]);
    trial[0][0]=1250.52;
    const updated=unzipSync(ownershipWorkbook(trial,2,12,"EUR",en));
    const sheet=strFromU8(updated["xl/worksheets/sheet1.xml"]);
    expect(sheet).toContain("<v>8650.52</v>");
    expect(sheet).toContain("<t>EUR</t>");
    expect(strFromU8(updated["xl/worksheets/sheet2.xml"]).match(/<f>/g)?.length).toBe(240);
  });
});
