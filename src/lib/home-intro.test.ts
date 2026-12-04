import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { describe, it, expect, vi } from "vitest";
import { homeBuildCrewBootstrap } from "./home-build-crew-bootstrap";

type TestEvent = { key?: string; detail?: number; target?: { closest: () => unknown } };
type Visit = { type?: string; referrer?: string; storage?: Map<string, string>; blocked?: boolean };
function load(pathname = "/", hash = "", reduce = false, visit: Visit = {}) {
  const storage = visit.storage ?? new Map<string, string>();
  const script = { src: "", dataset: { start: "" }, onload: () => {}, onerror: () => {} };
  const root = { dataset: { homeIntro: undefined as string | undefined } };
  const append = vi.fn();
  const finish = vi.fn();
  const show = vi.fn();
  const destination = {};
  const location = { pathname, hash, origin: "https://bernecki.dev" };
  const dispatch = vi.fn();
  const listeners = new Map<string, (event?: TestEvent) => void>();
  const signals = new Map<string, AbortSignal>();
  const timers: (() => void)[] = [];
  vm.runInNewContext(homeBuildCrewBootstrap, {
    document: { referrer: visit.referrer ?? "", documentElement: root, head: { appendChild: append }, createElement: () => script,
      getElementById: (id: string) => id === "contact" ? destination : null },
    URL, location, performance: { getEntriesByType: () => [{ type: visit.type ?? "navigate" }] },
    sessionStorage: {
      getItem: (key: string) => { if (visit.blocked) throw new Error("storage disabled"); return storage.get(key); },
      setItem: (key: string, value: string) => storage.set(key, value),
    },
    matchMedia: () => ({ matches: reduce }),
    Element: { prototype: { animate: vi.fn() } }, AbortController, Event,
    addEventListener: (type: string, fn: (event?: TestEvent) => void, options?: { signal?: AbortSignal }) => {
      listeners.set(type, fn);
      if (options?.signal) signals.set(type, options.signal);
    },
    dispatchEvent: dispatch, window: { BuildCrew: { finish, show } },
    setTimeout: (callback: () => void) => timers.push(callback), clearTimeout: vi.fn(),
  });
  return { root, script, append, timers, finish, show, location, destination, listeners, signals, dispatch };
}

describe("one-pass Build Crew homepage integration", () => {
  it.each(["/", "/en", "/en/"])("prepares the local engine for hydration on %s", path => {
    const { append, root, script, dispatch } = load(path);
    expect(root.dataset.homeIntro).toBe("armed");
    expect(append).toHaveBeenCalledOnce();
    expect(script.src).toBe("/build-crew/build-crew.js");
    expect(script.dataset.start).toBe("manual");
    script.onload();
    expect(dispatch.mock.calls[0][0].type).toBe("homecrew:loaded");
  });

  it("plays on the first direct homepage visit and on each explicit reload", () => {
    const storage = new Map<string, string>();
    expect(load("/", "", false, { storage }).append).toHaveBeenCalledOnce();
    expect(load("/en", "", false, { storage }).append).not.toHaveBeenCalled();
    for (const hash of ["", "#contact"]) {
      expect(load("/en", hash, false, { storage, type: "reload", referrer: "https://bernecki.dev/" }).append).toHaveBeenCalledOnce();
    }
    expect(load("/en", "", true, { type: "reload" }).append).not.toHaveBeenCalled();
  });

  it("keeps the homepage immediately available after other routes, language changes and history traversal", () => {
    const storage = new Map<string, string>();
    load("/kontakt", "", false, { storage });
    expect(load("/", "", false, { storage }).append).not.toHaveBeenCalled();
    expect(load("/", "", false, { type: "back_forward" }).append).not.toHaveBeenCalled();
    expect(load("/en", "", false, { blocked: true, referrer: "https://bernecki.dev/" }).append).not.toHaveBeenCalled();
    expect(load("/", "", false, { blocked: true, type: "reload" }).append).toHaveBeenCalledOnce();
    expect(load("/kontakt").listeners.has("homecrew:prepare")).toBe(false);
  });

  it("activates the header skip control before hydration and preserves keyboard focus", () => {
    const { listeners, root, finish } = load();
    const focus = vi.fn();
    const button = { parentElement: { querySelector: () => ({ focus }) } };
    const target = { closest: () => button };
    listeners.get("focusin")?.({ target });
    expect(root.dataset.homeIntro).toBe("armed");
    listeners.get("click")?.({ target, detail: 0 });
    expect(root.dataset.homeIntro).toBe("skip");
    expect(finish).toHaveBeenCalledOnce();
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it("preserves the upstream cursor and frame design from e24196e", () => {
    const source = readFileSync("public/build-crew/build-crew.js", "utf8");
    const overlay = source.slice(source.indexOf("  const OVERLAY_CSS ="), source.indexOf("  // ------------------------------------------------------------ the build"));
    expect(createHash("sha256").update(overlay).digest("hex")).toBe("82ed710e99160d03aed26bef1645f1da852d81cf24179a3920e1480ede1551c2");
    expect(readFileSync("public/build-crew/LICENSE", "utf8")).toContain("Martin Geltl");
  });

  it("bypasses deep links, reduced motion and non-home routes", () => {
    for (const result of [load("/", "#contact"), load("/en", "", true), load("/en/contact"), load("/kontakt")]) {
      expect(result.append).not.toHaveBeenCalled();
      expect(result.root.dataset.homeIntro).toBeUndefined();
    }
  });

  it("opens the page on an unavailable engine, late hydration or early focus", () => {
    for (const end of ["network", "timer", "focusin"]) {
      const { script, timers, listeners, root, finish, dispatch } = load();
      if (end === "network") script.onerror();
      if (end === "timer") timers[0]();
      if (end === "focusin") listeners.get("focusin")?.({});
      expect(root.dataset.homeIntro).toBe("skip");
      script.onload();
      expect(finish).toHaveBeenCalled();
      expect(dispatch).not.toHaveBeenCalled();
    }
  });

  it("lets wheel and touch input remain native while the crew prepares and runs", () => {
    const { listeners, root, finish } = load();
    for (const gesture of ["wheel", "touchmove", "scroll"]) expect(listeners.has(gesture)).toBe(false);
    expect(root.dataset.homeIntro).toBe("armed");
    expect(finish).not.toHaveBeenCalled();
  });

  it("opens the banner after the hero and keeps navigation and skip listeners alive until completion", () => {
    const { listeners, signals, root, location, finish, show, destination } = load();
    root.dataset.homeIntro = "running";
    listeners.get("buildcrew:opening-done")?.();
    expect(root.dataset.homeIntro).toBe("opening-done");
    expect(signals.get("homecrew:skip")?.aborted).toBe(false);
    location.hash = "#contact";
    listeners.get("hashchange")?.();
    expect(show).toHaveBeenCalledWith(destination);
    expect(finish).not.toHaveBeenCalled();
    listeners.get("buildcrew:done")?.();
    expect(root.dataset.homeIntro).toBe("skip");
    expect(signals.get("homecrew:skip")?.aborted).toBe(true);
  });

  it.each(["homecrew:skip", "keydown"])("can still finish the page after the hero via %s", event => {
    const { listeners, root, finish } = load();
    root.dataset.homeIntro = "running";
    listeners.get("buildcrew:opening-done")?.();
    listeners.get(event)?.({ key: "Escape" });
    expect(root.dataset.homeIntro).toBe("skip");
    expect(finish).toHaveBeenCalledOnce();
  });

});
