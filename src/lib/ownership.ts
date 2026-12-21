export const ownershipNames = [
  ["A · Gotowy system","A · Subscription"],
  ["B · Rozbudowa","B · Extend"],
  ["C · Własna aplikacja","C · Custom build"],
] as const;
export const costLabels = [
  ["Start i migracja danych","Setup and data migration"],
  ["Stałe opłaty miesięczne","Monthly fixed fees"],
  ["Za osobę miesięcznie","Monthly fee per user"],
  ["Obsługa i zmiany co miesiąc","Monthly support and changes"],
  ["Eksport danych na koniec","Exit and data export"],
] as const;
export const currencies = ["PLN","EUR","GBP","USD"] as const;
export type Currency = typeof currencies[number];
export const exampleOffers = [
  [3500,180,125,120,800],
  [18500,320,40,250,1200],
  [33500,360,0,350,1500],
];
export const feeLimit = 10_000_000;
export const seatLimit = 10000;
export const monthLimit = 60;

// Money is aggregated in minor units. All valid inputs stay below MAX_SAFE_INTEGER.
export function compareOwnership(offers:number[][],seats:number,months:number) {
  if (offers.length!==3 || offers.some(items => items.length!==5 || items.some(value=>
    !Number.isFinite(value)||value<0||value>feeLimit||Math.abs(value-Number(value.toFixed(2)))>1e-8))) return null;
  if (!Number.isInteger(seats)||seats<1||seats>seatLimit||!Number.isInteger(months)||months<1||months>monthLimit) return null;
  const plans = offers.map(items=>{
    const [setup,fixed,perSeat,support,exit] = items.map(n=>Math.round(n*100));
    const monthly = fixed+seats*perSeat+support;
    return { setup, monthly, exit };
  });
  const sequence = Array.from({length:monthLimit},(_,index)=>{
    const month = index+1;
    const amounts = plans.map(p=>p.setup+month*p.monthly+p.exit);
    const low = Math.min(...amounts);
    const best = amounts.map((n,j)=>n===low?j:-1).filter(j=>j!==-1);
    return { month, amounts, best, low, spread:Math.max(...amounts)-low };
  });
  const periods: {from:number;to:number;best:number[]}[] = [];
  for (const {month,best} of sequence) {
    const last=periods[periods.length-1];
    if (last && last.best.join()===best.join()) last.to=month;
    else periods.push({from:month,to:month,best});
  }
  return {plans, sequence, periods, current:sequence[months-1]};
}

export type ModelComparison = NonNullable<ReturnType<typeof compareOwnership>>;
