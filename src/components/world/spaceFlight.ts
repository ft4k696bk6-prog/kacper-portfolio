import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { box,solid,disposeObjects } from "./gameObjects";
import { planets } from "./planets";
import type { Body } from "./discoveries";
export type SpaceStatus={target:Body|null;distance:number;canDock:boolean};
export const flightAltitude=48;
export function closestWorld(position:T.Vector3,visible:Body[]):SpaceStatus{
  let target:Body|null=null, distance=Infinity;
  for(const id of visible){const p=planets[id],d=Math.max(0,Math.hypot(position.x-p.center[0],position.y-p.center[1])-p.radius);
    if(d<distance){distance=d;target=id;}}
  return {target,distance:Number.isFinite(distance)?Math.round(distance):0,canDock:!!target&&distance<=14};
}
export function makeSpaceFlight(scene:T.Scene,redraw:()=>void){
  const root=new T.Group();root.visible=false;scene.add(root);
  const model=new T.Group();root.add(model);
  const metal=new T.MeshStandardMaterial({color:0xc9dcec,roughness:.36,metalness:.4});
  const dark=new T.MeshStandardMaterial({color:0x27405b,roughness:.5});
  const glow=new T.MeshBasicMaterial({color:0x94f8d3});
  const fallback=new T.Group();
  fallback.add(box(3,5.5,1.3,metal,0,0,0,.4),box(8,2,.75,dark,0,-.8,0,.3),box(1.7,2.4,.95,glow,0,1.2,.7,.25));
  model.add(fallback);
  const ring=solid(new T.TorusGeometry(5.3,.12,8,48),new T.MeshBasicMaterial({color:0xb4fce4,transparent:true,opacity:.65}));root.add(ring);
  let disposed=false;
  void new GLTFLoader().loadAsync("/models/universe/kenney/craft-speederc.glb").then(({scene:asset})=>{
    if(disposed){disposeObjects(asset);return;}
    const b=new T.Box3().setFromObject(asset),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());
    const scale=8/Math.max(size.x,size.y,size.z,.01);
    asset.scale.multiplyScalar(scale);asset.position.copy(center.multiplyScalar(-scale));
    const orient=new T.Group();orient.rotation.x=Math.PI/2;orient.add(asset);model.add(orient);
    fallback.visible=false;redraw();
  }).catch(()=>{});
  const velocity=new T.Vector2(),input=new T.Vector2(),aim=new T.Vector3(),eye=new T.Vector3();
  let active=false,boost=false,heading=0;
  function start(origin:Body|null){
    const p=origin?planets[origin]:null;
    root.position.set(p?p.center[0]+p.radius+17:0,p?p.center[1]:0,flightAltitude);
    velocity.set(0,0);input.set(0,0);boost=false;heading=0;root.visible=active=true;
  }
  function stop(){active=false;root.visible=false;input.set(0,0);velocity.set(0,0);}
  function tick(dt:number,camera:T.PerspectiveCamera,snap=false){
    if(!active)return;
    const desired=input.clone();if(desired.length()>1)desired.normalize();
    velocity.lerp(desired.multiplyScalar(boost?65:34),1-Math.exp(-dt*5));
    root.position.x=T.MathUtils.clamp(root.position.x+velocity.x*dt,-161,161);
    root.position.y=T.MathUtils.clamp(root.position.y+velocity.y*dt,-106,106);
    if(velocity.lengthSq()>.1){
      const next=Math.atan2(-velocity.x,velocity.y);
      heading+=Math.atan2(Math.sin(next-heading),Math.cos(next-heading))*(1-Math.exp(-dt*8));
    }
    model.rotation.z=heading;
    aim.set(root.position.x,root.position.y,0);
    eye.copy(aim).add(new T.Vector3(0,0,Math.max(285,115/Math.max(.32,camera.aspect)/Math.tan(T.MathUtils.degToRad(camera.fov/2)))));
    camera.position.lerp(eye,snap?1:1-Math.exp(-dt*6));camera.up.set(0,1,0);camera.lookAt(aim);
  }
  return {get active(){return active;},start,stop,tick,input(x:number,y:number,fast=false){input.set(T.MathUtils.clamp(x,-1,1),T.MathUtils.clamp(y,-1,1));boost=fast;},
    status(visible:Body[]){return closestWorld(root.position,visible);},get aim(){return aim;},dispose(){disposed=true;root.removeFromParent();disposeObjects(root);}};
}
