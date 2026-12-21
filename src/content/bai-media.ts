import type { AutomationLanguage } from "./automation-routes";

export const baiMedia = "/bai/showcase/";
export function baiFilms(lang: AutomationLanguage) {
  const en = lang === "en";
  return [
    { id: "desktop", duration: 25, poster: "desktop-panel",
      name: en ? "B-AI on desktop" : "B-AI na komputerze",
      text: en ? "The chat icon responds to typing. The dashboard shows unanswered messages, parcels, contracts and sales. A bar chart changes to a line chart." :
        "Znak czatu reaguje na wpisywane pytanie. Panel pokazuje wiadomości bez odpowiedzi, paczki, umowy i sprzedaż. Wykres słupkowy zmienia się w liniowy." },
    { id: "mobile", duration: 42, poster: "mobile-chat",
      name: en ? "B-AI on mobile" : "B-AI w telefonie",
      text: en ? "A kayak rental owner asks for a chart of pending bookings. They change the colour, save the chart and switch to a ring view." :
        "Właściciel wypożyczalni kajaków prosi o wykres oczekujących rezerwacji. Zmienia kolor, zapisuje wykres w panelu i wybiera widok pierścieniowy." },
    { id: "shapes", duration: 48, poster: "desktop-chat",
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
