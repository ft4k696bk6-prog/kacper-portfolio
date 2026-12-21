import { countyId } from "../content/decision-resources";
import census from "../content/regon-2026-q3.json";
import geometry from "../content/prg-2026.json";

export const snapshots = ["2025-09-30", "2026-09-30"] as const;
export const groups = ["10+", "all", "0-9", "10-49", "50-249", "250+"] as const;
export type Segment = typeof groups[number];
type Row = [code: string, unit: string, name: string, city: boolean, series: number[]];
type Outline = [path: string, x: number, y: number];
export type LocalArea = { code: string; unit: string; name: string; city: boolean; series: number[]; province: string; shape: Outline };

export const national = census.whole;
export const provinces = census.provinces as Record<string, string>;
export const mapSize = geometry.size;
const shapes: Record<string, Outline> = {};
for (const [code, [path, x, y]] of Object.entries(geometry.regions)) {
  if (typeof path !== "string" || typeof x !== "number" || typeof y !== "number") {
    throw new Error("Missing geometry for TERYT " + code);
  }
  shapes[code] = [path, x, y];
}
export const counties: LocalArea[] = (census.areas as Row[]).map(([code, unit, name, city, series]) =>
  ({ code, unit, name, city, series, province: provinces[code.slice(0, 2)], shape: shapes[code] }));
export const byCode = new Map(counties.map(area => [area.code, area]));
export const mapOutline = `0 0 ${mapSize[0]} ${mapSize[1]}`;

export function segmentLabel(key: Segment, en: boolean) {
  return key === "all" ? (en ? "All sizes" : "Ogółem") : key.replace("-", "–");
}

// BDL P2613 gives five mutually exclusive size classes and an independent total
// for each date. Retain the published categories in the export, including 1,000+.
export function compare(series: number[], key: Segment) {
  function count(i: number) {
    switch (key) {
      case "all": return series[i];
      case "10+": return series[i] - series[i + 1];
      case "0-9": return series[i + 1];
      case "10-49": return series[i + 2];
      case "50-249": return series[i + 3];
      case "250+": return series[i + 4] + series[i + 5];
    }
  }
  const previous = count(0);
  const current = count(6);
  const change = current - previous;
  const rate = previous ? change / previous : null;
  return { previous, current, change, rate };
}

export function asText(en: boolean) {
  const language = en ? "en-GB" : "pl-PL";
  const plain = new Intl.NumberFormat(language, { useGrouping: "always" });
  const signed = new Intl.NumberFormat(language, { signDisplay: "exceptZero", useGrouping: "always" });
  const percent = new Intl.NumberFormat(language, { style: "percent", signDisplay: "exceptZero", minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return { n: plain.format, diff: signed.format, pct: (v: number | null) => v === null ? (en ? "No base" : "Brak bazy") : percent.format(v) };
}

export function areaName(area: LocalArea, en: boolean) {
  if (area.city) return area.name;
  return en ? area.name[0].toLocaleUpperCase("pl") + area.name.slice(1) + " County" : "Powiat " + area.name;
}

export const normaliseName = (s: string) => s.trim().toLocaleLowerCase("pl").replaceAll("ł", "l")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[-\s]+/g, " ");

const englishAliases: Record<string, string> = { "1465":"warsaw", "1261":"cracow" };
const searchIndex = counties.map(area => {
  const tokens = [area.name, area.province, area.code, englishAliases[area.code] ?? "", area.city ? "miasto city" : "powiat county"];
  return { area, tokens: normaliseName(tokens.join(" ")).split(" "), name: normaliseName(area.name) };
});

export function searchCounties(query: string) {
  const q = normaliseName(query.slice(0, 90));
  const terms = q.split(" ");
  const matching = searchIndex.filter(({ tokens }) => terms.every(t => tokens.some(token => token.startsWith(t))));
  const exact = matching.filter(({ tokens }) => terms.every(t => tokens.includes(t)));
  return (exact.length ? exact : matching)
    .sort((a, b) => Number(b.name === q) - Number(a.name === q) ||
      Number(b.name.startsWith(q)) - Number(a.name.startsWith(q)) ||
      b.area.series[6] - a.area.series[6] || a.area.code.localeCompare(b.area.code))
    .map(x => x.area);
}

export const bins = ["#9a695a","#db9872","#f2c99a","#64717d","#7ccbc8","#47afa7","#13837c","#393c40"] as const;
export function shade(rate: number | null) {
  if (rate === null) return 7;
  if (rate < -.03) return 0;
  if (rate < -.01) return 1;
  if (rate < 0) return 2;
  if (rate === 0) return 3;
  if (rate <= .01) return 4;
  if (rate <= .03) return 5;
  return 6;
}

export function reportSummary(key: Segment) {
  const rows = counties.map(area => ({ area, ...compare(area.series, key) }));
  const counts = { up: 0, same: 0, down: 0 };
  for (const x of rows) counts[x.change > 0 ? "up" : x.change < 0 ? "down" : "same"]++;
  return { rows, counts, country: compare(national, key) };
}

// Keep the canonical URL independent of a visitor’s selection.
export function readSelection(hash: string) {
  const match = hash.match(/^#(?:powiat|county)-(\d{4})(?:&|$)/);
  const code = match?.[1] ?? "";
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const group = groups.find(key => key === params.get("size")) ?? "10+";
  return { code: byCode.has(code) ? code : "", group };
}
export function shareSelection(code: string, group: Segment, en: boolean) {
  const segment = new URLSearchParams({ size: group }).toString();
  if (!byCode.has(code)) return "#" + segment;
  return "#" + countyId(code,en) + (group === "10+" ? "" : "&" + segment);
}
