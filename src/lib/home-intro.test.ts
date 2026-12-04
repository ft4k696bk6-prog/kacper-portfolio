import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { describe, it, expect, vi } from "vitest";
import { homeBuildCrewBootstrap } from "./home-build-crew-bootstrap";

function load(pathname = "/", hash = "", reduce = false) {
  const script = { src: "", dataset: { start: "" }, onload: () => {}, onerror: () => {} };
  const root = { dataset: { homeIntro: undefined as string | undefined } };
  const append = vi.fn();
  const finish = vi.fn();
  const show = vi.fn();
  const destination = {};
  const location = { pathname, hash };
  const dispatch = vi.fn();
  const listeners = new Map<string, () => void>();
  const timers: (() => void)[] = [];
  vm.runInNewContext(homeBuildCrewBootstrap, {
    document: { documentElement: root, head: { appendChild: append }, createElement: () => script,
      getElementById: (id: string) => id === "contact" ? destination : null },
    location, matchMedia: () => ({ matches: reduce }),
    Element: { prototype: { animate: vi.fn() } }, AbortController, Event,
    addEventListener: (type: string, fn: () => void) => listeners.set(type, fn),
    dispatchEvent: dispatch, window: { BuildCrew: { finish, show } },
    setTimeout: (callback: () => void) => timers.push(callback), clearTimeout: vi.fn(),
  });
  return { root, script, append, timers, finish, show, location, destination, listeners, dispatch };
}

describe("upstream Build Crew homepage integration", () => {
  it.each(["/", "/en", "/en/"])("prepares the local engine for hydration on %s", path => {
    const { append, root, script, dispatch } = load(path);
    expect(root.dataset.homeIntro).toBe("armed");
    expect(append).toHaveBeenCalledOnce();
    expect(script.src).toBe("/build-crew/build-crew.js");
    expect(script.dataset.start).toBe("manual");
    script.onload();
    expect(dispatch.mock.calls[0][0].type).toBe("homecrew:loaded");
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
      if (end === "focusin") listeners.get("focusin")?.();
      expect(root.dataset.homeIntro).toBe("skip");
      script.onload();
      expect(finish).toHaveBeenCalled();
      expect(dispatch).not.toHaveBeenCalled();
    }
  });

  it("keeps the crew available when scrolling early or following an in-page link after startup", () => {
    const { listeners, root, location, finish, show, destination } = load();
    for (const gesture of ["wheel", "touchmove"]) listeners.get(gesture)?.();
    expect(root.dataset.homeIntro).toBe("armed");
    root.dataset.homeIntro = "running";
    location.hash = "#contact";
    listeners.get("hashchange")?.();
    expect(show).toHaveBeenCalledWith(destination);
    expect(finish).not.toHaveBeenCalled();
  });
});
