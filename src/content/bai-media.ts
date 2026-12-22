import type { AutomationLanguage } from "./automation-routes";

export const baiMedia = "/bai/showcase/";
export function filmLength(seconds: number, schema = false) {
  const full = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (schema) return "PT" + (full ? full + "M" : "") + rest + "S";
  return full + ":" + String(rest).padStart(2, "0");
}

export function baiFilms(lang: AutomationLanguage) {
  const en = lang === "en";
  const tour = (device: "desktop" | "mobile") => {
    const mobile = device === "mobile";
    const id = lang + "-tour-" + device;
    return {
      id, device, lang, duration: 75, poster: id, captions: true, surface: device,
      name: en
        ? (mobile ? "Five teams on mobile" : "Five teams on desktop")
        : (mobile ? "Pięć działów na telefonie" : "Pięć działów na komputerze"),
      text: en
        ? "Follow a claim from the inbox through support, service and shipping to an invoice. Open each source, test a duplicate entry and edit a chart in chat."
        : "Prześledź sprawę od wiadomości przez reklamację, serwis i wysyłkę po fakturę. Otwórz źródła, sprawdź, co się stanie z duplikatem, i zmień wykres w czacie.",
    } as const;
  };
  return [
    tour("desktop"), tour("mobile"),
    { id: "desktop", device: "desktop", surface: "desktop", lang: "pl", duration: 25, poster: "pl-desktop-panel", captions: false,
      name: en ? "B-AI on desktop" : "B-AI na komputerze",
      text: en ? "The chat icon responds to typing. The dashboard shows unanswered messages, parcels, contracts and sales. A bar chart changes to a line chart." :
        "Znak czatu reaguje na wpisywane pytanie. Panel pokazuje wiadomości bez odpowiedzi, paczki, umowy i sprzedaż. Wykres słupkowy zmienia się w liniowy." },
    { id: "mobile", device: "mobile", surface: "mobile", lang: "pl", duration: 42, poster: "pl-mobile-chat", captions: false,
      name: en ? "B-AI on mobile" : "B-AI w telefonie",
      text: en ? "A kayak rental owner asks for a chart of pending bookings. They change the colour, save the chart and switch to a ring view." :
        "Właściciel wypożyczalni kajaków prosi o wykres oczekujących rezerwacji. Zmienia kolor, zapisuje wykres w panelu i wybiera widok pierścieniowy." },
    { id: "shapes", device: "desktop", surface: "shapes", lang: "pl", duration: 48, poster: "pl-desktop-chat", captions: false,
      name: en ? "Shapes and charts" : "Kształty i wykresy",
      text: en ? "The particle logo turns into a brain and a parcel. A drawing becomes a new shape. A chat command changes the layout of the dashboard." :
        "Z punktów powstają mózg i paczka. Własny rysunek zmienia się w nowy kształt. Polecenie w czacie zmienia układ panelu." },
  ] as const;
}

export function baiScreens(lang: AutomationLanguage) {
  const en = lang === "en";
  return (["desktop", "mobile"] as const).flatMap(device =>
    (["chat", "panel"] as const).map(view => ({
      device, view, src: baiMedia + lang + "-" + device + "-" + view + ".jpg",
      alt: en ? (view === "chat" ? "B-AI chat with suggested actions" : "B-AI dashboard with sample message and parcel counts") +
        (device === "mobile" ? " on a phone" : " on a computer")
        : (view === "chat" ? "Czat B-AI z propozycjami zadań" : "Panel B-AI z przykładową liczbą wiadomości i przesyłek") +
        (device === "mobile" ? " na telefonie" : " na komputerze"),
    })));
}
