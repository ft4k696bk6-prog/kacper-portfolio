import Link from "next/link";
import styles from "./BusinessHome.module.css";

export function FractionalLeadershipTeaser({ english = false }: { english?: boolean }) {
  return (
    <section aria-labelledby="leadership-intro" className={styles.partner}>
      <div>
        <h2 id="leadership-intro">{english ? "Business growth partner" : "Partner w rozwoju biznesu"}</h2>
        <p>{english
          ? "Together we choose a product, calculate the margin and find out who is willing to pay for it."
          : "Razem wybieramy produkt, liczymy marżę i sprawdzamy, kto jest gotów za niego zapłacić."}</p>
      </div>
      <Link href={english ? "/en/services/business-growth-partner" : "/partner-w-rozwoju-biznesu"} className={styles.primary}>
        {english ? "Partnership plans" : "Zakres i pakiety"}
      </Link>
    </section>
  );
}
