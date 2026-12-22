import { BAIInboxDemo } from "@/components/BAIInboxDemo";
import { BAIPublishingDemo } from "@/components/BAIPublishingDemo";
import { BAITaskDemo } from "@/components/BAITaskDemo";
import type { AutomationLanguage } from "@/content/automation-routes";

export function AutomationDemos({ kind, lang }: { kind: "case" | "social" | "inbox"; lang: AutomationLanguage }) {
  const en = lang === "en";
  return (
    <>
      {(kind === "case" || kind === "inbox") && <div>
        <h2 className="mb-5 text-3xl font-semibold">{en ? "From message to reviewed reply" : "Od wiadomości do sprawdzonej odpowiedzi"}</h2>
        <BAIInboxDemo project={kind === "case"} lang={lang} />
      </div>}
      {(kind === "case" || kind === "social") && <div id={kind === "case" ? "publikacje-demo" : undefined} className="scroll-mt-24">
        <h2 className="mb-5 text-3xl font-semibold">{en ? "Prepare, review and schedule a post" : "Przygotuj, sprawdź i zaplanuj post"}</h2>
        <BAIPublishingDemo project={kind === "case"} lang={lang} />
      </div>}
      {kind === "case" && <div id="crm-demo" className="scroll-mt-24">
        <h2 className="mb-5 text-3xl font-semibold">{en ? "From an instruction to an assigned task" : "Od polecenia do zadania dla pracownika"}</h2>
        <BAITaskDemo project lang={lang} />
      </div>}
    </>
  );
}
