"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";

export function SiteFooter() {
  const {lang} = useLanguage();
  const pathname = usePathname();
  const buildEffect = pathname === "/" || pathname === "/en" ? "fade" : undefined;
  const english = pathname === "/en" || pathname.startsWith("/en/") || (!pathname.startsWith("/poradniki") && !pathname.startsWith("/blog") && lang === "en");
  return <footer className="site-footer relative z-10 border-t border-white/10 bg-[var(--brand-black)] px-5 py-14 md:px-8">
    <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
      <div data-build={buildEffect}>
        <Link href={english?"/en":"/"} className="text-xl text-white">Kacper Bernecki</Link>
        <p className="mt-4 max-w-sm leading-7 text-white/70">{english
          ? "Business development, product sourcing, websites, CRM, advertising and sales. Direct collaboration with businesses across Poland."
          : "Rozwój biznesu, sourcing produktów, strony, CRM, reklamy i sprzedaż. Bezpośrednia współpraca w całej Polsce."}</p>
        <a href="mailto:kacper@bernecki.dev" className="mt-5 inline-block text-white underline underline-offset-4">kacper@bernecki.dev</a>
      </div>
      <nav aria-label={english?"Services":"Oferta"} className="space-y-4 text-white">
        <p data-build={buildEffect} className="text-xs uppercase tracking-widest text-white/70">{english?"Services":"Oferta"}</p>
        <Link data-build={buildEffect} className="block" href={english?"/en/business":"/partner-w-rozwoju-biznesu"}>{english?"Growth and business operations partner":"Partner w rozwoju biznesu"}</Link>
        <Link className="block" href={english?"/en/business":"/rozwoj-biznesu"}>{english?"Business development and sourcing":"Rozwój biznesu i sourcing"}</Link>
        <Link className="block" href={english?"/en/services/websites":"/tworzenie-stron-internetowych"}>{english?"Website development":"Tworzenie stron internetowych"}</Link>
        <Link className="block" href={english?"/en/services/crm":"/crm-i-aplikacje-webowe"}>{english?"CRM and web applications":"CRM i aplikacje webowe"}</Link>
        <Link data-build={buildEffect} className="block" href={english?"/en/advertising":"/reklamy-online"}>{english?"Google, Meta, TikTok and YouTube Ads":"Reklamy Google, Meta, TikTok i YouTube"}</Link>
        <Link className="block" href={english?"/en/customer-acquisition":"/pozyskiwanie-klientow"}>{english?"Customer acquisition":"Jak pomagam zdobywać klientów"}</Link>

        {!english && <Link className="block" href="/crm-dla-firm-handlowych">CRM dla firm handlowych</Link>}
        {!english && <Link className="block" href="/oferta/chatbot-ai-dla-firm">Chatbot AI dla firm</Link>}
        {!english && <Link className="block" href="/oferta/landing-page">Landing page na zamówienie</Link>}
        {!english && <Link className="block" href="/automatyzacja-leadow-i-sprzedazy">Automatyzacja leadów i sprzedaży</Link>}
        <Link className="block" href={english?"/en/services/marketing":"/marketing-i-reklamy"}>{english?"Marketing, advertising and social media":"Marketing, reklamy i social media"}</Link>
        {!english && <Link className="block" href="/uslugi">Usługi dla firm w całej Polsce</Link>}
        <Link data-build={buildEffect} className="block" href={english?"/en/services/ai-implementation":"/wdrozenia-ai-dla-firm"}>{english?"AI and process automation":"AI i automatyzacje dla firm"}</Link>
        <Link className="block" href={english?"/en/services/unified-inbox":"/integracja-wiadomosci-dla-firm"}>{english?"Unified business inbox":"Integracja wiadomości firmowych"}</Link>
        <Link className="block" href={english?"/en/services/business-process-automation":"/automatyzacja-procesow-biznesowych"}>{english?"Business process automation":"Automatyzacja procesów biznesowych"}</Link>
        <Link className="block" href={english?"/en/services/social-media-automation":"/automatyzacja-social-media"}>{english?"Social media automation and publishing":"Automatyzacja social media i publikacji"}</Link>
        <Link className="block" href={english ? "/en/services/booking-automation" : "/automatyzacja-rezerwacji-i-wizyt"}>{english ? "Booking automation" : "Automatyzacja rezerwacji i wizyt"}</Link>
        <Link className="block" href={english ? "/en/kacper-automates" : "/kacper-automatyzuje"}>{english ? "Kacper Automates" : "Kacper automatyzuje"}</Link>
        <Link className="block" href={english?"/en/case-studies/b-ai":"/case-studies/b-ai"}>{english?"B-AI case study":"B-AI – case study i demo"}</Link>
      </nav>
      <nav aria-label={english?"Before we talk":"Poznaj współpracę"} className="space-y-4 text-white">
        <p data-build={buildEffect} className="text-xs uppercase tracking-widest text-white/70">{english?"Before we talk":"Przed rozmową"}</p>
        <Link data-build={buildEffect} className="block" href={english?"/en/case-studies":"/case-studies"}>{english?"Case studies and live projects":"Realizacje i działające projekty"}</Link>
        {!english && <Link className="block" href="/realizacje">Pozostałe realizacje</Link>}
        <div data-build={buildEffect} className="mt-7 space-y-3 border-t border-white/15 pt-5"><p className="text-xs font-semibold uppercase tracking-widest text-white/60">{english?"Pricing":"Cennik"}</p><Link className="block" href={english?"/en/packages":"/pakiety"}>{english?"Business packages":"Pakiety dla firm"}</Link><Link className="block" href={english?"/en/pricing":"/cennik"}>{english?"Individual service prices":"Ceny pojedynczych usług"}</Link></div>
        <Link className="block" href={english?"/en#collaborations":"/#collaborations"}>{english?"Client collaborations":"Współprace z firmami"}</Link>
        <Link className="block" href={english?"/en/guides":"/poradniki"}>{english?"Practical troubleshooting guides":"Poradniki dla przedsiębiorców"}</Link>
        <Link className="block" href={english?"/en/blog":"/blog"}>{english?"Articles and insights":"Blog i artykuły"}</Link>
        <Link data-build={buildEffect} className="block" href={english?"/en/tools":"/narzedzia"}>{english?"Free online tools":"Darmowe narzędzia online"}</Link>
        <Link className="block" href={english?"/en#faq":"/#faq"}>{english?"Questions about collaboration":"Pytania o współpracę"}</Link>
        <Link className="block" href={english?"/en/privacy":"/polityka-prywatnosci"}>{english?"Privacy policy":"Polityka prywatności"}</Link>
        <Link data-build={buildEffect} className="block" href={english?"/en/contact":"/kontakt"}>{english?"Contact and booking":"Kontakt i wycena"}</Link>
      </nav>
    </div>
    <div className="mx-auto mt-12 max-w-7xl border-t border-white/10 pt-6">
      <div data-build={buildEffect} className="flex flex-row flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <p className="text-[10px] uppercase tracking-[0.16em] text-white/60 sm:text-xs">
          {english ? "Industry profiles" : "Profile branżowe"}
        </p>
        <a
          href="https://techbehemoths.com/company/kacper-bernecki"
          target="_blank"
          rel="noopener noreferrer"
          data-techbehemoths-verification
          aria-label={english ? "Company profile on TechBehemoths" : "Profil firmy w TechBehemoths"}
          className="inline-flex max-w-full items-center opacity-85 transition-opacity hover:opacity-100"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/techbehemoths-logo-transparent.png"
            alt="TechBehemoths"
            width={300}
            height={99}
            className="block h-auto w-[116px] max-w-full object-contain sm:w-[128px]"
            loading="lazy"
          />
        </a>
      </div>
    </div>
  </footer>;
}
