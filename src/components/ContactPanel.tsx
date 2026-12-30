"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, Mail, MessageSquareText, ChevronRight } from "lucide-react";
import { findAutomationKind, portfolioOrigin } from "@/content/automation-routes";
import { isRescueTopic } from "@/content/ai-rescue";
import { isOutcomeTopic } from "@/content/bai-outcomes";
import { commercialServiceDetails } from "@/content/commercial-services";
import { en as english } from "@/i18n/en";
import { pl as polish } from "@/i18n/pl";
import { cvDownload } from "@/lib/cv-download";
import { BookingCalendar } from "./BookingCalendar";
import { ContactReveal } from "./ContactReveal";
import { useProductionHost } from "./PreviewServices";
import { serviceKeys, serviceRoutes, softwareLabels } from "@/content/service-routes";
import { socialPl, specialistRoutes, specialties } from "@/content/specialist-routes";
import { LeadContactForm } from "./LeadContactForm";
import { BookingCTA, SocialLinks } from "@world/perspective/SocialLinks";
import "./ContactPanel.css";

type Props = { recruiting?:boolean; en: boolean; url: string; booking: boolean; close: () => void };

// The live PL and EN forms use the same Polish service IDs.
const services = [
  ["Strona internetowa lub sklep", "Potrzebuję strony lub sklepu", "I need a website or shop"],
  ["CRM i aplikacja", "Chcę uporządkować klientów i leady", "I need a better CRM"],
  ["AI i automatyzacja", "Chcę zautomatyzować pracę", "I want to automate work"],
  ["Pozyskiwanie klientów", "Chcę pozyskiwać więcej klientów", "I want more customers"],
  ["Rozwój biznesu", "Chcę rozwinąć firmę", "I want to grow my business"],
  ["Inne / jeszcze nie wiem", "Mam inny pomysł lub problem", "I have another idea or problem"],
] as const;
const bundles = new Map([
  ["Strona na start", "Business website"],
  ["Pierwsza kampania reklamowa", "Your first ad campaign"],
  ["Strona + reklamy", "Landing page and ads"],
  ["CRM dla zespołu", "CRM for a sales team"],
  ["Automatyzacja zapytań", "Lead-handling automation"],
]);
const topics = new Map([
  ["B-AI", "B-AI"],
  ["Reklamy Google Ads", "Google Ads"],
  ["Reklamy Facebook i Instagram", "Facebook and Instagram ads"],
  ["Marketing i reklamy", "Marketing and advertising"],
  ["Pakiety usług", "Service packages"],
  ...bundles,
  ...[ "Landing page sprzedażowy", "Strona firmowa", "CRM na zamówienie – pierwszy moduł", "CRM wielomodułowy / aplikacja", "Automatyzacja procesu", "Audyt kampanii i analityki", "Start kampanii reklamowej", "Stała obsługa reklam", "Sales landing page", "Business website", "Custom CRM – first working module", "Multi-module CRM / web app", "Business process automation", "Advertising and analytics audit", "Advertising campaign setup", "Ongoing ad management", "Your first ad campaign", "Landing page + ads", "CRM for a sales team", "Lead-handling automation" ].map(value => [value,value] as [string,string]),
]);
const packages = new Map([
  ["audyt", ["Audyt i plan działania (od 3 900 zł netto jednorazowo)", "Business audit and action plan"]],
  ["partner", ["Partner ds. wzrostu (od 7 900 zł netto miesięcznie)", "Growth partner"]],
  ["dyrektor", ["Dyrektor na wynajęcie (od 12 900 zł netto miesięcznie)", "Strategic and operational partner"]],
]);

