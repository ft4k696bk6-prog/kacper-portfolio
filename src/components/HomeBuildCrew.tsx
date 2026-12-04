"use client";

import { useEffect, useState } from "react";
import { RotateCcw, SkipForward } from "lucide-react";

declare global {
  interface Window {
    BuildCrew?: { start(): void; finish(): void; isRunning(): boolean };
  }
}

export function HomeBuildCrew({ lang }: { lang: "pl" | "en" }) {
  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let started = false;
    const sync = () => {
      // Upstream keeps an observer for targets below the fold after its cursors exit.
      // At that point the normal consent, assistant and replay controls can return.
      if (started && !window.BuildCrew?.isRunning()) root.dataset.homeIntro = "skip";
      setPlaying(root.dataset.homeIntro === "armed" || root.dataset.homeIntro === "running");
      setAvailable(!reduced.matches && typeof Element.prototype.animate === "function" && (Boolean(window.BuildCrew) || Boolean(location.hash)));
    };
    const start = () => {
      if (!window.BuildCrew || root.dataset.homeIntro !== "armed") { sync(); return; }
      if (location.hash || window.scrollY > 2 || reduced.matches) {
        window.BuildCrew.finish();
        sync();
        return;
      }
      window.BuildCrew.start();
      started = window.BuildCrew.isRunning();
      root.dataset.homeIntro = started ? "running" : "skip";
      sync();
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(start); };
    const preference = () => { if (reduced.matches) window.BuildCrew?.finish(); sync(); };
    const onFocus = (event: FocusEvent) => {
      if (event.target instanceof Element && event.target.closest("[data-build]:not([data-bc-built])")) window.BuildCrew?.finish();
    };
    const bodyChanges = new MutationObserver(sync);
    bodyChanges.observe(document.body, { childList: true });
    window.addEventListener("homecrew:loaded", schedule);
    window.addEventListener("buildcrew:done", sync);
    document.addEventListener("focusin", onFocus);
    reduced.addEventListener("change", preference);
    window.dispatchEvent(new Event("homecrew:prepare"));
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      bodyChanges.disconnect();
      window.removeEventListener("homecrew:loaded", schedule);
      window.removeEventListener("buildcrew:done", sync);
      document.removeEventListener("focusin", onFocus);
      reduced.removeEventListener("change", preference);
      if (started) window.BuildCrew?.finish();
    };
  }, []);

  if (!available) return null;
  const activate = () => {
    if (playing) {
      window.BuildCrew?.finish();
      setPlaying(false);
      return;
    }
    // The upstream demo replays on a fresh document. Remove a previous in-page
    // anchor and start the requested replay at the top even on a short screen.
    history.replaceState(history.state, "", location.pathname + location.search);
    history.scrollRestoration = "manual";
    location.reload();
  };
  return <button type="button" onClick={activate}
    className="mt-2 inline-flex min-h-11 items-center gap-2 text-xs text-white/70 hover:text-white focus-visible:outline">
    {playing ? <SkipForward size={14} aria-hidden="true"/> : <RotateCcw size={14} aria-hidden="true"/>}
    {playing ? (lang === "pl" ? "Pomiń budowę" : "Skip build") : (lang === "pl" ? "Powtórz budowę" : "Replay build")}
  </button>;
}
