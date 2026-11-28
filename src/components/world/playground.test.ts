import { describe,it,expect } from "vitest";
import * as T from "three";
import { gamePalette } from "./gameObjects";
import { constrainToy,makePlayground,toyIds } from "./playground";
describe("interactive playground",()=>{
  it("keeps all draggable items inside the play zone",()=>{
    expect(constrainToy(10,-10)).toEqual({x:1.02,z:-.43});
    expect(constrainToy(-10,10)).toEqual({x:-1.02,z:.43});
  });
  it("creates three distinct toys and preserves a held object's position",()=>{
    const parent=new T.Group();const pad=makePlayground(parent,gamePalette());
    expect(pad.toys.map(t=>t.id)).toEqual([...toyIds]);
    const toy=pad.toys[0];toy.held=true;toy.root.position.y=2;pad.update(.5,true);expect(toy.root.position.y).toBe(2);
    toy.held=false;toy.lift=.34;pad.update(1,true);expect(toy.root.position.y).toBe(toy.home.y);
  });
});