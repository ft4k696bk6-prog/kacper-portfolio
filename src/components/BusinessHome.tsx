"use client"

import Link from "next/link"
import { homepageCopy } from "@/content/homepage-copy"
import { SocialLinks, BookingCTA } from "@world/perspective/SocialLinks"
import { ClientTestimonials } from "./ClientTestimonials"
import { FractionalLeadershipTeaser } from "./FractionalLeadershipTeaser"
import { OfferCards } from "./OfferCards"
import { BAIInboxDemo } from "./BAIInboxDemo"
import { BAIPublishingDemo } from "./BAIPublishingDemo"
import { BAITaskDemo } from "./BAITaskDemo"
import styles from "./BusinessHome.module.css"

const demos = [
  { id: "inbox-demo", pl: "Odpowiedź na wiadomość", target: ["/integracja-wiadomosci-dla-firm", "/en/services/unified-inbox"], topic: ["Wspólna skrzynka wiadomości", "Unified inbox"], en: "Reply to a customer", Demo: BAIInboxDemo },
  { id: "publikacje-demo", pl: "Planowanie publikacji", target: ["/automatyzacja-social-media", "/en/services/social-media-automation"], topic: ["Automatyzacja social media", "Social media automation"], en: "Schedule a post", Demo: BAIPublishingDemo },
  { id: "crm-demo", pl: "Zadanie dla zespołu", target: ["/automatyzacja-rezerwacji-i-wizyt", "/en/services/booking-automation"], topic: ["Rezerwacje i przypomnienia", "Bookings and reminders"], en: "Assign a task", Demo: BAITaskDemo },
]

export default function BusinessHome({ en }: { en: boolean }) {
  const lang = en ? "en" : "pl"
  const { faq, offer, steps } = homepageCopy[lang]
  return <div className={styles.studio}>
    <ClientTestimonials/>
    <FractionalLeadershipTeaser english={en}/>

    <section id="services" className={styles.section}>
      <h2>{en ? "Services" : "Usługi dla firm"}</h2>
      <p className={styles.note}>
        <Link href={en ? "/en/software-development-poland" : "/software-house"}>{en ? "Custom software development" : "Oprogramowanie na zamówienie"}</Link>
        {en ? " for companies in Poland and abroad. I connect online stores, CRM and advertising campaigns. " : " dla firm w Polsce i za granicą. Łączę sklepy, CRM i kampanie reklamowe. "}
        <Link href={en ? "/en/case-studies" : "/case-studies"}>{en ? "Browse case studies" : "Zobacz realizacje"}</Link>
      </p>
      <OfferCards offers={offer} english={en}/>
      <ol className={styles.steps} aria-label={en ? "How we work" : "Etapy współpracy"}>
        {steps.map(([title], i) => <li key={title}><span aria-hidden>0{i + 1}</span>{title}</li>)}
      </ol>
    </section>

    <section id="cennik" className={styles.section}>
      <h2>{en ? "Pricing" : "Cennik"}</h2>
      <div className={styles.prices}>
        <Link href={en ? "/en/packages" : "/pakiety"}>
          <h3>{en ? "Packages" : "Pakiety"}</h3>
          <p>{en ? "Landing page + ads" : "Strona + reklamy"}</p>
          <strong>{en ? "From PLN 4,900" : "od 4 900 zł"}</strong>
        </Link>
        <Link href={en ? "/en/pricing" : "/cennik"}>
          <h3>{en ? "Individual services" : "Pojedyncze usługi"}</h3>
          <p>{en ? "Sales landing page" : "Landing page sprzedażowy"}</p>
          <strong>{en ? "From PLN 1,900" : "od 1 900 zł"}</strong>
        </Link>
      </div>
      <p className={styles.note}>
        {en ? "Net prices vary by scope. Ad spend is separate." : "Ceny netto zależą od zakresu. Budżet reklamowy jest płatny osobno."}
      </p>
    </section>

    <section id="automations" className={styles.section}>
      <h2>{en ? "B-AI automation demos" : "Automatyzacje B-AI"}</h2>
      <p className={styles.note}>
        {en ? "Try " : "Przetestuj "}
        <Link href={en ? "/en/case-studies/b-ai" : "/case-studies/b-ai"}>B-AI</Link>
        {en ? " with sample data or " : " na przykładowych danych lub "}
        <Link href={en ? "/en/tools/automation-savings-calculator" : "/narzedzia/kalkulator-oszczednosci-automatyzacji"}>{en ? "calculate the value of the time saved" : "policz, ile czasu odzyskasz"}</Link>.
      </p>
      <div className={styles.demos} key={lang}>
        {demos.map(({ id, Demo, target, topic, ...label }) => (
          <details key={id} id={id}>
            <summary>{label[lang]}<span aria-hidden>+</span></summary>
            <Demo lang={lang}/>
            <p className={styles.note}>
              <Link href={target[en ? 1 : 0]}>{topic[en ? 1 : 0]}</Link>
              {id === "crm-demo" && <> · <Link href={en ? "/en/services/digital-employees" : "/cyfrowi-pracownicy"}>{en ? "Digital employees" : "Cyfrowi pracownicy"}</Link></>}
            </p>
          </details>
        ))}
      </div>
    </section>

    <section id="faq" className={styles.section}>
      <h2>{en ? "FAQ" : "Częste pytania"}</h2>
      <div className={styles.faq}>
        {faq.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}<span aria-hidden>+</span></summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>

    <section id="contact" className={styles.section}>
      <div className={styles.contact}>
        <div>
          <h2>{en ? "Contact" : "Kontakt"}</h2>
          <SocialLinks en={en}/>
        </div>
        <div className={styles.actions}>
          <Link href={en ? "/en/contact" : "/kontakt"}>{en ? "Send a message" : "Napisz do mnie"}</Link>
          <BookingCTA en={en}/>
        </div>
      </div>
    </section>
  </div>
}
