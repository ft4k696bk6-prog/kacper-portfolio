// Fictitious, consumer-facing rates for the calculator tutorial, in PLN.
// The amount is not a project quote, furniture offer or a private price list.
export const finishes = {
  linen: { rate: 850, label: ["Jasny mat", "Light matt"] },
  oak: { rate: 1050, label: ["Dąb", "Oak"] },
  graphite: { rate: 1200, label: ["Grafit", "Graphite"] },
} as const;

export type Finish = keyof typeof finishes;
export type SampleOrder = { width: number; height: number; finish: Finish; installation: boolean };
export const sampleOrder: SampleOrder = { width: 200, height: 240, finish: "oak", installation: true };

export function wardrobeEstimate({ width, height, finish, installation }: SampleOrder) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 100 || height < 180 ||
    width > 300 || height > 260 || !Object.hasOwn(finishes, finish)) return null;
  const rate = finishes[finish].rate;
  const area = width * height / 10000;
  const material = Math.round(width * height * rate / 10000);
  const fitting = installation ? 450 : 0;
  return { area, rate, material, fitting, total: material + fitting };
}
