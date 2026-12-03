/** Keep the first paint empty only when this browser explicitly qualifies. */
export const homeSwarmBootstrap = `(() => {
  const root = document.documentElement;
  if (!/^\\/(?:en\\/?)?$/.test(location.pathname) || location.hash ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try {
    const key = "bernecki.home-swarm.r3";
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "seen");
  } catch { return; }
  root.dataset.homeIntro = "armed";
  const early = new AbortController();
  const options = {capture:true, passive:true, signal:early.signal};
  const handOver = (event) => {
    if (root.dataset.homeIntro !== "armed") return;
    if (event.type === "wheel" && !event.deltaY) return;
    if (event.type === "keydown" && !["ArrowDown","ArrowUp","PageDown","PageUp","Home","End"," ","Tab"].includes(event.key)) return;
    root.dataset.swarmFollow = "manual";
    early.abort();
  };
  for (const type of ["wheel","touchstart","keydown","scroll"]) addEventListener(type,handOver,options);
  setTimeout(() => {
    early.abort();
    if (root.dataset.homeIntro === "armed") {
      root.dataset.homeIntro = "skip";
      delete root.dataset.swarmFollow;
    }
  }, 1600);
})();`;
