const roots = { pl: "/rozwoj-biznesu", en: "/en/business" } as const;

export const growthSlugs = {
  brand: { pl: "strategia-marki", en: "brand-strategy" },
  launch: { pl: "wprowadzenie-produktu-na-rynek", en: "product-launch" },
  advisory: { pl: "doradztwo-produktowe-i-biznesowe", en: "product-and-business-advisory" },
} as const;

export const growthLanguageRoutes = Object.fromEntries(Object.values(growthSlugs).map(({pl,en}) => [
  `${roots.pl}/${pl}`, `${roots.en}/${en}`,
]));
export const growthHubPath = (lang: keyof typeof roots) => roots[lang];
