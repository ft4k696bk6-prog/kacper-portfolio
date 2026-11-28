import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { box, solid, disposeObjects, gamePalette } from "./gameObjects";
import { makeCar } from "./vehicle";
import { placeOnLane, type Lane } from "./routes";
import type { Body } from "./discoveries";
import { planets } from "./planets";
import { worldSurface } from "./planetSurface";
import { surfaceRadius } from "./terrain";

export const signalCount = 5;
export type ExplorerStatus = { found: number; total: number; bearing: number; distance: number; vehicle?: "test-drive"; speed?: number };
export type TestDrive = { lane: Lane; distance: number; onLap: () => void };
export function tangentForward(normal:T.Vector3, preferred:T.Vector3) {
  const result=preferred.clone().addScaledVector(normal,-preferred.dot(normal));
  if(result.lengthSq()<1e-8) result.set(Math.abs(normal.x)<.8?1:0,0,Math.abs(normal.x)<.8?0:1).addScaledVector(normal,-(Math.abs(normal.x)<.8?normal.x:normal.z));
  return result.normalize();
}
export function stepSurface(normal:T.Vector3, forward:T.Vector3, x:number,y:number,distance:number) {
  const right=new T.Vector3().crossVectors(forward,normal).normalize();
  const travel=forward.clone().multiplyScalar(y).addScaledVector(right,x);
  const magnitude=Math.min(1,travel.length());
  if(magnitude<1e-6) return {normal:normal.clone(),forward:forward.clone()};
  travel.normalize();
  const angle=distance*magnitude;
  const next=normal.clone().multiplyScalar(Math.cos(angle)).addScaledVector(travel,Math.sin(angle)).normalize();
  const rotation=new T.Quaternion().setFromUnitVectors(normal,next);
  return {normal:next,forward:tangentForward(next,forward.clone().applyQuaternion(rotation))};
}
export function makeExplorer(scene:T.Scene) {
  const root=new T.Group(); root.visible=false; scene.add(root);
  const ship=new T.Group(); root.add(ship);
  const silver=new T.MeshStandardMaterial({color:0xbcc9da,roughness:.35,metalness:.45});
  const dark=new T.MeshStandardMaterial({color:0x182b40,roughness:.56});
  const glass=new T.MeshStandardMaterial({color:0x5ba9ca,metalness:.25,roughness:.2});
  const glow=new T.MeshBasicMaterial({color:0x97f6d5});
  const gold=new T.MeshBasicMaterial({color:0xffe6a3});
  const shadowMat=new T.MeshBasicMaterial({color:0x09111a,transparent:true,opacity:.32,depthWrite:false});
  const shadow=solid(new T.CircleGeometry(.81,32),shadowMat); shadow.rotation.x=-Math.PI/2; root.add(shadow);
  ship.add(box(1.05,.34,1.42,silver,0,.33,0,.16),box(.63,.39,.69,glass,0,.57,-.09,.15),box(.84,.16,.25,dark,0,.24,.63,.07));
  for(const x of [-.67,.67]) {
    ship.add(box(.32,.33,1.10,dark,x,.27,0,.13),box(.20,.12,.84,silver,x,.46,0,.06),
      box(.10,.07,.63,glow,x,.13,0,.025),box(.13,.11,.08,gold,x,.30,-.56,.025));
  }
  ship.add(box(.30,.08,.08,glow,0,.34,-.73,.025));
  const fallbackShip = new T.Group();
  for (const child of [...ship.children]) fallbackShip.add(child);
  ship.add(fallbackShip);
  const testCar = new T.Group();
  const carFallback = makeCar(gamePalette(), true);
  carFallback.root.scale.setScalar(.93);
  testCar.add(carFallback.root);
  testCar.visible = false;
  scene.add(testCar);
  const outpost = new T.Group(); outpost.visible=false; scene.add(outpost);
  const loader = new GLTFLoader();
  let disposed=false;
  async function asset(name:string, target:T.Group, size:number, at:T.Vector3, angle=0) {
    try {
      const loaded=(await loader.loadAsync("/models/universe/kenney/"+name)).scene;
      if(disposed){disposeObjects(loaded);return;}
      const bounds=new T.Box3().setFromObject(loaded);
      const dimensions=bounds.getSize(new T.Vector3()), middle=bounds.getCenter(new T.Vector3());
      const scale=size/Math.max(dimensions.x,dimensions.y,dimensions.z, .001);
      loaded.scale.multiplyScalar(scale);
      loaded.position.set(-middle.x*scale,-bounds.min.y*scale,-middle.z*scale);
      const model=new T.Group();model.add(loaded);model.position.copy(at);model.rotation.y=angle;
      loaded.traverse(object=>{if(object instanceof T.Mesh){object.castShadow=true;object.receiveShadow=true;}});
      target.add(model);
      if(target===ship)fallbackShip.visible=false;
    } catch { /* Local procedural vehicle remains available when the optional model cannot load. */ }
  }
  let requestedSurfaceModels = false;
  function loadSurfaceModels() {
    if (requestedSurfaceModels) return;
    requestedSurfaceModels = true;
    void asset("craft-speederc.glb", ship, 1.8, new T.Vector3(0, .1, 0), Math.PI);
    void asset("hangar-roundglass.glb", outpost, 2.4, new T.Vector3(-3.2, 0, -1.7), .4);
    void asset("satellitedish.glb", outpost, 1.55, new T.Vector3(2.5, 0, -1.9), -.4);
    void asset("astronauta.glb", outpost, .85, new T.Vector3(-1.8, 0, .7), .5);
    void asset("rock-crystals.glb", outpost, 1.1, new T.Vector3(2.9, 0, 1.8));
  }
  let requestedTestCar = false;
  async function loadTestCar() {
    if (requestedTestCar) return;
    requestedTestCar = true;
    try {
      const { MeshoptDecoder } = await import("three/addons/libs/meshopt_decoder.module.js");
      const { scene: model } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync("/images/world/starcars-supercar.glb");
      if (disposed) { disposeObjects(model); return; }
      const bounds = new T.Box3().setFromObject(model);
      const center = bounds.getCenter(new T.Vector3());
      const size = 1.64 / (bounds.max.z - bounds.min.z);
      model.scale.setScalar(size);
      model.position.set(center.x * size, -bounds.min.y * size, center.z * size);
      model.rotation.y = Math.PI;
      model.traverse(node => {
        if (!(node instanceof T.Mesh)) return;
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        for (const material of materials) {
          if (material instanceof T.MeshStandardMaterial && material.name === "paint") material.color.setHex(0xbd312e);
        }
      });
      testCar.add(model);
      carFallback.root.visible = false;
    } catch { requestedTestCar = false; }
  }
  const signals=new T.Group(); scene.add(signals);
  const gemGeometry=new T.OctahedronGeometry(.31,0),ringGeometry=new T.TorusGeometry(.48,.045,8,24);
  const gemMat=new T.MeshStandardMaterial({color:0x9df6cf,emissive:0x49b98e,emissiveIntensity:1.2,roughness:.24,metalness:.16});
  const ringMat=new T.MeshBasicMaterial({color:0xc2ffe8,transparent:true,opacity:.75});
  const signalNodes=Array.from({length:signalCount},()=>{const group=new T.Group(),gem=solid(gemGeometry,gemMat,0,.38),ring=solid(ringGeometry,ringMat,0,.07);ring.rotation.x=-Math.PI/2;group.add(gem,ring);signals.add(group);return {group,gem,normal:new T.Vector3(),taken:false};});
  const saved=new Map<Body,Set<number>>();
  const center=new T.Vector3();
  let body:Body="home", active=false, normal=new T.Vector3(0,1,0),forward=new T.Vector3(0,0,-1),vx=0,vy=0,altitude=1.4,clock=0,found=0;
  let inputX=0,inputY=0,boost=false;
  let testDrive: TestDrive | undefined;
  let carSpeed = 0, carDistance = 0, steering = 0, wheelTravel = 0, lapCompleted = false;
  const basis=new T.Matrix4(),right=new T.Vector3(),targetEye=new T.Vector3(),targetAim=new T.Vector3(),ground=new T.Vector3();
  const ahead = new T.Vector3(), pose = new T.Object3D(), viewUp = new T.Vector3();
  const groundRadius=(n:T.Vector3)=>body==="home"?surfaceRadius(n):worldSurface(body).radius(n);
  function drive(dt: number, camera: T.PerspectiveCamera, animate: boolean, snap: boolean) {
    if (!testDrive) return;
    const maxSpeed = boost ? 10 : 6.7;
    const goal = inputY < 0 ? inputY * 2.45 : inputY * maxSpeed;
    carSpeed = T.MathUtils.damp(carSpeed, goal, inputY * carSpeed < 0 ? 6.2 : inputY ? 2.2 : 3.4, dt);
    steering = T.MathUtils.damp(steering, inputX * .30, 5.1, dt);
    wheelTravel += carSpeed * dt / .22;
    carDistance += carSpeed * dt;
    placeOnLane(pose, testDrive.lane, testDrive.distance + carDistance, basis, normal, ahead, right, steering);
    testCar.position.copy(pose.position).add(center);
    testCar.quaternion.copy(pose.quaternion);
    testCar.rotateY(inputX * .095 * Math.min(1, Math.abs(carSpeed)));
    carFallback.wheels.forEach(wheel => { wheel.rotation.x = wheelTravel; });
    targetEye.copy(testCar.position).addScaledVector(normal, 5.25).addScaledVector(ahead, -6.45);
    targetAim.copy(testCar.position).addScaledVector(ahead, 1.88).addScaledVector(normal, .52);
    const blend = snap || !animate ? 1 : 1 - Math.exp(-dt * 7);
    camera.position.lerp(targetEye, blend);
    viewUp.copy(normal).addScaledVector(ahead, -.15).normalize();
    camera.up.lerp(viewUp, blend).normalize();
    camera.lookAt(targetAim);
    if (!lapCompleted && carDistance >= testDrive.lane.length) {
      lapCompleted = true;
      testDrive.onLap();
    }
  }
  function positionSignals(spawn:T.Vector3) {
    const tangent=tangentForward(spawn,new T.Vector3(0,0,-1));
    const cross=new T.Vector3().crossVectors(tangent,spawn).normalize();
    const seen=saved.get(body)??new Set<number>();saved.set(body,seen);found=seen.size;
    for(let i=0;i<signalCount;i++){
      const angle=[.14,.42,.80,1.42,2.38][i], phase=i*2.399963;
      const item=signalNodes[i];item.normal.copy(spawn).multiplyScalar(Math.cos(angle)).addScaledVector(tangent,Math.sin(angle)*Math.cos(phase)).addScaledVector(cross,Math.sin(angle)*Math.sin(phase)).normalize();
      item.group.position.copy(center).addScaledVector(item.normal,groundRadius(item.normal)+.72);
      item.group.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP,item.normal);
      item.taken=seen.has(i);item.group.visible=!item.taken;
    }
  }
  function status():ExplorerStatus {
    if (testDrive) return { vehicle: "test-drive", speed: Math.round(Math.abs(carSpeed) * 3.6), found: 0, total: 0, bearing: 0, distance: Math.round(Math.max(0, testDrive.lane.length - carDistance)) };
    let closest=Infinity,bearing=0;
    right.crossVectors(forward,normal).normalize();
    for(const item of signalNodes) if(!item.taken){
      const angle=normal.angleTo(item.normal);
      if(angle<closest){closest=angle;const tangent=tangentForward(normal,item.normal);bearing=Math.atan2(tangent.dot(right),tangent.dot(forward));}
    }
    return {found,total:signalCount,bearing,distance:Number.isFinite(closest)?Math.round(closest*planets[body].radius):0};
  }
  function start(next:Body,spawn:T.Vector3,viewForward:T.Vector3, driveMode?: TestDrive){
    body=next;center.fromArray(planets[body].center);normal=spawn.clone().normalize();forward=tangentForward(normal,viewForward);
    vx=vy=inputX=inputY=0;boost=false;altitude=1.4;
    active = true;
    testDrive = driveMode;
    testCar.visible = !!testDrive;
    root.visible = signals.visible = outpost.visible = !testDrive;
    if (testDrive) {
      carSpeed = carDistance = steering = wheelTravel = 0;
      lapCompleted = false;
      void loadTestCar();
      return;
    }
    loadSurfaceModels();
    positionSignals(normal);
    outpost.position.copy(center).addScaledVector(normal,groundRadius(normal)+.15);
    outpost.quaternion.setFromUnitVectors(T.Object3D.DEFAULT_UP,normal);
  }
  function stop(){active=false;testDrive=undefined;testCar.visible=root.visible=signals.visible=outpost.visible=false;vx=vy=inputX=inputY=0;boost=false;}
  function tick(dt:number,camera:T.PerspectiveCamera,obstacles:{normal:T.Vector3;radius:number;height:number}[],animate:boolean,onCollect:()=>void,snap=false){
    if(!active)return;
    if (testDrive) { drive(dt, camera, animate, snap); return; }
    const decay=1-Math.exp(-dt*8),max=boost?10:5.8;
    vx=T.MathUtils.lerp(vx,inputX,decay);vy=T.MathUtils.lerp(vy,inputY,decay);
    const step=stepSurface(normal,forward,vx,vy,dt*max/planets[body].radius);normal=step.normal;forward=step.forward;
    clock+=dt;let clearance=1.05;
    for(const patch of obstacles) if(normal.angleTo(patch.normal)<patch.radius+.035)clearance=Math.max(clearance,patch.height+.65);
    altitude=Math.max(clearance,T.MathUtils.lerp(altitude,clearance,1-Math.exp(-dt*5)));
    ground.copy(center).addScaledVector(normal,groundRadius(normal)+.045);
    root.position.copy(ground);right.crossVectors(forward,normal).normalize();
    basis.makeBasis(right,normal,forward.clone().negate());root.quaternion.setFromRotationMatrix(basis);
    ship.position.y=altitude+(animate?Math.sin(clock*4)*.06:0);
    ship.rotation.y=Math.atan2(-vx,vy||.00001)*Math.min(1,Math.hypot(vx,vy)*2);
    ship.rotation.z=-vx*.16;ship.rotation.x=-vy*.10;
    for(let i=0;i<signalNodes.length;i++){
      const item=signalNodes[i];if(item.taken)continue;
      if(animate){item.gem.rotation.y=clock*1.6+i;item.gem.position.y=.38+Math.sin(clock*3+i)*.12;}
      if(normal.angleTo(item.normal)*planets[body].radius<1.6){
        item.taken=true;item.group.visible=false;saved.get(body)?.add(i);found++;onCollect();
      }
    }
    const position=root.position.clone().addScaledVector(normal,altitude);
    targetEye.copy(position).addScaledVector(normal,20).addScaledVector(forward,-19);
    targetAim.copy(position).addScaledVector(forward,3.8);
    const blend=snap||!animate?1:1-Math.exp(-dt*7);
    camera.position.lerp(targetEye,blend);camera.up.lerp(normal,blend).normalize();camera.lookAt(targetAim);
  }
  signals.visible=false;
  return {get active(){return active;},get testDriving(){return testDrive !== undefined;},start,stop,tick,status,input(x:number,y:number,fast=false){inputX=T.MathUtils.clamp(x,-1,1);inputY=T.MathUtils.clamp(y,-1,1);boost=fast;},dispose(){disposed=true;root.removeFromParent();signals.removeFromParent();outpost.removeFromParent();testCar.removeFromParent();disposeObjects(testCar);disposeObjects(root);disposeObjects(signals);disposeObjects(outpost);}};
}
