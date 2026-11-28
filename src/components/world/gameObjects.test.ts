import * as T from "three";
import { describe, expect, it, vi } from "vitest";
import { disposeObjects } from "./gameObjects";

describe("disposeObjects", () => {
  it("releases each instance buffer and disposes shared geometry and material once", () => {
    const geometry = new T.BoxGeometry();
    const material = new T.MeshBasicMaterial();
    const trees = new T.InstancedMesh(geometry, material, 10);
    const rocks = new T.InstancedMesh(geometry, material, 5);
    const releaseTrees = vi.fn();
    const releaseRocks = vi.fn();
    const releaseGeometry = vi.fn();
    const releaseMaterial = vi.fn();
    trees.addEventListener("dispose", releaseTrees);
    rocks.addEventListener("dispose", releaseRocks);
    geometry.addEventListener("dispose", releaseGeometry);
    material.addEventListener("dispose", releaseMaterial);

    disposeObjects(new T.Group().add(trees, rocks));

    expect(releaseTrees).toHaveBeenCalledTimes(1);
    expect(releaseRocks).toHaveBeenCalledTimes(1);
    expect(releaseGeometry).toHaveBeenCalledTimes(1);
    expect(releaseMaterial).toHaveBeenCalledTimes(1);
  });
});
