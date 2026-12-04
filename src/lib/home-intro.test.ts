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
  const dispatch = vi.fn();
  const listeners = new Map<string, () => void>();
  const timers: (() => void)[] = [];
  vm.runInNewContext(homeBuildCrewBootstrap, {
    document: { documentElement: root, head: { appendChild: append }, createElement: () => script },
    location: { pathname, hash }, matchMedia: () => ({ matches: reduce }),
    Element: { prototype: { animate: vi.fn() } }, AbortController, Event,
    addEventListener: (type: string, fn: () => void) => listeners.set(type, fn),
    dispatchEvent: dispatch, window: { BuildCrew: { finish } },
    setTimeout: (callback: () => void) => timers.push(callback), clearTimeout: vi.fn(),
  });
  return { root, script, append, timers, finish, listeners, dispatch };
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

  it("serves the unaltered MIT engine from MartinGeltl21/build-crew at e24196e", () => {
    const source = readFileSync("public/build-crew/build-crew.js");
    expect(createHash("sha256").update(source).digest("hex")).toBe("ccc4d1ea48ef893b2975082ea2a66057ad4483d73588494d3708cd6a339b5d25");
    expect(readFileSync("public/build-crew/LICENSE", "utf8")).toContain("Martin Geltl");
  });

  it("bypasses deep links, reduced motion and non-home routes", () => {
    for (const result of [load("/", "#contact"), load("/en", "", true), load("/en/contact"), load("/kontakt")]) {
      expect(result.append).not.toHaveBeenCalled();
      expect(result.root.dataset.homeIntro).toBeUndefined();
    }
  });

  it("opens the page on an unavailable engine, late hydration or early interaction", () => {
    for (const end of ["network", "timer", "wheel"]) {
      const { script, timers, listeners, root, finish, dispatch } = load();
      if (end === "network") script.onerror();
      if (end === "timer") timers[0]();
      if (end === "wheel") listeners.get("wheel")?.();
      expect(root.dataset.homeIntro).toBe("skip");
      script.onload();
      expect(finish).toHaveBeenCalled();
      expect(dispatch).not.toHaveBeenCalled();
    }
  });
});
