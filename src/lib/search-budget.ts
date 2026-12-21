export type CampaignAssumptions = {
  budget: number;
  cpc: number;
  conversion: number;
  close: number;
  management: number;
  margin: number;
};

export const exampleCampaign: CampaignAssumptions = {
  budget: 1500, cpc: 5, conversion: 4, close: 10, management: 0, margin: 0,
};

export function searchBudget({ budget, cpc, conversion, close, management, margin }: CampaignAssumptions) {
  if ([budget, cpc, conversion, close, management, margin].some(value => !Number.isFinite(value) || value < 0)
     || cpc < 0.01 || cpc > 100_000 || conversion > 100 || close > 100
     || Math.max(budget, management, margin) > 10_000_000) return null;
  const clicks = budget / cpc;
  const leads = clicks * conversion / 100;
  const customers = leads * close / 100;
  const total = budget + management;
  const cpl = leads > 0 ? total / leads : null;
  const cac = customers > 0 ? total / customers : null;
  const surplus = margin > 0 ? margin * customers - total : null;
  // A break-even purchase count must cover the entire spend. Work in cents
  // so an exact multiple cannot round up by an extra customer.
  const cents = (value: number) => Math.round(value * 100);
  const target = cents(margin) > 0 ? Math.ceil((cents(budget) + cents(management)) / cents(margin)) : null;
  return { clicks, leads, customers, total, cpl, cac, surplus, target };
}
