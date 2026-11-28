import { describe, expect, it } from "vitest";
import * as T from "three";
import { coastGlobe, rotateGlobe, localOrbitClearance, globeDistance } from "./planetOrbit";
import { closestWorld, makeSpaceFlight, launchPosition } from "./spaceFlight";
import { planets, shipClearance } from "./planets";

describe("unrestricted globe orbit", () => {
  it("crosses both poles and returns after a full vertical rotation", () => {
    const center = new T.Vector3(80, 10, 5);
    const eye = center.clone().add(new T.Vector3(0, 0, 50));
    const up = new T.Vector3(0, 1, 0);
    const start = eye.clone();
    for (let i = 0; i < 360; i++) {
      rotateGlobe(eye, center, up, 0, Math.PI / 180);
      expect(eye.distanceTo(center)).toBeCloseTo(50, 7);
      expect(up.dot(eye.clone().sub(center).normalize())).toBeCloseTo(0, 7);
    }
    expect(eye.distanceTo(start)).toBeLessThan(1e-6);
  });

  it("rotates horizontally a complete revolution", () => {
    const center = new T.Vector3(5, 2, 3);
    const eye = center.clone().add(new T.Vector3(0, 0, 50));
    const up = new T.Vector3(0, 1, 0);
    const start = eye.clone();
    for (let i = 0; i < 72; i++) rotateGlobe(eye, center, up, Math.PI / 36, 0);
    expect(eye.distanceTo(start)).toBeLessThan(1e-6);
  });

  it("allows rolling without moving the eye, then moves in the rolled reference frame", () => {
    const center = new T.Vector3();
    const eye = new T.Vector3(0, 0, 50);
    const up = new T.Vector3(0, 1, 0);
    rotateGlobe(eye, center, up, 0, 0, Math.PI / 2);
    expect(up.distanceTo(new T.Vector3(-1, 0, 0))).toBeLessThan(1e-6);
    expect(eye.toArray()).toEqual([0, 0, 50]);
    rotateGlobe(eye, center, up, 0, Math.PI / 2);
    expect(eye.distanceTo(new T.Vector3(50, 0, 0))).toBeLessThan(1e-6);
  });

  it("coasts the same angular distance at different frame rates", () => {
    for (const rate of [24, 60, 144]) {
      const velocity = new T.Vector3(4.5, .5, 0);
      const sum = new T.Vector3(), step = new T.Vector3();
      for (let i = 0; i < rate * 2; i++) sum.add(coastGlobe(velocity, 1 / rate, step));
      expect(sum.x).toBeCloseTo(.6, 5);
      expect(velocity.length()).toBeLessThan(.00001);
    }
  });

  it("only applies local clearance and leaves wider views alone", () => {
    const center = new T.Vector3();
    const eye = new T.Vector3(0, 0, 90);
    localOrbitClearance(eye, center, 24);
    expect(eye.z).toBe(90);
    localOrbitClearance(eye, center, 100);
    expect(eye.z).toBe(100);
  });

  it("fits the full sphere with more distance on narrow viewports", () => {
    expect(globeDistance(23, .45, Math.PI / 5)).toBeGreaterThan(globeDistance(23, 1.8, Math.PI / 5));
  });
});

describe("space flight", () => {
  it("calculates actual three-dimensional proximity and honors visible destinations only", () => {
    const above = new T.Vector3(-94, 8, 48);
    expect(closestWorld(above, ["home", "starcars"])).toMatchObject({ target: "starcars", distance: 27, canDock: false, depth: -42 });
    expect(closestWorld(new T.Vector3(-94, 10, 32), ["home", "starcars"])).toMatchObject({ target: "starcars", canDock: true });
    expect(closestWorld(above, ["home"], "starcars").target).toBe("home");
    expect(closestWorld(above, ["home", "starcars"], "home").target).toBe("home");
  });

  it("starts outside a planet's docking envelope", () => {
    expect(closestWorld(launchPosition("home"), ["home"])).toMatchObject({ distance: 19, canDock: false });
  });

  it("moves in depth, accelerates under boost, brakes and respects visible surfaces", () => {
    const scene = new T.Scene(), camera = new T.PerspectiveCamera();
    const flight = makeSpaceFlight(scene, () => {});
    flight.start("home");
    const before = flight.position.z;
    flight.input(0, 0, false, -1);
    for (let i = 0; i < 60; i++) flight.tick(1 / 60, camera, ["home"]);
    expect(flight.position.z).toBeLessThan(before - 12);
    expect(flight.position.length()).toBeGreaterThanOrEqual(planets.home.radius + shipClearance);
    const cruising = flight.speed;
    flight.input(1, 0, true);
    for (let i = 0; i < 60; i++) flight.tick(1 / 60, camera, ["home"]);
    expect(flight.speed).toBeGreaterThan(cruising + 20);
    flight.input(0, 0, false, 0, true);
    for (let i = 0; i < 30; i++) flight.tick(1 / 60, camera, ["home"]);
    expect(flight.speed).toBeLessThan(1);
    flight.dispose();
  });
});
