export type WebsiteCosts = {
  launch: string;
  annual: string;
  monthly: string;
  renewal: string | null;
};

export const websiteExample: WebsiteCosts = {
  launch: "3900", annual: "450", monthly: "100", renewal: null,
};

// Accept both decimal separators and spaces between groups of three digits.
// Prices stay in grosz so a monthly fee cannot accumulate rounding errors.
export function readBudgetAmount(text: string) {
  const match = /^(\d{1,7}|\d{1,3}(?:[ \u00a0\u202f]\d{3}){1,2})(?:[,.](\d{1,2}))?$/.exec(text.trim());
  if (!match) return null;
  const amount = Number(match[1].replace(/\s/g, "")) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return amount <= 100_000_000 ? amount : null;
}

export function websiteBudget(costs: WebsiteCosts) {
  const launch = readBudgetAmount(costs.launch);
  const annual = readBudgetAmount(costs.annual);
  const monthly = readBudgetAmount(costs.monthly);
  const renewal = costs.renewal === null ? annual : readBudgetAmount(costs.renewal);
  if (launch === null || annual === null || monthly === null || renewal === null) return null;
  const first = launch + annual + 12 * monthly;
  const second = renewal + 12 * monthly;
  return { first, second, total: first + second };
}
