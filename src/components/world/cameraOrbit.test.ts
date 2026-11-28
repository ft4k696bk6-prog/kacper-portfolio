import { describe, expect, it } from "vitest";
import * as T from "three";
import { fullOrbitEye, resizeOrbitDistance, orbitTourStep, orbitTourEye } from "./cameraOrbit";

describe("whole-planet camera", () => {
  it("preserves the viewing direction from all 360 degrees, even behind an off-origin planet", () => {
    const center = new T.Vector3(60, -18, 30);
    for (let i = 0; i < 72; i++) {
      const direction = new T.Vector3(Math.cos(i * Math.PI / 36), .3, Math.sin(i * Math.PI / 36)).normalize();
      const eye = center.clone().addScaledVector(direction, 15);
      const result = fullOrbitEye(eye, center, 45, new T.Vector3(0, 0, 1)).sub(center);
      expect(result.length()).toBeCloseTo(45, 8);
      expect(result.normalize().dot(direction)).toBeCloseTo(1, 8);
    }
  });
  it("uses a safe fallback at the exact planet center", () => {
    const center = new T.Vector3(3, 5, 7);
    expect(fullOrbitEye(center, center, 20, new T.Vector3(0, 0, 1)).toArray()).toEqual([3,5,27]);
  });
  it("preserves distance on equal aspects and scales reversibly on orientation change", () => {
    expect(resizeOrbitDistance(50, 1.5, 1.5, 10, 200)).toBe(50);
    const portrait = resizeOrbitDistance(50, 1.5, .5, 10, 200);
    expect(portrait).toBe(100);
    expect(resizeOrbitDistance(portrait, .5, 1.5, 10, 200)).toBe(50);
    expect(resizeOrbitDistance(100, 1, .2, 10, 150)).toBe(150);
  });
});

describe("360-degree tour", () => {
  it("completes one revolution in 18 seconds independent of frame rate", () => {
    for (const fps of [30, 60, 120]) {
      let angle = 0;
      for (let frame = 0; frame < 18 * fps; frame++) angle = orbitTourStep(angle, 1 / fps);
      expect(angle).toBeCloseTo(Math.PI * 2, 8);
    }
    expect(orbitTourStep(6, 20)).toBe(Math.PI * 2);
  });
  it("orbits an off-origin planet at constant altitude and returns to the original view", () => {
    const center = new T.Vector3(80, 20, -8);
    const start = center.clone().add(new T.Vector3(30, 20, 40));
    for (let i = 0; i <= 36; i++) {
      const eye = orbitTourEye(center, start, i * Math.PI / 18);
      expect(eye.distanceTo(center)).toBeCloseTo(start.distanceTo(center), 8);
      expect(eye.y).toBeCloseTo(start.y, 8);
    }
    expect(orbitTourEye(center, start, Math.PI * 2).distanceTo(start)).toBeLessThan(1e-8);
  });
});
