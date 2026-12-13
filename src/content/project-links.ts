const projectLinks: Record<string, { pl: string; en: string }> = {
  "/case-studies/starcars": { pl: "Zobacz stronę StarCars", en: "See the StarCars website" },
  "/realizacje/isto-kebab-strona": { pl: "Zobacz menu Isto Kebab", en: "See the Isto Kebab menu" },
  "/case-studies/b-crm": { pl: "Zobacz B-CRM", en: "Explore B-CRM" },
  "/case-studies/motomizer": { pl: "Zobacz stronę Motomizer", en: "See the Motomizer website" },
  "/case-studies/re-energy-meta-ads": { pl: "Zobacz kampanie Re-Energy", en: "See Re-Energy campaigns" },
  "/realizacje/gentlemen-social-media": { pl: "Zobacz social media Gentlemen", en: "Explore Gentlemen’s social media" },
  "/case-studies/interactive-portfolio": { pl: "O grze", en: "About the game" },
  "/case-studies/portfolio": { pl: "Jak działa asystent", en: "Inside the AI assistant" },
  "/case-studies/unreal-gameplay-prototype": { pl: "Zobacz prototyp w Unreal Engine", en: "See the Unreal Engine prototype" },
  "/case-studies/kalkulator-leasingu": { pl: "Zobacz kalkulator leasingu", en: "See the leasing calculator" },
  "/realizacje/jalapeno-marketing": { pl: "Zobacz kampanię Jalapeno", en: "See the Jalapeno campaign" },
  "/realizacje/reenergy-crm": { pl: "Zobacz CRM Re-Energy", en: "Explore Re-Energy’s CRM" },
  "/realizacje/reenergy-strona": { pl: "Zobacz stronę Re-Energy", en: "See the Re-Energy website" },
  "/realizacje/starcars-filmy-social-media": { pl: "Zobacz filmy StarCars", en: "See StarCars videos" },
  "/realizacje/motomizer-marka": { pl: "Zobacz markę Motomizer", en: "Explore the Motomizer brand" },
  "/realizacje/b-code": { pl: "Zobacz B-Code", en: "Explore B-Code" },
};

export function projectLink(href: string, title: string, locale: "pl" | "en") {
  return projectLinks[href]?.[locale] ?? (locale === "pl" ? "Zobacz " : "Explore ") + title;
}
