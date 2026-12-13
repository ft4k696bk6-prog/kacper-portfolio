// Initial HTML only. History navigation inside the shell never arms another crew.
export const portfolioIntro = `(() => {
  const root = document.documentElement;
  try {
    if (location.hash || sessionStorage.getItem('homecrew:visited') ||
        matchMedia('(prefers-reduced-motion: reduce)').matches ||
        typeof Element.prototype.animate !== 'function') return;
    sessionStorage.setItem('homecrew:visited', '1');
    root.dataset.homeIntro = 'armed';
    const cancel = () => {
      root.dataset.homeIntro = 'skip';
      window.BuildCrew?.finish();
      controller.abort();
      clearTimeout(safety);
    };
    const controller = new AbortController();
    const safety = setTimeout(cancel, 9000);
    for (const name of ['pointerdown', 'keydown', 'focusin', 'wheel', 'touchstart',
                        'pagehide', 'popstate', 'homecrew:skip', 'buildcrew:done'])
      window.addEventListener(name, cancel, { capture: true, passive: true, signal: controller.signal });
  } catch { root.dataset.homeIntro = 'skip'; }
})();`
