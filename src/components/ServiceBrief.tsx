"use client";

import { trackLeadEvent } from "@/lib/lead-analytics";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function ServiceBrief({ en, title, questions }: { en: boolean; title: string; questions: readonly string[] }) {
  const [copied, update] = useState<"ready" | "copied" | "manual">("ready");
  const t = (pl: string, english: string) => en ? english : pl;
  const text = [title, ...questions.map((v, i) => (i + 1) + ". " + v)].join("\n\n");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      update("copied");
      trackLeadEvent("brief_copy", { language: en ? "en" : "pl" });
    } catch {
      update("manual");
    }
  }
  return <aside className="svc-brief" aria-labelledby="project-brief">
    <h2 id="project-brief">{t("Przed wyceną", "Before we quote")}</h2>
    <ol>{questions.map((question, i) => <li key={question}>
      <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>{question}
    </li>)}</ol>
    <button type="button" onClick={copy} aria-live="polite">
      {copied === "copied" ? <Check aria-hidden="true" size={16}/> : <Copy aria-hidden="true" size={16}/>}
      {copied === "copied" ? t("Skopiowano pytania", "Questions copied") : t("Skopiuj pytania", "Copy questions")}
    </button>
    {copied === "manual" && <textarea readOnly value={text} onFocus={e => e.currentTarget.select()}
      aria-label={t("Zaznacz i skopiuj pytania", "Select and copy the questions")} rows={5}/>}
  </aside>;
}
