// A short, fixed-layout decoding effect. The real text stays in the server-rendered H1.
export const HERO_SCRAMBLE_MS = 850;
const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const lower = "abcdefghijklmnopqrstuvwxyz0123456789";

export function decodedGlyph(char: string, index: number, total: number, progress: number, tick: number) {
  if (!/[\p{L}\p{N}]/u.test(char) || progress >= 1) return char;
  const threshold = 0.12 + 0.8 * (index / Math.max(1, total - 1));
  if (progress >= threshold) return char;
  const pool = char === char.toUpperCase() ? upper : lower;
  return pool[((index * 19 + tick * 11 + (char.codePointAt(0) ?? 0)) % pool.length + pool.length) % pool.length];
}

export function playHeroScramble(heading: HTMLElement, onDone: () => void): () => void {
  const lines = Array.from(heading.querySelectorAll<HTMLElement>(":scope > span"));
  const origin = heading.getBoundingClientRect();
  const overlay = document.createElement("span");
  overlay.dataset.scrambleOverlay = "";
  overlay.setAttribute("aria-hidden", "true");
  const glyphs: { element: HTMLSpanElement; char: string }[] = [];

  // Measure original glyph positions once. No relayout or text reflow during decoding.
  for (const line of lines) {
    const node = line.firstChild;
    if (!node || node.nodeType !== Node.TEXT_NODE) continue;
    const color = getComputedStyle(line).color;
    const range = document.createRange();
    let offset = 0;
    for (const char of Array.from(node.textContent ?? "")) {
      range.setStart(node, offset);
      offset += char.length;
      range.setEnd(node, offset);
      if (/\s/u.test(char)) continue;
      const rect = range.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      const element = document.createElement("span");
      Object.assign(element.style, {
        left: (rect.left - origin.left) + "px",
        top: (rect.top - origin.top) + "px",
        width: rect.width + "px",
        height: rect.height + "px",
        lineHeight: rect.height + "px",
        color,
      });
      element.textContent = char;
      overlay.appendChild(element);
      glyphs.push({ element, char });
    }
  }

  let raf = 0;
  let closed = false;
  let lastTick = -1;
  const started = performance.now();

  function cancel() {
    if (closed) return;
    closed = true;
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", finish);
    window.removeEventListener("homecrew:skip", cancel);
    document.removeEventListener("visibilitychange", onVisibility);
    overlay.remove();
    delete heading.dataset.heroScrambling;
    delete heading.dataset.heroIntroVisible;
  }
  function finish() {
    if (closed) return;
    // Keep the title visible until the crew synchronously takes over.
    try { onDone(); } finally { cancel(); }
  }
  function onVisibility() {
    if (document.hidden) finish();
  }
  function paint(now: number) {
    if (closed) return;
    const progress = Math.min(1, (now - started) / HERO_SCRAMBLE_MS);
    if (progress >= 1) { finish(); return; }
    const tick = Math.floor((now - started) / 34);
    if (tick !== lastTick) {
      lastTick = tick;
      glyphs.forEach(({ element, char }, index) => {
        const next = decodedGlyph(char, index, glyphs.length, progress, tick);
        if (element.textContent !== next) element.textContent = next;
      });
    }
    raf = requestAnimationFrame(paint);
  }
  if (!glyphs.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finish();
    return cancel;
  }
  heading.appendChild(overlay);
  heading.dataset.heroScrambling = "";
  window.addEventListener("resize", finish, { once: true });
  window.addEventListener("homecrew:skip", cancel, { once: true });
  document.addEventListener("visibilitychange", onVisibility);
  paint(started);
  return cancel;
}
