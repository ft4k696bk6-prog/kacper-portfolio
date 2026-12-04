"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";

declare global {
  interface Window {
    BuildCrew?: { start(): void; finish(): void; show(element: Element): void; isRunning(): boolean };
  }
}

export function HomeBuildCrew({ lang }: { lang: "pl" | "en" }) {
  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const initialPath = location.pathname;
    let started = false;
    const sync = () => {
      const armed = root.dataset.homeIntro === "armed";
      setPlaying(armed || Boolean(window.BuildCrew?.isRunning()));
      setAvailable(!reduced.matches && typeof Element.prototype.animate === "function");
    };
    const stop = () => { window.dispatchEvent(new Event("homecrew:skip")); };
    const start = () => {
      const crew = window.BuildCrew;
      if (!crew || root.dataset.homeIntro !== "armed") { sync(); return; }
      if (reduced.matches) {
        stop();
        sync();
        return;
      }
      root.dataset.homeIntro = "running";
      crew.start();
      started = crew.isRunning();
      if (!started) stop();
      sync();
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(start); };
    const preference = () => { if (reduced.matches) stop(); sync(); };
    const onFocus = (event: FocusEvent) => {
      if (event.target instanceof Element) window.BuildCrew?.show(event.target);
    };
    const stateChanges = new MutationObserver(sync);
    stateChanges.observe(root, { attributes: true, attributeFilter: ["data-home-intro"] });
    window.addEventListener("homecrew:loaded", schedule);
    window.addEventListener("buildcrew:done", sync);
    document.addEventListener("focusin", onFocus);
    reduced.addEventListener("change", preference);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      stateChanges.disconnect();
      window.removeEventListener("homecrew:loaded", schedule);
      window.removeEventListener("buildcrew:done", sync);
      document.removeEventListener("focusin", onFocus);
      reduced.removeEventListener("change", preference);
      if (started || location.pathname !== initialPath) stop();
    };
  }, []);

  if (!available) return null;
  const replay = () => {
    // The upstream demo replays on a fresh document. Remove a previous in-page
    // anchor and start the requested replay at the top even on a short screen.
    history.replaceState(history.state, "", location.pathname + location.search);
    history.scrollRestoration = "manual";
    location.reload();
  };
  return <button type="button" onClick={replay} disabled={playing}
    className={`mt-2 inline-flex min-h-11 items-center gap-2 text-xs text-white/70 hover:text-white focus-visible:outline${playing ? " invisible" : ""}`}>
    <RotateCcw size={14} aria-hidden="true"/>
    {lang === "pl" ? "Powtórz budowę" : "Replay build"}
  </button>;
}
