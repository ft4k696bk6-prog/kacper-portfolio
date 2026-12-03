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
  setTimeout(() => {
    if (root.dataset.homeIntro === "armed") root.dataset.homeIntro = "skip";
  }, 1600);
})();`;
