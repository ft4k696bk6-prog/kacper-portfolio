"use client";

import { useEffect, useRef } from "react";
import styles from "./HomeSwarm.module.css";

const TEAMS = [
  { pl: "Układ", en: "Layout", tone: "#b7d4ff" },
  { pl: "Treść", en: "Copy", tone: "#ddc2fc" },
  { pl: "Projekty", en: "Projects", tone: "#9ce5d2" }
] as const;
const NAMES = [
  ["Nawigacja", "Navigation", 0], ["Nagłówek", "Headline", 1],
  ["Opis", "Intro", 1], ["Wezwania do działania", "Actions", 0], ["Realizacje", "Project covers", 2],
  ["Współprace", "Clients", 2], ["Projekty", "Selected work", 2],
  ["Opinie", "Testimonials", 1], ["Partnerstwo", "Partnership", 0],
  ["Oferta", "Services", 1], ["Cennik", "Pricing", 0], ["Narzędzia", "Tools", 2],
  ["Poradniki", "Guides", 1], ["Katalog usług", "Service directory", 0],
  ["O mnie", "About", 1], ["FAQ", "FAQ", 1], ["Kontakt", "Contact", 0], ["Stopka", "Footer", 2],
] as const;
const START = 170;
const STEP = 585;
const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));
const ease = (x: number) => x * x * (3 - 2 * x);
const scrollKeys = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " ", "Tab"]);

