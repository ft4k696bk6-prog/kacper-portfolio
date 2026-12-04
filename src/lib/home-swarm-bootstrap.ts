/** The server delivers the complete site. Arm the studio only for an eligible first visit. */
export const homeSwarmBootstrap = `(() => {
  const root = document.documentElement;
  if (!/^\\/(?:en\\/?)?$/.test(location.pathname) || location.hash ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    const key = "bernecki.home-build.r4";
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "seen");
  } catch { return; }
  root.dataset.homeIntro = "armed";
  const early = new AbortController();
  const options = {capture:true, passive:true, signal:early.signal};
  const handOver = (event) => {
    if (root.dataset.homeIntro !== "armed") return;
    if (event.type === "wheel" && !event.deltaY) return;
    if (event.type === "keydown" && !["Escape","ArrowDown","ArrowUp","PageDown","PageUp","Home","End"," ","Tab"].includes(event.key)) return;
    root.dataset.homeIntro = "skip";
    early.abort();
  };
  addEventListener("click", event => {
    if (event.target?.closest?.("[data-open-home]")) handOver(event);
  }, options);
  for (const type of ["wheel","touchmove","keydown","scroll"]) addEventListener(type,handOver,options);
  const failOpen = () => {
    early.abort();
    if (root.dataset.homeIntro === "armed") root.dataset.homeIntro = "skip";
  };
  // Give React its hydration window after the page is parsed. Large, bilingual
  // homepages can spend the entire old timeout receiving HTML and CSS.
  const loading = document.readyState === "loading";
  let guard = setTimeout(failOpen, loading ? 8000 : 3000);
  if (loading) addEventListener("DOMContentLoaded", () => {
    clearTimeout(guard);
    guard = setTimeout(failOpen, 3000);
  }, {once: true, signal: early.signal});
})();`;
