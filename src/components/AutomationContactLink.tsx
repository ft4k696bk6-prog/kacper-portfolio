"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { AutomationKind, AutomationLanguage } from "@/content/automation-routes";
import { trackAutomationContact } from "@/lib/lead-analytics";

const topic = encodeURIComponent("AI i automatyzacja");

export function AutomationContactLink({ kind, lang, position }: {
  kind: AutomationKind;
  lang: AutomationLanguage;
  position: "hero" | "footer";
}) {
  const english = lang === "en";
  const contact = english ? `/en/contact?service=${topic}` : `/kontakt?usluga=${topic}`;
  return (
    <Link
      href={`${contact}&proces=${kind}#zapytanie`}
      onClick={() => trackAutomationContact(kind, position)}
      className="brand-action inline-flex min-h-12 items-center gap-2 rounded-lg px-5 py-3 font-semibold text-black"
    >
      {english ? "Discuss your workflow" : "Omów automatyzację"}
      <ArrowRight size={17} aria-hidden="true" />
    </Link>
  );
}
