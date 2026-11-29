import { describe, expect, it } from "vitest";
import * as T from "three";
import { gamePalette } from "./gameObjects";
import { makePlayground, toyIds } from "./playground";

function scene() {
  const planet = new T.Group(), district = new T.Group();
  district.position.y = 12;
  planet.add(district);
  return makePlayground(planet, district, gamePalette(), () => 12, [
    { frame: district, x: 0, z: 0 },
    { frame: district, x: 2, z: 0 },
    { frame: district, x: -3, z: 0 },
  ]);
}

describe("surface props", () => {
  it("lifts and moves a held prop without physics overriding the input", () => {
    const play = scene();
    expect(play.toys.map(toy => toy.id)).toEqual([...toyIds]);
    const toy = play.toys[0];
    play.hold(toy);
    play.drag(toy, new T.Vector3(1, 12, 2));
    const position = toy.root.position.clone();
    play.update(.1, true);
    expect(toy.root.position).toEqual(position);
    expect(position.length()).toBeCloseTo(12 + toy.radius + .53);
  });

  it("transfers release momentum and settles at radial altitude after contact", () => {
    const play = scene();
    const [toy, target] = play.toys;
    const original = target.root.position.clone();
    let impacts = 0;
    play.hold(toy);
    play.release(toy, new T.Vector3(5, 0, 0), true);
    for (let i = 0; i < 500; i++) play.update(1 / 60, true, () => impacts++);
    expect(toy.root.position.x).toBeGreaterThan(.8);
    expect(target.root.position.distanceTo(original)).toBeGreaterThan(.2);
    expect(toy.root.position.length()).toBeCloseTo(12 + toy.radius, 3);
    expect(impacts).toBeGreaterThan(0);
  });

  it("places props immediately when reduced motion is active", () => {
    const play = scene();
    const toy = play.toys[0];
    play.hold(toy);
    play.release(toy, new T.Vector3(5, 0, 0), false);
    expect(toy.moving).toBe(false);
    expect(toy.root.position.length()).toBeCloseTo(12 + toy.radius);
  });
});