function contactOptions(en: boolean, url: string) {
  // Never forward arbitrary query strings, hashes or any user-entered details.
  const input = new URL(url, portfolioOrigin).searchParams;
  const raw = input.get(en ? "service" : "usluga")?.trim() || "";
  const standard = services.some(([value]) => value === raw);
  const commercial = isRescueTopic(raw, en) || isOutcomeTopic(raw, en) || raw === softwareLabels[en ? 1 : 0] || (en
    ? specialties.some(key => specialistRoutes[key][2] === raw) || serviceKeys.some(key => serviceRoutes[key][1] === raw)
    : raw === socialPl || Object.values(commercialServiceDetails).some(item => item.title === raw));
  const packageId = input.get("pakiet") ?? "";
  const plan = packages.get(packageId)?.[en ? 1 : 0];
  const workflow = findAutomationKind(input.get("proces"));
  const requested = standard || topics.has(raw) || commercial
    ? raw : plan ? "Rozwój biznesu" : workflow ? "AI i automatyzacja" : "";
  const path = en ? "/en/contact" : "/kontakt";
  function link(service: string, calendar: boolean) {
    const params = new URLSearchParams();
    if (service) {
      // The English form displays unrecognised service labels verbatim.
      const id = en && service === "Inne / jeszcze nie wiem" ? "Other" : service;
      params.set(en ? "service" : "usluga", id);
    }
    if (service === requested) {
      if (plan) params.set("pakiet", packageId);
      if (workflow) params.set("proces", workflow);
    }
    const hash = calendar ? (en ? "#booking" : "#kalendarz") : "#zapytanie";
    return path + (params.size ? "?" + params.toString() : "") + hash;
  }
  const context = plan || (bundles.has(requested) || commercial ? requested : "");
  const initialMessage = !context ? "" : en
    ? "I would like to discuss " + (topics.get(context) || context) + "."
    : "Interesuje mnie " + (bundles.has(requested) ? "pakiet " : "") + context + ".";
  return { requested, plan, workflow, initialMessage, link };
}

const external = { target: "_blank", rel: "noopener noreferrer" };

function PreviewBooking({ en, href }: { en: boolean; href: string }) {
  const [embed, showEmbed] = useState(false);
  return <>
    <button className="cp-secondary book-call" type="button" aria-expanded={embed} onClick={() => showEmbed(!embed)}>
      <CalendarDays size={20} aria-hidden />
      {embed ? (en ? "Hide calendar" : "Ukryj kalendarz")
        : (en ? "Choose a time on Cal.com" : "Wybierz termin w Cal.com")}
    </button>
    {embed && <iframe
      className="cp-calendar"
      referrerPolicy="no-referrer"
      title={en ? "Book 30 minutes with Kacper Bernecki on Cal.com" : "Umów 30 minut z Kacprem Berneckim na Cal.com"}
      src="https://cal.com/kacper-bernecki/schedule-meeting?theme=dark"
    />}
    <a className="cp-email" href={href} {...external}>
      {en ? "Book on bernecki.dev" : "Rezerwacja na bernecki.dev"}
    </a>
  </>;
}

