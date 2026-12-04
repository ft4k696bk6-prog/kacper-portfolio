// Runs in the two language layouts before paint. Only homepages load the Build Crew
// engine. The page component starts its one-pass sequence after React hydration.
export const homeBuildCrewBootstrap = `(() => {
  const root = document.documentElement;
  // The head script runs on the initial document. React route changes never arm the crew.
  const navigation = performance.getEntriesByType?.("navigation")[0];
  const type = navigation?.type ?? (performance.navigation?.type === 1 ? "reload" :
    performance.navigation?.type === 2 ? "back_forward" : "navigate");
  const internal = document.referrer && new URL(document.referrer).origin === location.origin;
  let visited = false;
  try {
    visited = sessionStorage.getItem("homecrew:visited") === "1";
    sessionStorage.setItem("homecrew:visited", "1");
  } catch { /* Navigation timing and referrer still work when storage is disabled. */ }

  function prepare() {
    const freshEntry = type === "navigate" && !visited && !internal && !location.hash;
    if (!/^\\/(?:en\\/?)?$/.test(location.pathname) || (!freshEntry && type !== "reload") ||
        root.dataset.homeIntro || matchMedia("(prefers-reduced-motion: reduce)").matches ||
        typeof Element.prototype.animate !== "function") return;
    root.dataset.homeIntro = "armed";
    const script = document.createElement("script");
    script.src = "/build-crew/build-crew.js";
    script.dataset.start = "manual";
    script.dataset.homeCrew = "";

    const listeners = new AbortController();
    const options = {capture: true, passive: true, signal: listeners.signal};
    function ready() {
      root.dataset.homeIntro = "skip";
      clearTimeout(safety);
      listeners.abort();
    }
    function skip() {
      ready();
      window.BuildCrew?.finish();
    }
    const safety = setTimeout(() => {
      if (root.dataset.homeIntro === "armed") skip();
    }, 9000);
    script.onerror = skip;
    script.onload = () => {
      if (root.dataset.homeIntro !== "armed") { window.BuildCrew?.finish(); return; }
      dispatchEvent(new Event("homecrew:loaded"));
    };
    addEventListener("buildcrew:opening-done", () => {
      if (root.dataset.homeIntro === "running") root.dataset.homeIntro = "opening-done";
    }, {...options, once: true});
    addEventListener("buildcrew:done", ready, {signal: listeners.signal, once: true});
    addEventListener("homecrew:skip", skip, options);
    addEventListener("click", event => {
      const button = event.target?.closest?.("[data-home-crew-skip]");
      if (!button) return;
      skip();
      if (event.detail === 0) button.parentElement?.querySelector(".site-nav-cookies")?.focus({preventScroll: true});
    }, options);
    addEventListener("focusin", event => {
      if (root.dataset.homeIntro === "armed" && !event.target?.closest?.(".site-nav")) skip();
    }, options);
    addEventListener("keydown", event => {
      if (event.key === "Escape" || (event.key === "Tab" && root.dataset.homeIntro === "armed")) skip();
    }, options);
    addEventListener("hashchange", () => {
      if (root.dataset.homeIntro === "armed") { skip(); return; }
      const target = document.getElementById(location.hash.slice(1));
      if (target) window.BuildCrew?.show(target);
    }, options);
    addEventListener("pagehide", skip, options);
    document.head.appendChild(script);
  }
  prepare();
})();`;
