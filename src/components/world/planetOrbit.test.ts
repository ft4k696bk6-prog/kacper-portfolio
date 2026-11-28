import {describe,it,expect} from "vitest";
import * as T from "three";
import {rotateGlobe,localOrbitClearance,globeDistance} from "./planetOrbit";
import {closestWorld,flightAltitude} from "./spaceFlight";
describe("unrestricted globe orbit",()=>{
it("crosses both poles and returns after a full vertical rotation",()=>{
 const c=new T.Vector3(80,10,5),eye=c.clone().add(new T.Vector3(0,0,50)),up=new T.Vector3(0,1,0),start=eye.clone();
 for(let i=0;i<360;i++){rotateGlobe(eye,c,up,0,Math.PI/180);expect(eye.distanceTo(c)).toBeCloseTo(50,7);expect(up.dot(eye.clone().sub(c).normalize())).toBeCloseTo(0,7);}
 expect(eye.distanceTo(start)).toBeLessThan(1e-6);
});
it("rotates horizontally a complete revolution",()=>{const c=new T.Vector3(5,2,3),eye=c.clone().add(new T.Vector3(0,0,50)),up=new T.Vector3(0,1,0),start=eye.clone();for(let i=0;i<72;i++)rotateGlobe(eye,c,up,Math.PI/36,0);expect(eye.distanceTo(start)).toBeLessThan(1e-6);});
it("only applies local clearance and leaves wider views untouched",()=>{const c=new T.Vector3(0,0,0),eye=new T.Vector3(0,0,90);localOrbitClearance(eye,c,24);expect(eye.z).toBe(90);localOrbitClearance(eye,c,100);expect(eye.z).toBe(100);});
it("fits the full sphere with more distance on narrow viewports",()=>{expect(globeDistance(23,.45,Math.PI/5)).toBeGreaterThan(globeDistance(23,1.8,Math.PI/5));});
});
describe("space flight",()=>{
it("targets only visible worlds and enables entry near the planet",()=>{expect(closestWorld(new T.Vector3(-94,8,flightAltitude),["home","starcars"])).toEqual({target:"starcars",distance:0,canDock:true});expect(closestWorld(new T.Vector3(-94,8,flightAltitude),["home"]).canDock).toBe(false);});
});