export default function ContactPanel({ en, url, booking, recruiting }: Props) {
  const copy = (en ? english : polish).contact;
  const { requested, plan, workflow, initialMessage, link } = contactOptions(en, url);
  const [formOpen, setFormOpen] = useState(false);
  const selected = requested;
  const form = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setFormOpen(!booking && !recruiting && (new URL(url, portfolioOrigin).hash === '#zapytanie' || location.hash === '#zapytanie'));
  }, [url, booking, recruiting]);
  useEffect(() => {
    const dialog = form.current?.querySelector("dialog.sc-quote-dialog");
    const back = () => setFormOpen(false);
    dialog?.addEventListener("close", back);
    return () => dialog?.removeEventListener("close", back);
  }, [formOpen, booking]);
  const production = useProductionHost();
  const calendar = link(selected, true);
  const quote = link(selected, false);

  if(recruiting && !booking) return <section className="bernecki-contact" lang={en?'en':'pl'}>
    <h2 id="contact-panel-title">{en?'Recruiting contact':'Kontakt rekrutacyjny'}</h2>
    <p className="cp-copy">{en?'Tell me about the role, tech stack and working arrangements.':'Napisz, kogo szukasz, w jakich technologiach pracuje zespół i w jakim trybie.'}</p>
    <a className="cp-primary" href={'mailto:kacper@bernecki.dev?subject='+encodeURIComponent(en?'Engineering opportunity':'Oferta pracy – Engineering')}><Mail size={18}/>kacper@bernecki.dev</a>
    <BookingCTA en={en} href={calendar}/>
    <a className="cp-secondary" {...cvDownload(en)}>{en?'Download CV (PDF)':'Pobierz CV (PDF)'}</a>
    <a className="cp-email" href={portfolioOrigin+quote} {...external}>{en?'Request a callback on bernecki.dev':'Poproś o telefon na bernecki.dev'}</a>
    <SocialLinks en={en}/>
  </section>;
  if (!booking) return (
    <section className="bernecki-contact cp-business" lang={en ? 'en' : 'pl'}>
      <h2 id="contact-panel-title">{en ? 'Business contact' : 'Porozmawiajmy o projekcie'}</h2>
      <p className="cp-copy">{en ? 'Tell me what you need. Email me, book a 30-minute call or request a callback.' : 'Opowiedz mi, czego potrzebujesz. Napisz, umów 30-minutową rozmowę albo zostaw numer telefonu.'}</p>
      {plan && <p className="cp-context">{plan}</p>}
      <a className="cp-primary" href={'mailto:kacper@bernecki.dev?subject='+encodeURIComponent(en?'Business enquiry':'Zapytanie biznesowe')}><Mail size={18} aria-hidden />kacper@bernecki.dev</a>
      <BookingCTA en={en} href={calendar}/>
      {production ? <button className="cp-secondary cp-form-action" type="button" aria-haspopup="dialog" aria-expanded={formOpen} onClick={() => setFormOpen(true)}>
        <MessageSquareText size={18} aria-hidden/><span>{en ? 'Contact form' : 'Formularz kontaktowy'}</span><ChevronRight size={17} aria-hidden/>
      </button> : <a className="cp-secondary cp-form-action" href={portfolioOrigin+quote} {...external}><MessageSquareText size={18} aria-hidden/><span>{en ? 'Contact form' : 'Formularz kontaktowy'}</span><ChevronRight size={17} aria-hidden/></a>}
      {production && formOpen && <div ref={form}><LeadContactForm autoOpen standalone english={en} initialService={bundles.has(requested) ? 'Pakiety usług' : requested} initialMessage={initialMessage} workflow={workflow}/></div>}
      <p className="cp-helper">{en ? 'Prefer a callback? Use the optional form — no technical brief required.' : 'Wolisz, żebym oddzwonił? Formularz jest opcjonalny, nie potrzebujesz gotowego briefu.'}</p>
      <SocialLinks en={en}/>
    </section>
  );
  return (
    <section className="bernecki-contact" lang={en ? 'en' : 'pl'}>
      <h2 id="contact-panel-title">{en ? 'Book a call' : 'Umów rozmowę'}</h2>
      {plan && <p className="cp-copy">{plan}</p>}
      {production ? <BookingCalendar copy={copy.booking} locale={en ? 'en-US' : 'pl-PL'} topic={plan} emptyMessage={en ? 'No times available. Please use the enquiry form or email.' : 'Brak wolnych terminów. Skorzystaj z formularza lub napisz e-mail.'}/> : <PreviewBooking en={en} href={portfolioOrigin + calendar}/>}
      <a className="cp-secondary" href={quote}><MessageSquareText size={18} aria-hidden/>{recruiting ? (en ? 'Recruiting contact' : 'Kontakt rekrutacyjny') : (en ? 'Contact form' : 'Formularz kontaktowy')}</a>
      {production ? <ContactReveal plain copy={copy.reveal}/> : <a className="cp-email" href="mailto:kacper@bernecki.dev"><Mail size={16} aria-hidden/>kacper@bernecki.dev</a>}
    </section>
  );
}