export function HomeSwarm({ lang }: { lang: "pl" | "en" }) {
  const layer = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const stop = useRef<() => void>(() => {});
  const language = useRef(lang);
  useEffect(() => { language.current = lang; }, [lang]);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.homeIntro !== "armed") return;
    const main = document.querySelector<HTMLElement>("[data-home-swarm]");
    const hero = main?.querySelector("#home");
    const hud = layer.current;
    const progress = marker.current;
    if (!hud || !main || !hero || !progress || location.hash) {
      root.dataset.homeIntro = "skip";
      return;
    }
    const nav = document.querySelector<HTMLElement>(".site-nav");
    const footer = document.querySelector<HTMLElement>(".site-footer");
    const cursor = [...hud.querySelectorAll<HTMLElement>("[data-swarm-cursor]")];
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stages = [
      nav, ...Array.from(hero.querySelectorAll<HTMLElement>("[data-swarm-hero]")),
      ...Array.from(main.querySelectorAll<HTMLElement>(":scope > section:not(#home)")),
      footer,
    ].filter((el): el is HTMLElement => Boolean(el));
    // English omits a long Polish-only catalogue; tie labels to the sections,
    // not to animated copies or positions of translated content.
    const namedStages = stages.map((el, index) => {
      const byId: Record<string, number> = {
        collaborations: 5, projects: 6, services: 9, cennik: 10, tools: 11,
        guides: 12, about: 14, faq: 15, contact: 16,
      };
      let name = index;
      if (el.id && el.id in byId) name = byId[el.id];
      else if (el === footer) name = 17;
      else if (el.getAttribute("aria-labelledby") === "leadership-intro") name = 8;
      else if (el.getAttribute("aria-labelledby") === "home-services-heading") name = 13;
      return { el, meta:NAMES[clamp(name, 0, NAMES.length - 1)] };
    });
    let detached = root.dataset.swarmFollow === "manual" || scrollY > 3;
    let done = false;
    let frame = 0;
    let watchdog = 0;
    let current = 0;
    let flightTo = scrollY;
    let flightFrom = scrollY;
    let expected = scrollY;
    let flightAt = 0;
    let flightTime = 0;
    const started = performance.now();
    const observer = new AbortController();
    const anims = new Set<Animation>();
    const length = namedStages.length;
    const heroCount = 5;
    const attach = (name: keyof WindowEventMap, fn: EventListener, opts: AddEventListenerOptions = {}) => {
      window.addEventListener(name, fn, { ...opts, signal: observer.signal });
    };
    const release = (withFocus = false) => {
      if (done) return;
      done = true;
      observer.abort();
      media.removeEventListener("change", onReduced);
      cancelAnimationFrame(frame);
      clearTimeout(watchdog);
      anims.forEach(a => a.cancel());
      stages.forEach(el => { delete el.dataset.swarmRevealed; });
      root.dataset.homeIntro = "skip";
      delete root.dataset.swarmFollow;
      cursor.forEach(el => { el.style.opacity = "0"; });
      if(withFocus) {
        const heading = document.getElementById("hero-title");
        if (heading) {
          heading.tabIndex = -1;
          heading.focus({preventScroll: true});
        }
      }
    };
    const detach = () => {
      if (done || detached) return;
      detached = true;
      root.dataset.swarmFollow = "manual";
      cursor.forEach(el => { el.style.opacity = "0"; });
    };
    function onReduced(event: MediaQueryListEvent) { if (event.matches) release(); }
    const wheel = (event: Event) => { if ((event as WheelEvent).deltaY) detach(); };
    const pointerDown = (event: Event) => {
      const e = event as PointerEvent;
      if (e.pointerType === "touch" || e.clientX >= root.clientWidth ||
          (e.pointerType !== "mouse" && e.pointerType !== "pen")) detach();
    };
    const keyDown = (event: Event) => {
      const e = event as KeyboardEvent;
      if (e.key === "Escape") { release(true); return; }
      if (!scrollKeys.has(e.key)) return;
      detach();
    };
    const scrollGuard = () => {
      if (!detached && Math.abs(scrollY - expected) > 3) detach();
    };
    const move = (item: HTMLElement, now: number) => {
      if (detached) return;
      const rect = item.getBoundingClientRect();
      const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      const above = Math.min(140, innerHeight * .17);
      const next = clamp(Math.round(rect.top + scrollY - above), 0, max);
      if (next <= scrollY + 2) return;
      flightFrom = scrollY;
      flightTo = next;
      flightAt = now;
      flightTime = STEP * .91;
    };
    const flash = (el: HTMLElement, tone: string, agent: HTMLElement|undefined) => {
      if (detached || !agent || !el.animate) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight - 36) return;
      const width = root.clientWidth;
      const x = clamp(r.left + Math.min(76,r.width*.14), 12, Math.max(12,width-112));
      const y = clamp(r.top + Math.min(49,r.height*.19), 23, innerHeight-50);
      const fromX = clamp(x + (agent.dataset.swarmCursor === "1" ? -67 : 68),8,Math.max(8,width-100));
      const fromY = clamp(y + (agent.dataset.swarmCursor === "2" ? 65 : -58),8,innerHeight-35);
      agent.style.setProperty("--swarm-tone", tone);
      const a = agent.animate([
        { opacity:0,transform:`translate3d(${fromX}px,${fromY}px,0)` },
        { opacity:1,transform:`translate3d(${x}px,${y}px,0)`,offset:.4 },
        { opacity:1,transform:`translate3d(${x}px,${y}px,0)`,offset:.7 },
        { opacity:0,transform:`translate3d(${x+12}px,${y+8}px,0)` }
      ], {duration:510,easing:"cubic-bezier(.18,.75,.22,1)"});
      anims.add(a);
      a.onfinish=()=>anims.delete(a);
    };
    const reveal = (index: number) => {
      const { el, meta } = namedStages[index];
      el.dataset.swarmRevealed = "true";
      const team = TEAMS[meta[2]];
      flash(el,team.tone,cursor[meta[2]]);
      const title = meta[language.current === "pl" ? 0 : 1];
      progress.textContent = `${String(index+1).padStart(2,"0")} / ${length} · ${title}`;
    };
    const tick = (now: number) => {
      if (done) return;
      scrollGuard();
      const elapsed = now - started;
      const due = (i: number) => i < heroCount ? START + i * 220 : START + (heroCount - 1) * 220 + (i - heroCount + 1) * STEP;
      if (!detached && current >= heroCount && current < length &&
          now > flightAt+flightTime && elapsed >= due(current)-STEP*.87) {
        move(namedStages[current].el,now);
      }
      if (!detached && flightTime && now <= flightAt + flightTime + 24) {
        expected = Math.round(flightFrom + (flightTo-flightFrom)*ease(clamp((now-flightAt)/flightTime,0,1)));
        window.scrollTo({top:expected, behavior:"instant"});
      }
      while (current < length && elapsed >= due(current)) {
        reveal(current++);
      }
      if (current === length && elapsed >= due(length-1)+530) {
        release();
      } else {
        frame = requestAnimationFrame(tick);
      }
    };
    stop.current = () => release(true);
    root.dataset.homeIntro = "running";
    root.dataset.swarmFollow = detached ? "manual" : "auto";
    attach("wheel",wheel,{passive:true,capture:true});
    attach("pointerdown",pointerDown,{passive:true,capture:true});
    attach("touchstart",detach,{passive:true,capture:true});
    attach("keydown",keyDown,{capture:true});
    attach("scroll",scrollGuard,{passive:true});
    attach("hashchange",()=>release());
    attach("pagehide",()=>release());
    attach("blur",detach);
    media.addEventListener("change", onReduced);
    watchdog=window.setTimeout(()=>release(),11000);
    frame=requestAnimationFrame(tick);
    return () => { release(); stop.current = () => {}; };
  }, []);

  return <div ref={layer} className={styles.overlay}>
    <div className={styles.visual} aria-hidden="true">
      {TEAMS.map((team,i)=><div className={styles.cursor} key={team.en} data-swarm-cursor={i}>
        <svg viewBox="0 0 24 24" fill="none"><path fill="currentColor" stroke="#08080a" strokeWidth="1.1" d="M3 2.8 20 12.2l-7.3 1.15-3.5 6.55L3 2.8Z"/></svg>
        <span>{team[lang]}</span>
      </div>)}
      <div className={styles.progress}><b>KB</b><span ref={marker}>{lang==="pl"?"00 · Budowa strony":"00 · Building page"}</span></div>
    </div>
    <button type="button" className={styles.skip} onClick={()=>stop.current()}>{lang==="pl"?"Pomiń budowę":"Skip page build"} <svg aria-hidden="true" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l8-8M5 4h7v7"/></svg></button>
  </div>;
}
