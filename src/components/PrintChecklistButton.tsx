"use client";

import { trackLeadEvent } from "@/lib/lead-analytics";
import type { BriefKey } from "@/content/specialist-routes";

export function PrintChecklistButton({ en = false, brief }: { en?: boolean; brief: BriefKey }) {
  const name = en
    ? brief === "crm" ? "crm-brief" : "website-brief"
    : brief === "crm" ? "brief-crm" : "brief-strony";
  const style = "print:hidden rounded-lg border border-white/25 px-5 py-3 text-sm font-medium text-white hover:border-white/60";
  return <>
    <a className={style} href={"/briefs/" + name + ".docx"} download onClick={() => trackLeadEvent("brief_download_click", { brief_id: brief, language: en ? "en" : "pl" })}>
      {en ? "Download editable brief (Word)" : "Pobierz brief do edycji (Word)"}
    </a>
    <button type="button" onClick={() => window.print()} className={style}>
      {en ? "Print or save as PDF" : "Drukuj / zapisz jako PDF"}
    </button>
  </>;
}
