"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Maximize2, Monitor, Play, Smartphone, X } from "lucide-react";
import { baiFilms, baiMedia, baiScreens } from "@/content/bai-media";
import { baiEvent } from "@/lib/bai/analytics";
import "./bai-showcase.css";

export function TryBai({ en, place }: { en: boolean; place: "hero" | "footer" | "projects" }) {
  return <a className="bcs-try" href={en ? "/en/b-ai/" : "/b-ai/"} onClick={() => baiEvent("bai_try", place)}>
    {en ? "Try B-AI" : "Wypróbuj B-AI"} <ArrowRight size={22} aria-hidden/>
  </a>;
}

export function BaiShowcase({ en }: { en: boolean }) {
  const lang = en ? "en" : "pl";
  const [device, choose] = useState<"desktop" | "mobile">("desktop");
  const [view, show] = useState<"chat" | "panel" | "film">("chat");
  const [extra, setExtra] = useState(false);
  const player = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const parent = player.current?.closest(".portfolio-detail");
    if (!parent || view !== "film") return;
    const observer = new MutationObserver(() => {
      if (parent.hasAttribute("hidden")) player.current?.pause();
    });
    observer.observe(parent, { attributes: true, attributeFilter: ["hidden"] });
    return () => observer.disconnect();
  }, [view]);
  const dialog = useRef<HTMLDialogElement>(null);
  const screen = baiScreens(lang).find(s => s.device === device && s.view === view);
  const films = baiFilms(lang);
  const film = films[device === "mobile" ? 1 : extra ? 2 : 0];
  return <section className="bcs" aria-label={en ? "B-AI preview" : "Podgląd B-AI"}>
    <div className="bcs-toolbar">
      <div role="group" aria-label={en ? "View" : "Widok"}>
        <button aria-pressed={view === "chat"} onClick={() => show("chat")}>{en ? "Chat" : "Czat"}</button>
        <button aria-pressed={view === "panel"} onClick={() => show("panel")}>{en ? "Dashboard" : "Panel"}</button>
        <button aria-pressed={view === "film"} onClick={() => show("film")}><Play size={14} aria-hidden/>{en ? "Video" : "Film"}</button>
      </div>
      <div role="group" aria-label={en ? "Device" : "Urządzenie"}>
        {(["desktop","mobile"] as const).map(d => {
          const label = d === "desktop" ? (en ? "Desktop" : "Komputer") : (en ? "Mobile" : "Telefon");
          const Icon = d === "desktop" ? Monitor : Smartphone;
          return <button key={d} title={label} aria-label={label} aria-pressed={device === d}
            onClick={() => { choose(d); setExtra(false); }}><Icon size={18}/></button>;
        })}
      </div>
    </div>
    {screen ? <>
      <button className="bcs-frame" data-device={device} aria-label={en ? "Enlarge screenshot" : "Powiększ zrzut ekranu"}
        onClick={() => dialog.current?.showModal()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={screen.src} src={screen.src} alt={screen.alt} fetchPriority="high"/>
        <span><Maximize2 size={17} aria-hidden/></span>
      </button>
      <dialog ref={dialog} aria-label={screen.alt} className="bcs-zoom" onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <button aria-label={en ? "Close" : "Zamknij"} onClick={() => dialog.current?.close()}><X size={21}/></button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={screen.src} alt={screen.alt}/>
      </dialog>
      <p className="bcs-caption">{view === "chat" ? (en ? "Start with a task you repeat every day." : "Zacznij od zadania, które codziennie powtarzasz.")
        : (en ? "Sample figures. Move, resize or edit a chart." : "Dane przykładowe. Przesuwaj, skaluj i edytuj wykresy.")}</p>
    </> : <>
      <div className="bcs-frame" data-device={device}>
        <video ref={player} key={film.id} controls playsInline preload="none" aria-label={film.name} aria-describedby="bcs-description"
          poster={baiMedia + "pl-" + film.poster + ".jpg"} src={baiMedia + film.id + ".mp4"}
          onPlay={event => { if (!event.currentTarget.dataset.started) {
            event.currentTarget.dataset.started = "true"; baiEvent("bai_video_start", film.id);
          } }}/>
      </div>
      <div className="bcs-caption" id="bcs-description">
        <strong>{film.name} · 0:{film.duration}</strong> {film.text} {en && "Silent recording with a Polish interface."}
        {device === "desktop" && <button onClick={() => setExtra(!extra)}>{extra ? films[0].name : films[2].name} <Play size={12}/></button>}
      </div>
    </>}
  </section>;
}

export function BaiProject({ en }: { en: boolean }) {
  const path = en ? "/en/case-studies/b-ai" : "/case-studies/b-ai";
  return <article className="bcs-project">
    <div>
      <h2>{en ? "B-AI for business" : "B-AI dla firm"}</h2>
      <p>{en ? "Ask about a task, then build your own dashboard for messages, orders or bookings." :
        "Zapytaj o zadanie i ułóż własny panel do obsługi wiadomości, zamówień lub rezerwacji."}</p>
      <a href={path}>{en ? "Explore the project" : "Zobacz projekt"}</a><TryBai en={en} place="projects"/>
    </div>
    <a href={path} aria-label={en ? "View B-AI dashboard preview" : "Zobacz podgląd panelu B-AI"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={baiMedia + (en ? "en" : "pl") + "-desktop-panel.jpg"} width={1440} height={960} loading="lazy" alt=""/>
    </a>
  </article>;
}
