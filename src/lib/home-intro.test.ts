import { readFileSync } from "node:fs";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { homeSwarmBootstrap } from "./home-swarm-bootstrap";

const read = (relativePath: string) => readFileSync(new URL(relativePath, import.meta.url), "utf8");

function simulate({
  pathname = "/", hash = "", reduce = false, store = new Map<string,string>(), denied = false
} = {}) {
  const root: {dataset: {homeIntro?: string, swarmFollow?: string}} = {dataset:{}};
  const timers: (() => void)[] = [];
  const listeners = new Map<string,(event:{type:string,deltaY?:number,key?:string})=>void>();
  vm.runInNewContext(homeSwarmBootstrap, {
    document:{documentElement:root}, location:{pathname,hash}, AbortController,
    addEventListener:(type:string,fn:(event:{type:string,deltaY?:number,key?:string})=>void)=>listeners.set(type,fn),
    matchMedia:() => ({matches:reduce}), setTimeout:(fn:()=>void) => timers.push(fn),
    localStorage:{getItem:(key:string) => {if(denied) throw Error();return store.get(key);},setItem:(key:string,value:string) => store.set(key,value)}
  });
  return {root,store,timers,listeners};
}

describe("homepage swarm bootstrap",() => {
  it("writes the shared browser marker before hydration, including when reloaded mid-build",() => {
    const {root,store} = simulate();
    expect(root.dataset.homeIntro).toBe("armed");
    expect(simulate({store}).root.dataset.homeIntro).toBeUndefined();
    expect(simulate({store,pathname:"/en"}).root.dataset.homeIntro).toBeUndefined();
  });

  it("allows a direct English first visit, bypasses hash links and other routes, and respects reduced motion and blocked storage",() => {
    expect(simulate({pathname:"/en"}).root.dataset.homeIntro).toBe("armed");
    expect(simulate({pathname:"/en",hash:"#contact"}).root.dataset.homeIntro).toBeUndefined();
    expect(simulate({pathname:"/kontakt"}).root.dataset.homeIntro).toBeUndefined();
    expect(simulate({pathname:"/en/contact"}).root.dataset.homeIntro).toBeUndefined();
    expect(simulate({reduce:true}).root.dataset.homeIntro).toBeUndefined();
    expect(simulate({denied:true}).root.dataset.homeIntro).toBeUndefined();
  });

  it("fails open during stalled hydration but never interrupts an active build",() => {
    const {root,timers} = simulate();
    timers[0]();
    expect(root.dataset.homeIntro).toBe("skip");
    const running = simulate();
    running.root.dataset.homeIntro = "running";
    running.timers[0]();
    expect(running.root.dataset.homeIntro).toBe("running");
  });

  it("preserves a visitor scroll gesture even before the app hydrates or scrollY changes", () => {
    const {root,listeners}=simulate();
    listeners.get("wheel")?.({type:"wheel",deltaY:-3});
    expect(root.dataset.swarmFollow).toBe("manual");
    expect(root.dataset.homeIntro).toBe("armed");
    const ignored=simulate();
    ignored.listeners.get("wheel")?.({type:"wheel",deltaY:0});
    ignored.listeners.get("keydown")?.({type:"keydown",key:"A"});
    expect(ignored.root.dataset.swarmFollow).toBeUndefined();
  });

  it("preserves the original layout, stage assets and consent",() => {
    const homepage = read("../components/HomeStudio.tsx");
    const globals = read("../app/globals.css");
    const swarm = read("../components/HomeSwarm.tsx");
    const nav = read("../components/LanguageSwitcher.tsx");
    expect(nav).toContain("data-bernecki-nav-logo");
    expect(nav).toContain('pathname === "/" || pathname === "/en" ? false');
    expect(homepage).toContain("data-home-swarm");
    for (const asset of ["/images/profile-3-cutout.png","/images/projects/starcars-live-current.jpg","/images/projects/isto-live-nov08.jpg","/images/projects/bcrm-admin-dashboard.jpg"]) {
      expect(homepage).toContain(asset);
    }
    expect(globals).toContain('[data-home-swarm]>section:not(#home)');
    expect(globals).toContain('html:is([data-home-intro="armed"],[data-home-intro="running"]) .cookie-consent-banner');
    expect(swarm).toContain('attach("wheel",wheel,');
    expect(swarm).toContain('attach("touchstart",detach,');
    expect(swarm).toContain('attach("scroll",scrollGuard,');
    expect(swarm).not.toContain('preventDefault');
    expect(swarm).not.toContain('style.overflow');
  });
});
