import { getServiceCity, serviceCities } from "../lib/service-cities";
import type { ScenarioKey } from "../lib/operations-models";
import { operationsExamples } from "./operations-examples";
import { pair } from "./service-routes";

export function scenarioForSlug(slug: string): ScenarioKey | undefined {
  return getServiceCity(slug) && Object.hasOwn(operationsExamples, slug) ? slug as ScenarioKey : undefined;
}

export const scenarioCities = serviceCities.map(({ slug, name }) => {
  const key = scenarioForSlug(slug);
  if (!key) throw new Error("Missing operations model for " + slug);
  return { key, name };
});

export const scenarioUrl = (key: ScenarioKey, en: boolean) => (en ? "/en/services/poland/" : "/uslugi/") + key;
export const scenarioAlternates = (key: ScenarioKey) => pair(scenarioUrl(key, false), scenarioUrl(key, true));
