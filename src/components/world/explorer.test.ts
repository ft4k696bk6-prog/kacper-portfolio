import * as T from "three";
import {describe,it,expect} from "vitest";
import {stepSurface,tangentForward} from "./explorer";
describe("spherical explorer movement",()=>{
it("crosses poles and completes a full lap without losing the tangent frame",()=>{let normal=new T.Vector3(0,1,0),forward=new T.Vector3(0,0,-1);for(let i=0;i<360;i++){({normal,forward}=stepSurface(normal,forward,0,1,Math.PI/180));expect(normal.length()).toBeCloseTo(1,8);expect(forward.dot(normal)).toBeCloseTo(0,8);}expect(normal.distanceTo(new T.Vector3(0,1,0))).toBeLessThan(1e-7);});
it("limits diagonal speed",()=>{const n=new T.Vector3(0,1,0),f=new T.Vector3(0,0,-1);expect(stepSurface(n,f,1,1,.1).normal.angleTo(n)).toBeCloseTo(.1,8);});
it("handles an invalid tangent",()=>{const n=new T.Vector3(0,1,0);expect(tangentForward(n,n).length()).toBeCloseTo(1);});
});