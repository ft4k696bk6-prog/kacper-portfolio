import { describe, expect, it } from "vitest";
import { en } from "./en";
import { pl } from "./pl";

describe("portfolio content", () => {
  it("does not use entry-level positioning", () => {
    const content = JSON.stringify({ en, pl }).toLowerCase();

    expect(content).not.toMatch(new RegExp(["ju", "nior"].join(""), "i"));
  });

  it("keeps the requested project order", () => {
    expect(en.projects.items.map((item) => item.title)).toEqual([
      "B-CRM DEMO",
      "Motomizer",
      "StarCars Import",
      "BeatMarket",
      "The Final Core",
      "Berni Rush",
      "bernecki.dev AI assistant",
      "Unreal Engine Gameplay Prototype",
      "Leasing Calculator",
    ]);
    expect(pl.projects.items.map((item) => item.title)).toEqual([
      "B-CRM DEMO",
      "Motomizer",
      "StarCars Import",
      "BeatMarket",
      "The Final Core",
      "Berni Rush",
      "Asystent AI bernecki.dev",
      "Unreal Engine Gameplay Prototype",
      "Kalkulator leasingu",
    ]);
  });

  it("publishes current project sites, case studies and the updated demo URL", () => {
    const expected = {
      motomizer: "https://motomizer.pl",
      starcars: "https://star-cars.us",
      beatmarket: "https://beatmarket.bernecki.dev",
    };
    for (const locale of [en, pl]) {
      expect(locale.projects.items.some((p) => p.title === "BerniNutri")).toBe(false);
      expect(locale.caseStudies.items.some((p) => p.slug === "berninutri")).toBe(false);
      expect(locale.projects.items.find((p) => p.title === "B-CRM DEMO")?.demoUrl).toBe("https://demo-crm.bernecki.dev/login");
      expect(locale.caseStudies.items.find((p) => p.slug === "b-crm")?.liveUrl).toBe("https://demo-crm.bernecki.dev/login");
      for (const [slug, url] of Object.entries(expected)) {
        const project = locale.projects.items.find((p) => p.caseStudyUrl === `/case-studies/${slug}`);
        expect(project?.demoUrl).toBe(url);
        expect(locale.caseStudies.items.find((p) => p.slug === slug)?.liveUrl).toBe(url);
      }
    }
  });

  it("keeps the technology section free of meta instructions", () => {
    const content = JSON.stringify({ en: en.skills, pl: pl.skills }).toLowerCase();

    expect(content).not.toMatch(new RegExp(["pro", "cent"].join(""), "i"));
    expect(content).not.toMatch(new RegExp(["skill", " bars"].join(""), "i"));
  });

  it("does not expose old calendar and profile helper copy", () => {
    const content = JSON.stringify({ en, pl });

    expect(content).not.toContain("Choose a day, then a time");
    expect(content).not.toContain("No free times");
    expect(content).not.toContain("HOW I APPROACH WEB APPS");
    expect(content).not.toContain("Jak podchodzę do aplikacji");
    expect(content).not.toContain(["Let's", "meet"].join(" "));
    expect(content).not.toContain(["Poznajmy", "się"].join(" "));
    expect(content).not.toContain("Contact details could not be revealed");
  });

  it("adds case study links for every project in both languages", () => {
    for (const locale of [en, pl]) {
      const caseStudySlugs = new Set(locale.caseStudies.items.map((item) => item.slug));

      for (const project of locale.projects.items) {
        expect(project.caseStudyUrl).toMatch(/^\/case-studies\//);
        expect(caseStudySlugs.has(project.caseStudyUrl.replace("/case-studies/", ""))).toBe(true);
      }
    }
  });

  it("includes the Unreal prototype case study in both languages", () => {
    const enUnreal = en.caseStudies.items.find(
      (item) => item.slug === "unreal-gameplay-prototype",
    );
    const plUnreal = pl.caseStudies.items.find(
      (item) => item.slug === "unreal-gameplay-prototype",
    );

    expect(enUnreal?.status).toBe("Local prototype / Experimental");
    expect(plUnreal?.status).toBe("Local prototype / Experimental");
    expect(enUnreal?.images?.length).toBeGreaterThanOrEqual(2);
    expect(plUnreal?.images?.length).toBeGreaterThanOrEqual(2);
    expect(enUnreal?.liveUrl).toBeUndefined();
    expect(enUnreal?.repoUrl).toBeUndefined();
  });

  it("keeps the existing case URLs and launches Chapter 07 in both languages", () => {
    for (const locale of [en, pl]) {
      const world = locale.caseStudies.items.find((item) => item.slug === "interactive-portfolio");
      const card = locale.projects.items.find((item) => item.caseStudyUrl === "/case-studies/interactive-portfolio");
      expect(world?.title).toBe("The Final Core");
      expect(world?.subtitle).toBe("Systems United");
      expect(world?.status).toBe("Bernecki World · Chapter 07");
      expect(card?.status).toBe(world?.status);
      expect(world?.liveUrl).toBe("/final/");
      expect(world?.repoUrl).toBeUndefined();
      expect(card?.demoUrl).toBe(world?.liveUrl);
      expect(world?.images?.map((image) => image.src)).toEqual([
        "/images/projects/final-core.jpg",
        "/images/projects/final-core-mission.jpg",
        "/images/projects/final-core-vision.jpg",
      ]);
      expect(card?.image?.src).toBe(world?.images?.[0].src);
      const assistant = locale.caseStudies.items.find((item) => item.slug === "portfolio");
      expect(assistant?.title).toContain("AI");
      expect(assistant?.images?.[0].src).toBe("/images/projects/bernecki-assistant.jpg");
    }
  });

  it("keeps English copy available alongside the Polish offer", () => {
    expect(en.meta.homeTitle).toContain("Websites, CRM & AI Automation");
    expect(en.nav.interactive).toBe("Experience");
  });

  it("keeps choose page copy available in both languages", () => {
    for (const locale of [en, pl]) {
      expect(locale.choose.staticLabel).toBe("Business");
      expect(locale.choose.interactiveLabel).toBe("The Final Core");
    }
  });

  it("keeps the leasing calculator title localized", () => {
    expect(en.projects.items.map((item) => item.title)).toContain("Leasing Calculator");
    expect(en.projects.items.map((item) => item.title)).not.toContain("Kalkulator leasingu");
    expect(en.caseStudies.items.find((item) => item.slug === "kalkulator-leasingu")?.title).toContain(
      "Leasing Calculator",
    );
    expect(pl.projects.items.map((item) => item.title)).toContain("Kalkulator leasingu");
  });

  it("uses cookie settings copy instead of analytics-only consent copy", () => {
    expect(en.consent.title).toBe("Cookie settings");
    expect(en.consent.accept).toBe("Accept cookies");
    expect(pl.consent.title).toBe("Ustawienia cookies");
    expect(pl.consent.accept).toBe("Akceptuję cookies");
  });

  it("keeps the simplified AI assistant title and localized chat, dictation and booking", () => {
    expect(en.aiMascot.chatTitle).toBe("AI Assistant");
    expect(en.aiMascot.chatSubtitle).toBe("Projects and collaboration");
    expect(pl.aiMascot.chatTitle).toBe("Asystent AI");
    expect(pl.aiMascot.chatSubtitle).toBe("Projekty i współpraca");
    expect(en.aiMascot.dictationReadyLabel).toBe("Ready to chat");
    expect(pl.aiMascot.dictationReadyLabel).toBe("Gotowy do rozmowy");
    expect(pl.aiMascot.initialMessage).not.toContain("chodzę tu po ekranie");
    expect(en.aiMascot.initialMessage).not.toContain("wander around");
    expect(en.aiMascot.quickActions).toMatchObject({
      book: "Find a slot",
      code: "Help with code",
    });
    expect(pl.aiMascot.quickActions).toMatchObject({
      book: "Znajdź termin",
      code: "Pomoc z kodem",
    });
    expect(en.aiMascot.booking.submit).toBe("Book this time");
    expect(pl.aiMascot.booking.submit).toBe("Zarezerwuj termin");
    expect(en.aiMascot.codePrompt.toLowerCase()).toContain("without secrets");
    expect(pl.aiMascot.codePrompt.toLowerCase()).toContain("bez sekretów");
  });

  it("keeps case study section labels localized", () => {
    const enCaseStudies = JSON.stringify(en.caseStudies);
    const plCaseStudies = JSON.stringify(pl.caseStudies);

    expect(enCaseStudies).not.toContain("Cel projektu");
    expect(enCaseStudies).not.toContain("Użytkownicy i role");
    expect(enCaseStudies).not.toContain("Najważniejsze funkcje");
    expect(plCaseStudies).not.toContain("Goal");
    expect(plCaseStudies).not.toContain("Users and roles");
    expect(plCaseStudies).not.toContain("Key features");
  });

  it("updates B-CRM case study with current roles and tutorial context", () => {
    const enBcrm = en.caseStudies.items.find((item) => item.slug === "b-crm");
    const plBcrm = pl.caseStudies.items.find((item) => item.slug === "b-crm");

    expect(enBcrm?.roles.map((role) => role.name)).toEqual(
      expect.arrayContaining([
        "Owner",
        "Admin",
        "Manager",
        "Sales representative",
        "Finance",
        "Viewer",
        "Accounting",
        "Logistics",
        "Installer",
      ]),
    );
    expect(JSON.stringify(enBcrm)).toContain("Safe demo tutorial");
    expect(JSON.stringify(enBcrm)).toContain("KSeF");
    expect(JSON.stringify(plBcrm)).toContain("samouczek");
    expect(JSON.stringify(plBcrm)).toContain("KSeF");
  });

  it("removes the old message form copy from contact content", () => {
    const content = JSON.stringify({ en: en.contact, pl: pl.contact });

    expect(content).not.toContain(["Send", "message"].join(" "));
    expect(content).not.toContain(["Wyślij", "wiadomość"].join(" "));
    expect(content).not.toContain(["Use", "the", "form"].join(" "));
    expect(content).not.toContain(["Użyj", "formularza"].join(" "));
    expect(content).not.toContain("Resend");
    expect(content).not.toContain("Direct contact");
    expect(content).not.toContain("Bezpośredni kontakt");
    expect(content).not.toContain("Email and phone are available");
    expect(content).not.toContain("Email i telefon są dostępne");
  });
});
