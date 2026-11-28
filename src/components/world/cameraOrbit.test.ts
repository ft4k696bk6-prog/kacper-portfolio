import { describe, expect, it } from "vitest";
import * as T from "three";
import { fullOrbitEye, resizeOrbitDistance } from "./cameraOrbit";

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
