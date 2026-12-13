"use client";

import { SocialLinks } from "@world/perspective/SocialLinks";
import Link from "next/link";
import { Database, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";

export function TechnicalAudience() {
  const { lang, t } = useLanguage();

  return (
    <section className="px-5 py-24 md:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          className="grid gap-8 rounded-md border border-white/10 bg-[var(--brand-black)] p-6 md:p-8 lg:grid-cols-[0.9fr_1.1fr]"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <div>
            <div className="mb-5 grid h-12 w-12 place-items-center rounded-md bg-[var(--brand-black)] text-white">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <p className="text-sm uppercase tracking-[0.28em] text-white">
              {t.technicalAudience.title}
            </p>
            <h2 className="mt-4 text-4xl leading-tight text-white md:text-5xl">
              {t.technicalAudience.bestProject}
            </h2>
            <p className="mt-5 text-base leading-8 text-white">
              {t.technicalAudience.subtitle}
            </p>
            <div className="mt-6 rounded-md border border-white/25 bg-[var(--brand-black)] p-4">
              <div className="flex items-center gap-2 text-sm uppercase tracking-[0.18em] text-white">
                <Database className="h-4 w-4" />
                {t.technicalAudience.stackLabel}
              </div>
              <p className="mt-3 text-sm leading-7 text-white">
                {t.technicalAudience.stack}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm uppercase tracking-[0.24em] text-white">
              {t.technicalAudience.showsLabel}
            </h3>
            <ul className="mt-5 grid gap-3">
              {t.technicalAudience.shows.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 rounded-md border border-white/10 bg-black/20 p-4 text-sm leading-7 text-white"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand-black)]" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="https://demo-crm.bernecki.dev/login"
                target="_blank"
                rel="noopener noreferrer"
                className="brand-action glass-action inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm transition-all hover:-translate-y-0.5"
              >
                {t.technicalAudience.links.demo}
              </a>
              <SocialLinks en={lang === "en"} githubOnly="https://github.com/ft4k696bk6-prog/B-CRM" />
              <Link
                href="/case-studies/b-crm"
                className="inline-flex items-center gap-2 rounded-md border border-white/15 px-4 py-2 text-sm text-white transition-colors hover:border-[var(--brand-accent)] hover:text-white"
              >
                {t.technicalAudience.links.caseStudy}
              </Link>
              <Link
                href="#contact"
                className="inline-flex items-center gap-2 rounded-md border border-white/15 px-4 py-2 text-sm text-white transition-colors hover:border-[var(--brand-accent)] hover:text-white"
              >
                {t.technicalAudience.links.contact}
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
