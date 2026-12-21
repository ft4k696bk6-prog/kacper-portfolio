import { expect, test } from "vitest";
import { readBudgetAmount, websiteBudget, websiteExample } from "./website-budget";

test("the published website examples add up in grosz", () => {
  expect(websiteBudget(websiteExample)).toEqual({ first: 555000, second: 165000, total: 720000 });
  expect(websiteBudget({ ...websiteExample, launch: "1 900" })?.first).toBe(355000);
  expect(websiteBudget({ ...websiteExample, renewal: "650" })?.second).toBe(185000);
});

test("blank and invalid fees do not silently become zero", () => {
  for (const amount of ["", " ", "2 2", "negative", "-1", "2e5", "1.234", "1,23,4", "1 000 000,01"]) {
    expect(readBudgetAmount(amount), amount).toBeNull();
    expect(websiteBudget({ ...websiteExample, renewal: amount })).toBeNull();
  }
  expect(readBudgetAmount("0")).toBe(0);
  expect(readBudgetAmount("1 000 000,00")).toBe(100_000_000);
});

test("accepts fractional PLN and follows annual charges until a renewal price is given", () => {
  const costs = { ...websiteExample, launch: "2\u00a0300,22", annual: "1.2", monthly: "0,01" };
  expect(websiteBudget(costs)).toEqual({ first: 230154, second: 132, total: 230286 });
  expect(websiteBudget({ ...costs, renewal: "0" })?.second).toBe(12);
  expect(websiteBudget({ ...costs, annual: "0", monthly: "0" })?.total).toBe(230022);
  expect(websiteBudget({ ...costs, launch: "" })).toBeNull();
});
