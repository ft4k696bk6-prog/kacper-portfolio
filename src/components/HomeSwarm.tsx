"use client";

import { Children, Fragment, createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ArrowRight, ArrowUpRight, Check, Crosshair, Image as ImageIcon, Layers3, Link2, Pause, Play, RotateCcw, ScanLine, Type, Workflow, PanelsTopLeft } from "lucide-react";
import styles from "./HomeSwarm.module.css";

type Language = "pl" | "en";
type Goal = "quote" | "work";
type Job = "layout" | "copy" | "media" | "sections" | "links" | "verify";
type Part = "title" | "intro" | "portrait" | "project" | "actions";

const jobs = {
  layout: { icon: Layers3, pl: "Rozplanuj stronę", en: "Lay out the page", duration: 2300 },
  copy: { icon: Type, pl: "Złóż nagłówek i opis", en: "Set the headline and copy", duration: 2400 },
  media: { icon: ImageIcon, pl: "Osadź realizacje", en: "Place the project work", duration: 3200 },
  sections: { icon: PanelsTopLeft, pl: "Zamontuj sekcje strony", en: "Assemble the page sections", duration: 3100 },
  links: { icon: Link2, pl: "Podłącz główną akcję", en: "Wire up the primary action", duration: 2000 },
  verify: { icon: ScanLine, pl: "Sprawdź gotowy widok", en: "Check the finished page", duration: 2200 },
} as const;

const defaultPlan: Job[] = ["layout", "copy", "media", "sections", "links", "verify"];
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function planFor(goal: Goal, width: number): Job[] {
  if (goal === "work") return ["layout", "media", "sections", "copy", "links", "verify"];
  if (width >= 900) return ["layout", "media", "copy", "sections", "links", "verify"];
  return defaultPlan;
}

type Run = {
  plan: Job[];
  step: number;
  mediaCount: number;
  projectCount: number;
  sections: { label: string; height: number; preserve: boolean }[];
  sectionCount: number;
};

const StudioContext = createContext<{
  run: Run | null;
  hydrated: boolean;
  goal: Goal;
  replay: () => void;
}>({ run: null, hydrated: false, goal: "quote", replay: () => {} });

/** The SSR and finished trees use the very same content. Only an active build mounts
 * a drafting shape until the responsible job places the actual element into its slot. */
export function BuildPart({ part, index = 0, frameClass, children }: {
  part: Part; index?: number; frameClass?: string; children: ReactNode;
}) {
  const { run } = useContext(StudioContext);
  if (!run) return children;
  const job = part === "actions" ? "links" : part === "portrait" || part === "project" ? "media" : "copy";
  const placed = run.plan.indexOf(job) <= run.step;
  if (placed && (part !== "project" || index < run.mediaCount)) {
    return part === "intro" ? <span className={styles.arrive}>{children}</span> : children;
  }
  if (part === "project") return <div className={frameClass} aria-hidden="true" data-build-tile={index}><div className={styles.tileDraft}/></div>;
  const draft = { title: styles.textDraft, intro: styles.paragraphDraft, portrait: styles.portraitDraft, actions: styles.actionDraft };
  return <span aria-hidden="true" className={draft[part]}><i/><i/><i/></span>;
}

export function HomeGoalLinks({ quote, work, primary, secondary }: {
  quote: string; work: string; primary: string; secondary: string;
}) {
  const { goal } = useContext(StudioContext);
  const links = [
    { href: "#contact", text: quote },
    { href: "#projects", text: work },
  ];
  if (goal === "work") links.reverse();
  return links.map(({ href, text }, i) => <a key={href} className={i === 0 ? primary : secondary} href={href}>
    {text}<ArrowUpRight size={18} aria-hidden="true"/>
  </a>);
}

export function HomeBuildReplay({ lang }: { lang: Language }) {
  const { replay, hydrated, run } = useContext(StudioContext);
  if (!hydrated || run) return null;
  return <button type="button" className={styles.replay} data-hydrated="true" onClick={replay}>
    <RotateCcw size={14} aria-hidden="true"/>{lang === "pl" ? "Powtórz budowę" : "Replay build"}
  </button>;
}

