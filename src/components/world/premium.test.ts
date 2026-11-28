import { describe, expect, it } from "vitest";
import { canopyGeometry } from "./gameObjects";

describe("sculpted canopy geometry", () => {
  for (const low of [true, false]) {
    it(`keeps radius and normals finite (low=${low})`, () => {
      const geometry = canopyGeometry(.49, low);
      const position = geometry.getAttribute("position");
      const normal = geometry.getAttribute("normal");
      expect(position.count).toBe(normal.count);
      expect(geometry.boundingSphere!.radius).toBeLessThan(.65);
      expect(geometry.boundingSphere!.radius).toBeGreaterThan(.49);
      for (let i = 0; i < normal.count; i++) {
        const length = Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i));
        expect(length).toBeCloseTo(1, 3);
      }
      geometry.dispose();
    });
  }
});
