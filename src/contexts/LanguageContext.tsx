"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { en, pl } from "@/i18n";
import type { Translations } from "@/i18n";
import { COOKIE_CONSENT_KEY, LANGUAGE_STORAGE_KEY } from "@/lib/preferences";

type Lang = "en" | "pl";

interface LanguageContextValue {
  lang: Lang;
  t: Translations;
  setLang: (lang: Lang) => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "pl",
  t: pl,
  setLang: () => {},
});

export function LanguageProvider({ children, initialLang = "pl" }: { children: React.ReactNode; initialLang?: Lang }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    if(initialLang==="en")return; // Explicit /en/ pages must not flash Polish from stored preferences.
    try {
      if (localStorage.getItem(COOKIE_CONSENT_KEY) !== "accepted") return;
      const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (stored === "pl" || stored === "en") setLangState(stored);
    } catch {
      // The URL's language remains usable when storage is denied.
    }
  }, [initialLang]);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      if (localStorage.getItem(COOKIE_CONSENT_KEY) === "accepted") {
        localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
      }
    } catch {
      // The selection still applies to the current page.
    }
  };

  return (
    <LanguageContext.Provider value={{ lang, t: lang === "pl" ? pl : en, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