function inspect(home: HTMLElement) {
  const links = [...home.querySelectorAll<HTMLAnchorElement>('[data-build-actions] a[href^="#"]')];
  const images = [...home.querySelectorAll<HTMLImageElement>("[data-build-scene] img")];
  const connected = links.filter(a => document.getElementById(a.hash.slice(1))).length;
  const loaded = images.filter(img => img.complete && img.naturalWidth > 0).length;
  return { connected, total: links.length, loaded, images: images.length };
}

export function HomeSwarm({ lang, hero, children }: { lang: Language; hero: ReactNode; children: ReactNode }) {
  const pl = lang === "pl";
  const workspace = useRef<HTMLDivElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const focusHeading = useRef(false);
  const [goal, setGoal] = useState<Goal>("quote");
  const [hydrated, setHydrated] = useState(false);
  const [run, setRun] = useState<Run | null>(null);
  const [paused, setPaused] = useState(false);
  const [width, setWidth] = useState(0);
  const [checks, setChecks] = useState<ReturnType<typeof inspect> | null>(null);
  const phase = run?.plan[run.step];
  const running = Boolean(run);
  const finish = useCallback((focus = false) => {
    document.documentElement.dataset.homeIntro = "skip";
    setRun(null);
    setPaused(false);
    focusHeading.current = focus;
  }, []);
  const start = useCallback((manual = false, brief: Goal = "quote") => {
    const node = workspace.current;
    if (!node || reduced()) { finish(); return; }
    // Read the delivered page before replacing any slots. Small screens start with copy.
    const bodySections = [...(node.closest("main")?.querySelectorAll<HTMLElement>(":scope > section") ?? [])];
    const sections = bodySections.map(section => ({
      label: section.querySelector("h2")?.textContent?.trim() || section.id,
      height: section.getBoundingClientRect().height,
      // Preserve filled forms and interactive state when replaying an existing page.
      preserve: manual || Boolean(section.querySelector("form")),
    }));
    const projectCount = node.querySelectorAll("a[data-build-tile]").length;
    const plan = planFor(brief, document.documentElement.clientWidth);
    document.documentElement.dataset.homeIntro = "running";
    setPaused(false);
    setChecks(null);
    setRun({ plan, projectCount, mediaCount: 0, sections, sectionCount: 0, step: 0 });
    if (manual) {
      // The visitor explicitly opened the studio, sometimes from below the fold.
      // Bring its controls into view once; build jobs never move the viewport.
      if (node.getBoundingClientRect().top < 0) node.scrollIntoView({ behavior: "instant", block: "start" });
      skip.current?.focus({ preventScroll: true });
    }
  }, [finish]);

  useLayoutEffect(() => {
    setHydrated(true);
    if (document.documentElement.dataset.homeIntro === "armed") {
      if (location.hash || window.scrollY > 3) finish();
      else start();
    }
    return () => { document.documentElement.dataset.homeIntro = "skip"; };
  }, [finish, start]);

  useLayoutEffect(() => {
    if (running || !focusHeading.current) return;
    focusHeading.current = false;
    const title = document.getElementById("hero-title");
    if (title) { title.tabIndex = -1; title.focus({ preventScroll: true }); }
  }, [running]);

  const reviseBrief = (next: Goal) => {
    if (!run || goal === next) return;
    setGoal(next);
    setChecks(null);
    setRun({ ...run, plan: planFor(next, document.documentElement.clientWidth), step: 0, mediaCount: 0, sectionCount: 0 });
  };

  useEffect(() => {
    if (!running || !workspace.current) return;
    document.documentElement.dataset.homeIntro = "running";
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const controller = new AbortController();
    const options = { capture: true, passive: true, signal: controller.signal };
    // Restore anchor destinations before the browser performs its native scroll or link action.
    const stop = () => flushSync(() => finish());
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") { finish(true); return; }
      const insideControls = event.target instanceof Element && event.target.closest("[data-build-controls]");
      if (!insideControls && ["Tab", "PageDown", "PageUp", "Home", "End", " ", "ArrowUp", "ArrowDown"].includes(event.key)) stop();
    };
    const leaveForLink = (event: Event) => {
      if (event.target instanceof Element && event.target.closest("a[href]")) stop();
    };
    const viewportChanged = () => { if (media.matches) stop(); };
    const measure = () => setWidth(Math.round(workspace.current?.querySelector("#home")?.getBoundingClientRect().width || 0));
    const resize = new ResizeObserver(measure);
    resize.observe(workspace.current);
    measure();
    window.addEventListener("wheel", event => { if (event.deltaY) stop(); }, options);
    window.addEventListener("touchmove", stop, options);
    window.addEventListener("pointerdown", event => {
      if (event.pointerType === "mouse" && event.clientX >= document.documentElement.clientWidth - 1) stop();
    }, options);
    window.addEventListener("keydown", keyboard, options);
    window.addEventListener("click", leaveForLink, options);
    window.addEventListener("hashchange", stop, options);
    window.addEventListener("pagehide", stop, options);
    media.addEventListener("change", viewportChanged);
    return () => { controller.abort(); resize.disconnect(); media.removeEventListener("change", viewportChanged); };
  }, [running, finish]);

  const advance = useCallback(() => {
    if (!run) return;
    if (run.step === run.plan.length - 1) {
      finish(workspace.current?.contains(document.activeElement));
    } else {
      setRun({ ...run, mediaCount: phase === "media" ? run.projectCount : run.mediaCount, sectionCount: phase === "sections" ? run.sections.length : run.sectionCount, step: run.step + 1 });
    }
  }, [run, phase, finish]);

  // Place the portfolio items separately. Both pause and manual advance operate
  // on the same React tree, so advancing early still installs every remaining item.
  useEffect(() => {
    if (!phase || !run || paused) return;
    if (phase === "media" && run.mediaCount < run.projectCount) {
      const timer = window.setTimeout(() => setRun({ ...run, mediaCount: run.mediaCount + 1 }), 480);
      return () => clearTimeout(timer);
    }
    if (phase === "sections" && run.sectionCount < run.sections.length) {
      const timer = window.setTimeout(() => setRun({ ...run, sectionCount: run.sectionCount + 1 }), 175);
      return () => clearTimeout(timer);
    }
    const remaining = phase === "media" ? jobs.media.duration - run.projectCount * 480
      : phase === "sections" ? jobs.sections.duration - run.sections.length * 175 : jobs[phase].duration;
    const timer = window.setTimeout(advance, Math.max(950, remaining));
    return () => clearTimeout(timer);
  }, [phase, run, paused, advance]);

  useEffect(() => {
    const node = workspace.current;
    if (!node || (phase !== "verify" && phase !== "links")) return;
    const read = () => setChecks(inspect(node));
    read();
    node.addEventListener("load", read, true);
    node.addEventListener("error", read, true);
    return () => { node.removeEventListener("load", read, true); node.removeEventListener("error", read, true); };
  }, [phase]);

  const detail = (job: Job) => {
    if (!run) return "";
    switch (job) {
      case "layout": return pl ? `Sekcje strony: ${run.sections.length + 1} · siatka ${width} px` : `${run.sections.length + 1} page sections · ${width} px grid`;
      case "copy": return pl ? "Nagłówek H1 i opis usług" : "Page heading and service introduction";
      case "media": return pl ? `Portret i realizacje · ${run.mediaCount}/${run.projectCount}` : `Portrait and projects · ${run.mediaCount}/${run.projectCount}`;
      case "sections": return pl ? `Komponenty · ${run.sectionCount}/${run.sections.length}` : `Components · ${run.sectionCount}/${run.sections.length}`;
      case "links": return goal === "work" ? "→ #projects" : "→ #contact";
      case "verify": return checks ? (pl ? `Odnośniki ${checks.connected}/${checks.total} · obrazy ${checks.loaded}/${checks.images}` : `Anchors ${checks.connected}/${checks.total} · images ${checks.loaded}/${checks.images}`) : (pl ? "Odczyt elementów strony…" : "Inspecting the page…");
    }
  };
  return <StudioContext.Provider value={{ run, hydrated, goal, replay: () => start(true, goal) }}>
    <div ref={workspace} className={styles.workspace} data-active={running} data-hydrated={hydrated} data-phase={phase}>
      <div className={styles.bar} data-build-controls>
        <span className={styles.brand}><Workflow size={21} aria-hidden="true"/> Agentic Build</span>
        <button ref={skip} type="button" data-open-home className={styles.skip} onClick={() => finish(true)}>{pl ? "Przejdź do strony" : "Open site"}<ArrowUpRight size={16} aria-hidden="true"/></button>
      </div>
      <aside className={styles.journal} aria-label={pl ? "Przebieg budowy" : "Build session"} data-build-controls>
        <label className={styles.briefGoal}><span className={styles.kicker}>Brief</span>
          <select disabled={!running} aria-label={pl ? "Cel strony" : "Page goal"} value={goal} onChange={event => reviseBrief(event.target.value as Goal)}>
            <option value="quote">{pl ? "Wycena" : "Get a quote"}</option>
            <option value="work">{pl ? "Realizacje" : "Show projects"}</option>
          </select>
        </label>
        <p className={styles.brief}>{goal === "work"
          ? (pl ? "Pokaż realizacje i skieruj odwiedzających do portfolio." : "Show the work and guide visitors to the project portfolio.")
          : (pl ? "Zbuduj stronę z realizacjami i prostą drogą do wyceny." : "Build a portfolio with a clear path to a project quote.")}</p>
        <ol className={styles.tasks}>
          {(run?.plan ?? defaultPlan).map((job, i) => {
            const state = i < (run?.step ?? 0) ? "done" : i === (run?.step ?? 0) ? "active" : "pending";
            const Icon = state === "done" ? Check : jobs[job].icon;
            return <li key={job} className={styles.task} data-state={state} aria-current={state === "active" ? "step" : undefined}>
              <span className={styles.taskIcon}><Icon size={16} aria-hidden="true"/></span>
              <div><strong>{jobs[job][lang]}</strong><small>{state === "pending" ? "" : detail(job)}</small></div>
            </li>;
          })}
        </ol>
        <div className={styles.controls}>
          <button type="button" className={styles.control} disabled={!running} aria-label={paused ? (pl ? "Wznów" : "Resume") : (pl ? "Wstrzymaj" : "Pause")} onClick={() => setPaused(!paused)}>
            {paused ? <Play size={16}/> : <Pause size={16}/>}
          </button>
          <button type="button" className={styles.next} disabled={!running} onClick={advance}>{phase === "verify" ? (pl ? "Gotowe" : "Finish") : (pl ? "Następny krok" : "Next step")}<ArrowRight size={15}/></button>
        </div>
      </aside>
      <div className={styles.canvas}>
        <div className={styles.ruler} aria-hidden="true"><Crosshair size={14}/> bernecki.dev <span>{width ? `${width} px` : "—"}</span></div>
        {hero}
        {run && <div className={styles.sectionMap}>
          <div className={styles.mapLabel}><span>{pl ? "Sekcje strony" : "Page sections"} · {run.sectionCount}/{run.sections.length}</span>
            <strong>{run.sections[run.sectionCount - 1]?.label ?? (pl ? "Plan montażu" : "Assembly plan")}</strong></div>
          <div className={styles.mapTrack} aria-hidden="true">{run.sections.map((section, i) => <i key={i} data-ready={i < run.sectionCount} title={section.label}/>)}</div>
        </div>}
      </div>
    </div>
    {Children.toArray(children).map((child, i) => {
      const section = run?.sections[i];
      return <Fragment key={i}>{section && !section.preserve && i >= run.sectionCount
        ? <div data-build-section-slot={i} aria-hidden="true" style={{ height: section.height }}/>
        : child}</Fragment>;
    })}
  </StudioContext.Provider>;
}
