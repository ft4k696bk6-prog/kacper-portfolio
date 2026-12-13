export const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://bernecki.dev/#person",
      name: "Kacper Bernecki",
      url: "https://bernecki.dev/",
      knowsAbout: ["tworzenie stron internetowych", "CRM", "aplikacje webowe", "marketing internetowy", "automatyzacja AI"],
      sameAs: [
        "https://www.linkedin.com/in/kacper-bernecki",
        "https://github.com/ft4k696bk6-prog"
      ]
    },
    {
      "@type": "Organization",
      "@id": "https://bernecki.dev/#organization",
      name: "bernecki.dev",
      url: "https://bernecki.dev/",
      description: "Strony internetowe, aplikacje CRM, marketing i automatyzacje dla firm.",
      founder: { "@id": "https://bernecki.dev/#person" },
      logo: "https://bernecki.dev/favicon.svg"
    },
    {
      "@type": "WebSite",
      "@id": "https://bernecki.dev/#website",
      url: "https://bernecki.dev/",
      name: "Kacper Bernecki — Strony WWW, CRM i automatyzacje AI",
      inLanguage: ["pl-PL", "en-US"],
      publisher: { "@id": "https://bernecki.dev/#organization" }
    },
    {
      "@type": "WebPage",
      "@id": "https://bernecki.dev/#webpage",
      url: "https://bernecki.dev/",
      name: "Strony internetowe, CRM i marketing dla firm",
      inLanguage: "pl-PL",
      isPartOf: { "@id": "https://bernecki.dev/#website" },
      about: { "@id": "https://bernecki.dev/#person" }
    },
    ...[
      ["Tworzenie stron internetowych", "/tworzenie-stron-internetowych"],
      ["CRM i aplikacje webowe", "/crm-i-aplikacje-webowe"],
      ["Marketing i reklamy", "/marketing-i-reklamy"],
      ["Wdrożenia AI dla firm", "/wdrozenia-ai-dla-firm"]
    ].map(([name, path]) => ({
      "@type": "Service",
      name,
      url: "https://bernecki.dev" + path,
      provider: { "@id": "https://bernecki.dev/#person" },
      areaServed: { "@type": "Country", name: "Polska" }
    }))
  ]
};

export const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://bernecki.dev/#website",
      url: "https://bernecki.dev/",
      name: "Kacper Bernecki — rozwój biznesu, AI i technologia",
      description:
        "Rozwój biznesu, sourcing produktów, integracje AI, strony internetowe, aplikacje CRM i marketing realizowane bezpośrednio z Kacprem Berneckim.",
      inLanguage: ["pl-PL", "en-US"],
      publisher: { "@id": "https://bernecki.dev/#person" },
    },
    {
      "@type": "Person",
      "@id": "https://bernecki.dev/#person",
      name: "Kacper Bernecki",
      url: "https://bernecki.dev/",
      jobTitle: "Business and Web App Developer",
      description:
        "Polish entrepreneur supporting practical business development, AI integrations, sourcing, websites, CRM systems and marketing.",
      address: { "@type": "PostalAddress", addressCountry: "PL" },
      sameAs: [
        "https://github.com/ft4k696bk6-prog",
        "https://www.linkedin.com/in/kacper-bernecki/",
      ],
      image: "https://bernecki.dev/images/profile-3-cutout.png",
      knowsAbout: [
        "Business development",
        "Product sourcing",
        "Website development",
        "CRM systems",
        "Business web applications",
        "AI API integrations",
        "Business process automation",
        "React",
        "TypeScript",
        "Next.js",
        "Supabase",
        "PostgreSQL",
        "Digital marketing websites",
      ],
      knowsLanguage: ["pl-PL", "en-US"],
    },
    {
      "@type": "Service",
      "@id": "https://bernecki.dev/#service",
      name: "Kacper Bernecki — rozwój biznesu, strony i systemy",
      url: "https://bernecki.dev/",
      provider: { "@id": "https://bernecki.dev/#person" },
      areaServed: "PL",
      serviceType: [
        "Business development",
        "Product sourcing",
        "Website development",
        "CRM development",
        "Business web application development",
        "Google Ads campaign management",
        "Meta Facebook Instagram advertising",
        "Lead generation and sales automation",
        "Landing page development",
        "AI integration and process automation",
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Usługi Kacpra Berneckiego",
        itemListElement: [
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Zewnętrzny dyrektor marketingu, sprzedaży i operacji", url: "https://bernecki.dev/zewnetrzny-dyrektor" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Rozwój biznesu i koordynacja wdrożeń", url: "https://bernecki.dev/rozwoj-biznesu" } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Wdrożenia AI i automatyzacja procesów", url: "https://bernecki.dev/wdrozenia-ai-dla-firm" } },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Tworzenie stron internetowych",
              url: "https://bernecki.dev/tworzenie-stron-internetowych",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "CRM i aplikacje webowe",
              url: "https://bernecki.dev/crm-i-aplikacje-webowe",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Marketing i reklamy",
              url: "https://bernecki.dev/marketing-i-reklamy",
            },
          },
        ],
      },
    },
  ],
};
