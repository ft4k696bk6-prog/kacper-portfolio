import Link from "next/link";

const copy = {
  pl: {
    demoTag: "Demo produktu · 2 min",
    demoTitle: "B-CRM w praktyce",
    demoDescription: "Od ręcznego przepisywania leadów do automatycznego przypisania. Na końcu widać, jak CRM oznacza ponowne zgłoszenie zamiast tworzyć drugi rekord. Film po angielsku z angielskimi napisami. Dane przykładowe.",
    demoLabel: "Odtwórz prezentację B-CRM",
    jump: "Zobacz, jak działa B-CRM",
    title: "Jak zgłoszenie trafia do handlowca",
    note: "Przykładowy przebieg. Bez danych prawdziwego klienta.",
    steps: [
      { title: "Wpływa zgłoszenie", text: "Zapytanie o fotowoltaikę trafia do CRM jako nowy kontakt." },
      { title: "Sprawa ma właściciela", text: "Zgłoszenie jest przypisane do handlowca, który odpowiada za kontakt." },
      { title: "Następny krok jest zapisany", text: "Po rozmowie handlowiec aktualizuje status i dodaje zadanie, np. wysłanie wyceny." },
    ],
    contact: "Omów wdrożenie CRM",
    href: "/kontakt?usluga=CRM%20i%20aplikacja",
  },
  en: {
    demoTag: "Product demo · 2 min",
    demoTitle: "B-CRM technical walkthrough",
    demoDescription: "See how B-CRM replaces manual lead entry with automatic assignment, then flags a returning enquiry without creating a duplicate record. English audio and captions. Sample data.",
    demoLabel: "Play the B-CRM walkthrough",
    jump: "See how B-CRM works",
    title: "How an enquiry reaches a sales rep",
    note: "Example workflow. No real customer data.",
    steps: [
      { title: "An enquiry comes in", text: "A solar panel enquiry appears in the CRM as a new contact." },
      { title: "The enquiry gets an owner", text: "A sales rep is assigned to the enquiry and takes responsibility for contacting the customer." },
      { title: "The next step is recorded", text: "After the call, the rep updates the status and adds a task, such as sending a quote." },
    ],
    contact: "Discuss a CRM implementation",
    href: "/en/contact?service=CRM%20i%20aplikacja",
  },
} as const;

export function ReEnergyCrmWalkthrough({ locale }: { locale: keyof typeof copy }) {
  const content = copy[locale];

  return (
    <>
      <a href="#bcrm-workflow" className="mt-6 inline-block rounded-lg border border-white/30 px-5 py-3 text-white hover:border-white/60">
        {content.jump}
      </a>
      <section id="bcrm-demo" aria-labelledby="bcrm-demo-heading" className="mt-10 scroll-mt-32 rounded-2xl border border-white/15 p-5 md:p-8">
        <p className="text-sm text-white/75">{content.demoTag}</p>
        <h2 id="bcrm-demo-heading" className="mt-2 text-2xl md:text-3xl">{content.demoTitle}</h2>
        <p className="mt-3 max-w-prose text-sm leading-6 text-white/80">{content.demoDescription}</p>
        <video
          aria-label={content.demoLabel}
          className="mt-5 aspect-video w-full rounded-xl bg-black"
          width={1920}
          height={1080}
          controls
          playsInline
          preload="none"
          poster="/work/bcrm-walkthrough-poster.webp"
        >
          <source src="/work/bcrm-technical-walkthrough.mp4" type="video/mp4" />
        </video>
      </section>
      <section id="bcrm-workflow" aria-labelledby="bcrm-workflow-heading" className="mt-10 scroll-mt-32 rounded-2xl border border-white/15 p-5 md:p-8">
        <h2 id="bcrm-workflow-heading" className="text-2xl md:text-3xl">{content.title}</h2>
        <p className="mt-3 text-sm text-white/75">{content.note}</p>
        <ol className="mt-6 grid gap-3 md:grid-cols-3">
          {content.steps.map((step, index) => (
            <li key={step.title} className="rounded-xl border border-white/15 p-4">
              <h3 className="font-semibold">{index + 1}. {step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-white/80">{step.text}</p>
            </li>
          ))}
        </ol>
        <Link href={content.href} className="brand-action mt-6 inline-block rounded-lg px-5 py-3 text-black">
          {content.contact}
        </Link>
      </section>
    </>
  );
}
