"use client";

import { useId, useState } from "react";

type State = "open" | "ok" | "fix";
export function MobileChecklist({ en }: { en: boolean }) {
  const uid = useId();
  const t = (pl: string, english: string) => en ? english : pl;
  const items = [
    [t("Szerokość strony","Page width"),t("Sprawdź szerokość 320 i 390 px, potem tablet. Przesuń palcem w bok. Cała strona powinna zostać na miejscu.",
      "Try a 320 px screen, a 390 px screen and a tablet. Swipe sideways. The page itself should stay in place.")],
    [t("Powiększenie formularza","Form zoom"),t("Na iPhonie dotknij każdego pola. Sprawdź, czy przeglądarka nie przybliża tekstu sama i czy nadal możesz powiększyć go gestem.",
      "Tap each field on an iPhone. Check for unexpected zoom and make sure pinch-to-zoom still works.")],
    [t("Menu i kontakt","Menu and contact"),t("Otwórz menu jedną ręką, przejdź do oferty, potem znajdź telefon lub formularz. Wróć do tego samego miejsca.",
      "Open the menu one-handed, visit a service and find a phone number or contact form. Navigate back to the same section.")],
    [t("Dostarczenie zapytania","Enquiry delivery"),t("Na własnej stronie wyślij oznaczone zgłoszenie testowe. Sprawdź zapis w systemie i dostarczenie powiadomienia właściwej osobie.",
      "On your own site, send a clearly labelled test enquiry. Verify the saved entry and the notification in the intended recipient’s inbox.")],
    [t("Okna i czat","Dialogs and chat"),t("Otwórz czat, przewiń treść, zamknij okno i spróbuj ponownie. Przycisk zamknięcia musi pozostać dostępny.",
      "Open the chat, scroll the thread, close it and reopen it. The close button should remain within reach.")],
    [t("Klawiatura ekranowa","On-screen keyboard"),t("Sprawdź układ klawiatury dla telefonu i adresu e-mail. Przesuwaj się między polami, aż dojdziesz do przycisku wysyłki.",
      "Check the phone and email keyboard layouts. Move through every field until you reach the submit button.")],
    [t("Obrót telefonu","Screen rotation"),t("Obróć ekran z otwartą klawiaturą. Treść, zgody i przycisk wysyłki powinny dać się odczytać i przewinąć.",
      "Rotate the phone with the keyboard open. Check that the text, consent controls and submit button can be read and scrolled into view.")],
    [t("Dostępność i szybkość","Accessibility and speed"),t("Włącz VoiceOver lub TalkBack i odsłuchaj etykiety. Przy wolnym połączeniu sprawdź, czy przyciski pozostają na miejscu.",
      "Use VoiceOver or TalkBack to listen to labels. On a slow connection, check whether buttons stay in place as the page loads.")],
  ];
  const [results,setResults] = useState<State[]>(() => items.map(()=>"open"));
  const [fallback,setFallback] = useState(false);
  const [copied,setCopied] = useState(false);
  const states: Record<State,string> = {open:t("Do sprawdzenia","Untested"),ok:t("Działa","Pass"),fix:t("Do poprawy","Fix")};
  const fixed = results.filter(state=>state==="fix").length;
  const count = results.filter(state=>state!=="open").length;
  const report = [t("Test strony na telefonie","Mobile website test"), ...items.map(([name],i)=>states[results[i]]+" · "+name)].join("\n");
  function update(value: State[]) {
    setResults(value);
    setFallback(false);
    setCopied(false);
  }
  async function copy() {
    try { await navigator.clipboard.writeText(report);setCopied(true);setFallback(false); }
    catch { setFallback(true); }
  }
  return <section className="mobile-checks">
    <h2>{t("8 prób na prawdziwym telefonie","8 checks on a real phone")}</h2>
    <p>{t("Zaznacz wynik każdej próby. Przed zamknięciem strony skopiuj listę dla wykonawcy. Wyniki pozostają w tej karcie do przeładowania.",
      "Mark each result and copy the list for your developer before leaving. Results stay in this tab until you reload or navigate away.")}</p>
    <div className="mobile-check-grid">
      {items.map(([name,detail],i)=><fieldset key={name}>
        <legend><span>{String(i+1).padStart(2,"0")}</span>{name}</legend>
        <p id={uid+"-desc-"+i}>{detail}</p>
        <div className="check-options">
          {(["ok","fix","open"] as const).map(value=>
            <label key={value} data-state={value}>
              <input type="radio" name={uid+"-answer-"+i} value={value} checked={results[i]===value}
                aria-describedby={uid+"-desc-"+i} onChange={()=>update(results.map((s,index)=>index===i?value:s))}/>
              <span>{states[value]}</span>
            </label>)}
        </div>
      </fieldset>)}
    </div>
    <div className="resource-controls">
      <span role="status">{t("Sprawdzono ","Checked ")}{count}/8 · {states.fix} {fixed}</span>
      <button type="button" onClick={()=>update(items.map(()=>"open"))}>{t("Wyczyść","Reset")}</button>
      <button type="button" onClick={copy} className="resource-primary">{copied?t("Skopiowano","Copied"):t("Kopiuj wyniki","Copy results")}</button>
    </div>
    {fallback && <label>{t("Zaznacz i skopiuj wyniki","Select and copy the results")}<textarea readOnly value={report} onFocus={event=>event.target.select()} rows={9}/></label>}
  </section>;
}
