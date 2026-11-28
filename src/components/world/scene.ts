import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { gsap } from "gsap";
import { projects, zones, type Zone, type StopId } from "./content";
import { buildModel, type Hit } from "./model";
import { loadLighting } from "./lighting";
import { globeDirection, loadPlanet, type SurfaceStop } from "./globe";
import { shapeTerrain, surfaceRadius, terrainFinish } from "./terrain";
import { createPlay, type Beacon } from "./play";
import { makeUniverse } from "./universe";
import { clearancePose, flightPath, safeDirection, spheres, systemAxis } from "./cameraFlight";
import { isSecretBody, planets, systemDistance, visibleBodies } from "./planets";
import { fullOrbitEye, resizeOrbitDistance, orbitTourEye, orbitTourStep } from "./cameraOrbit";
import { constrainToy, toyIds, type Toy, type ToyId } from "./playground";
import type { ActionPrompt } from "./actionPrompt";
import { makeExplorer, type ExplorerStatus } from "./explorer";
import { frontNormal } from "./planetSurface";
import { rotateGlobe, localOrbitClearance, globeDistance } from "./planetOrbit";
import { makeSpaceFlight, type SpaceStatus } from "./spaceFlight";
import type { Body, CameraMode, Destination, FindId } from "./discoveries";
import type { ProjectScene } from "./planetScene";
import { observatoryDirection } from "./worldLife";
import { planetLod } from "./planetLod";

type View = { zone: Zone | null; project: number | null };
type Callbacks = {
  marker: (id: StopId, x: number, y: number, visible: boolean) => void;
  select: (hit: Hit) => void;
  lost: () => void;
  rendered: () => void;
  found: (id: FindId) => void;
  beacon: (id: Beacon, x: number, y: number, visible: boolean) => void;
  planet: (id: Body, x: number, y: number, visible: boolean) => void;
  atlasFocus: (id: Body | null) => void;
  flightProgress: (progress: number) => void;
  orbitTour: (active: boolean) => void;
  toyMarker: (id: ToyId, x: number, y: number, visible: boolean) => void;
  toyPlayed: (id: ToyId) => void;
  grabbing: (active: boolean) => void;
  actionPrompt: (prompt: ActionPrompt | null) => void;
  explorerMode: (active:boolean)=>void;
  explorerStatus: (status:ExplorerStatus)=>void;
  spaceStatus: (status:SpaceStatus)=>void;
  signalCollected: (complete:boolean)=>void;
  arrived: (body: Destination) => void;
  traveling: (body: Destination | null, keepPanel?: boolean) => void;
  moonRevealed: () => void;
  interrupted: (previous: View, failed: boolean) => void;
};
type Pose = { target: T.Vector3; eye: T.Vector3 };
const homeOrbit = globeDirection(-25, -4);
const heading = new T.Vector3(.54, .32, .78).normalize();
const fov = T.MathUtils.degToRad(36) / 2;
const origin = new T.Vector3();

export async function createWorld(host: HTMLElement, callbacks: Callbacks, signal: AbortSignal) {
  const compact = host.clientWidth < 590 || window.matchMedia("(pointer: coarse)").matches;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.createElement("canvas");
  const options: WebGLContextAttributes = { alpha: true, antialias: false, powerPreference: "high-performance" };
  const gl = canvas.getContext("webgl2", options);
  if (!(gl instanceof WebGL2RenderingContext)) throw new Error("WebGL 2 is unavailable");
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const software = !!info && /swiftshader|llvmpipe|softpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
  const low = compact || software;
  const environment = low ? null : await loadLighting(signal).catch(() => null);
  if (signal.aborted) { environment?.dispose(); signal.throwIfAborted(); }
  const renderer = new T.WebGLRenderer({ ...options, canvas, context: gl });
  renderer.setClearColor(0x181b28, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.renderer = software ? "software" : "hardware";
  host.appendChild(canvas);
  const scene = new T.Scene();
  scene.environment = environment;
  scene.environmentIntensity = .72;
  const camera = new T.PerspectiveCamera(36, 1, .20, 2300);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = false;
  controls.enableZoom = true;
  controls.zoomSpeed = .79;
  controls.rotateSpeed = .86;
  controls.autoRotateSpeed = .45;
  controls.enableRotate = true;
  controls.enableDamping = !motion.matches;
  controls.dampingFactor = software ? .18 : .095;
  controls.mouseButtons = { LEFT: T.MOUSE.ROTATE, MIDDLE: T.MOUSE.DOLLY, RIGHT: T.MOUSE.ROTATE };
  controls.touches = { ONE: T.TOUCH.ROTATE, TWO: T.TOUCH.DOLLY_ROTATE };
  const ambient = new T.HemisphereLight(0xe4f0ff, 0x48576c, 1.02);
  const sun = new T.DirectionalLight(0xfff0de, 2.65);
  const fill = new T.DirectionalLight(0xa6c8ff, .74);
  sun.position.set(38, 49, 44);
  fill.position.set(-15, 17, -31);
  scene.add(ambient, sun, sun.target, fill, fill.target);
  renderer.shadowMap.enabled = !low;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  sun.castShadow = !low;
  sun.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, near: .5, far: 128 });
  sun.shadow.normalBias = .08;
  sun.shadow.bias = -.00015;
  sun.shadow.intensity = .76;

  const planet = loadPlanet(software, low, terrainFinish(low));
  shapeTerrain(planet.sphere);
  const home = buildModel(low, software, new Set<SurfaceStop>(["hq", "studio"]));
  scene.add(planet.group, home.group);
  const universe = makeUniverse(low);
  scene.add(universe.group, universe.stars);
  const play = createPlay(scene, low, {
    found: callbacks.found,
    voyage(destination) { void fly(destination); },
    observatory() { revealMoon(); void fly("system"); },
  });
  const explorer = makeExplorer(scene);
  const space = makeSpaceFlight(scene,redraw);
  let wholePlanet = true;
  const orbitPointers = new Map<number,{x:number;y:number}>();
  function stopSpaceFlight(){
    if(!space.active)return;
    space.stop();setUp(body);setControls(false);callbacks.explorerMode(false);redraw();
  }
  function launchSpace(origin:Body|null){
    stopExplorer();stopOrbitTour();cancelTransition();pausedExplorer=false;
    space.start(origin);controls.enabled=false;space.tick(0,camera,true);controls.target.copy(space.aim);
    callbacks.explorerMode(true);callbacks.spaceStatus(space.status(visibleBodies(moonKnown,unknown,garage)));redraw();
  }
  function startSpaceFlight(){
    if(flying)return;
    if(body)void fly("system",undefined,false,true);
    else if(!space.active)launchSpace(null);
  }
  function dockSpace(){
    if(!space.active)return;
    const status=space.status(visibleBodies(moonKnown,unknown,garage));
    if(status.target&&status.canDock)void fly(status.target);
  }
  function manualOrbit(){return !!body&&wholePlanet&&!explorer.active&&!space.active&&!flying&&!flight&&!grabbed;}
  function orbitDown(event:PointerEvent){
    if(!manualOrbit()||event.button!==0)return;
    orbitPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    canvas.setPointerCapture(event.pointerId);
    stopOrbitTour();dragging=true;manualUntil=performance.now()+2500;
  }
  function orbitMove(event:PointerEvent){
    const before=orbitPointers.get(event.pointerId);
    if(!before||!manualOrbit())return;
    const other=[...orbitPointers.entries()].find(([id])=>id!==event.pointerId)?.[1];
    const dx=event.clientX-before.x,dy=event.clientY-before.y;
    orbitPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
    if(other){
      const old=Math.hypot(before.x-other.x,before.y-other.y);
      const next=Math.hypot(event.clientX-other.x,event.clientY-other.y);
      if(old>4&&next>4)zoom(old/next);
      press=undefined;
    }else{
      const scale=2*Math.PI/Math.max(260,Math.min(bounds.x,bounds.y));
      rotateGlobe(camera.position,controls.target,camera.up,-dx*scale,-dy*scale);
      keepOutside();camera.lookAt(controls.target);
      redraw();
    }
  }
  function orbitUp(event:PointerEvent){
    if(!orbitPointers.delete(event.pointerId))return;
    if(!orbitPointers.size)dragging=false;
    manualUntil=performance.now()+2500;
    redraw();
  }
  function orbitWheel(event:WheelEvent){
    if(!manualOrbit())return;
    event.preventDefault();
    zoom(Math.exp(T.MathUtils.clamp(event.deltaY,-180,180)*.0018));
  }
  let lastExplorerReport = 0;
  let pausedExplorer = false;
  function stopExplorer() {
    if(!explorer.active)return;
    explorer.stop(); setUp(body); if(body)setPose(focusOf(body));setControls(false); callbacks.explorerMode(false); redraw();
  }
  function startExplorer() {
    if(!body || flying || isSecretBody(body))return;
    stopSpaceFlight();
    finishGrab(true);stopOrbitTour();cancelTransition();
    mode="explore";poseView={zone:null,project:null};pausedExplorer=false;
    const pad=playground();
    const spawn=pad?pad.root.getWorldPosition(new T.Vector3()).sub(new T.Vector3(...planets[body].center)).normalize():body==="home"?homeOrbit.clone():frontNormal.clone();
    const heading=pad?new T.Vector3(0,0,-1).transformDirection(pad.root.matrixWorld):new T.Vector3(0,0,-1);
    explorer.start(body,spawn,heading);controls.enabled=false;
    explorer.tick(0,camera,body==="home"?play.bounds:detail?.bounds??[],!motion.matches,()=>{},true);
    callbacks.explorerMode(true);callbacks.explorerStatus(explorer.status());redraw();
  }
  const surfaces = new WeakMap<T.Object3D, ReturnType<typeof planetLod>>();
  const homeSurface = [planet.group, home.group, play.homeSurface];
  const bounds = new T.Vector2();
  const measured = new T.Vector2();
  const v = new T.Vector3(), center = new T.Vector3(), projected = new T.Vector3(), radial = new T.Vector3(), offset = new T.Vector3();
  const originRay = new T.Vector2();
  const cast = new T.Raycaster(), sphere = new T.Sphere(), rayPoint = new T.Vector3();
  let body: Body | null = "home";
  let detail: ProjectScene | undefined;
  let mode: CameraMode = "planet";
  let poseView: View = { zone: null, project: null };
  let quality: "auto" | "economy" | "high" = "auto";
  let day: "cycle" | "day" | "night" = "cycle";
  let auto = false;
  let manualUntil = 0;
  let tour: { center: T.Vector3; start: T.Vector3; angle: number } | undefined;
  let fx = true;
  let nearShowroom = false;
  let atlasFocus: Body | null = null;
  let moonKnown = false, unknown = false, garage = false;
  let previous = 0, worldTime = 0, pending = 0, timer = 0, flightToken = 0;
  let engineDpr = 1, fastBudget = !software, slow = 0;
  let started = false, disposed = false, lost = false, dragging = false, ready = false, flying = false;
  let flight: { tween: gsap.core.Tween; start: number; duration: number; progress: number; maxStep: number; finish: () => void } | undefined;
  let action: (() => void) | undefined;
  let previousPrompt: ActionPrompt | null = null;
  function reportAction(prompt: ActionPrompt | null) {
    if (previousPrompt === prompt) return;
    previousPrompt = prompt;
    callbacks.actionPrompt(prompt);
  }
  let press: { x: number; y: number; id: number } | undefined;
  const pointers = new Set<number>();
  let grabbed: { toy: Toy; pointer: number; plane: T.Plane; start: T.Vector3; initial: T.Vector3; x: number; y: number; moved: boolean } | undefined;
  const toyPoint = new T.Vector3(), toyNormal = new T.Vector3(), toyHit = new T.Vector3();
  const toyPlane = new T.Plane();
  function playground() { return body === "home" ? play.playground : body && !isSecretBody(body) ? detail?.playground : undefined; }
  function visibleTree(object: T.Object3D) {
    for (let node: T.Object3D | null = object; node; node = node.parent) if (!node.visible) return false;
    return true;
  }
  function toyAt(event: PointerEvent) {
    if (!body || flying || flight || mode === "photo" || explorer.active || space.active) return undefined;
    setRay(event);
    const pad = playground();
    if (!pad || !visibleTree(pad.root)) return undefined;
    let nearest = Infinity, chosen: Toy | undefined;
    for (const toy of pad.toys) {
      toy.root.getWorldPosition(toyPoint);
      play.bodyFocus(body, center);
      if (toyNormal.copy(toyPoint).sub(center).dot(offset.copy(camera.position).sub(toyPoint)) <= 0) continue;
      const hit = cast.intersectObject(toy.root,true)[0];
      if (hit && hit.distance < nearest) { nearest = hit.distance; chosen = toy; }
    }
    return chosen;
  }
  function tapToy(id: ToyId) {
    const toy = playground()?.toys.find(item => item.id === id);
    if (!toy || flying || flight || mode === "photo") return;
    toy.kick = motion.matches ? 0 : .95;
    toy.root.rotation.y += .65;
    play.sound.play("find");
    callbacks.toyPlayed(id);
    redraw();
  }
  function finishGrab(cancel = false) {
    if (!grabbed) return;
    const {toy,pointer,moved} = grabbed;
    grabbed = undefined;
    toy.held = false;
    toy.lift = cancel ? 0 : .22;
    if (cancel) toy.root.position.y = toy.home.y;
    controls.enabled = !wholePlanet && !space.active && !explorer.active && !flying && !flight;
    if (canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
    canvas.style.cursor = "grab";
    callbacks.grabbing(false);
    if (!cancel) { if (moved) { callbacks.toyPlayed(toy.id); play.sound.play("find"); } else tapToy(toy.id); }
    redraw();
  }
  function grabDown(event: PointerEvent) {
    if (grabbed) { finishGrab(true); return; }
    if (!event.isPrimary || event.button !== 0) return;
    const toy = toyAt(event);
    if (!toy || !toy.root.parent) return;
    const parent = toy.root.parent;
    parent.updateWorldMatrix(true,false);
    toy.root.getWorldPosition(toyPoint);
    toyNormal.set(0,1,0).transformDirection(parent.matrixWorld);
    toyPlane.setFromNormalAndCoplanarPoint(toyNormal,toyPoint);
    if (!cast.ray.intersectPlane(toyPlane,toyHit)) return;
    stopOrbitTour();
    press = undefined;
    manualUntil = performance.now() + 3500;
    controls.enabled = false;
    grabbed = { toy, pointer:event.pointerId, plane:toyPlane.clone(), start:parent.worldToLocal(toyHit.clone()), initial:toy.root.position.clone(), x:event.clientX,y:event.clientY,moved:false };
    toy.held = true; toy.lift = .34; toy.root.position.y = toy.home.y + .34;
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = "grabbing";
    callbacks.grabbing(true);
    event.preventDefault(); event.stopImmediatePropagation();
    redraw();
  }
  function grabMove(event: PointerEvent) {
    const hold = grabbed;
    if (!hold || hold.pointer !== event.pointerId || !hold.toy.root.parent) return;
    if (Math.hypot(event.clientX-hold.x,event.clientY-hold.y)>5) hold.moved = true;
    setRay(event);
    if (cast.ray.intersectPlane(hold.plane,toyHit)) {
      const local = hold.toy.root.parent.worldToLocal(toyHit.clone()).sub(hold.start).add(hold.initial);
      const next = constrainToy(local.x,local.z);
      hold.toy.root.position.set(next.x,hold.toy.home.y+.34,next.z);
    }
    event.preventDefault(); event.stopImmediatePropagation(); redraw();
  }
  function grabUp(event: PointerEvent) {
    if (!grabbed || grabbed.pointer !== event.pointerId) return;
    event.preventDefault(); event.stopImmediatePropagation();
    finishGrab(event.type !== "pointerup");
  }
  function focusPlayground() {
    stopExplorer();
    const pad = playground();
    if (!pad || !body || flying) return;
    finishGrab(true); stopOrbitTour(); cancelTransition();
    mode = "explore";
    poseView = { zone: null, project: null };
    pad.root.getWorldPosition(toyPoint);
    const aim = toyPoint.clone();
    const normal = new T.Vector3(0,1,0).transformDirection(pad.root.matrixWorld);
    const tangent = new T.Vector3(0,0,1).transformDirection(pad.root.matrixWorld);
    const eye = aim.clone().addScaledVector(normal,5.5).addScaledVector(tangent,5);
    setControls(true);
    const startEye = camera.position.clone(), startAim = controls.target.clone();
    controls.enabled = false;
    const end = () => { setPose({target:aim,eye}); setControls(true); keepOutside(); redraw(); };
    transition(760, phase => {
      const pos = startEye.clone().lerp(eye,phase);
      keepOutside(pos);
      setPose({target:startAim.clone().lerp(aim,phase),eye:pos});
    },end);
  }
  let previewPrepared: ProjectScene | undefined;
  let resetArrival: (() => void) | undefined;

  function redraw() {
    if (started && !disposed && !lost && !document.hidden && !pending) pending = requestAnimationFrame(frame);
  }
  function normalOf(id: Body) {
    if (id === "home") return homeOrbit.clone();
    if (id === "moon" || id === "garage") return globeDirection(19, 26);
    if (id === "signal") return globeDirection(17, -28);
    const look = {
      starcars: [.89, .43, .16], reenergy: [.12, .63, .77], "b-crm": [.78, .55, .30],
      ai: [.22, .43, .88], beatmarket: [.85, .23, .47], motomizer: [.77, .32, .34], "isto-kebab": [.25, .65, .73], jalapeno: [.72,.53,.48],
    } as const;
    return new T.Vector3(...look[id]).normalize();
  }
  function focusOf(id: Body, view?: View, prepared = detail): Pose {
    const point = new T.Vector3(...planets[id].center);
    const radius = planets[id].radius;
    const factor = Math.min(camera.aspect, 1);
    if (view?.project !== null && view?.project !== undefined || view?.zone === "lab") {
      if (prepared) {
        const target = prepared.focus.clone();
        const direction = prepared.viewDirection;
        return { target, eye: target.clone().addScaledVector(direction, prepared.viewDistance / Math.max(.72, factor)) };
      }
    }
    if (id === "home" && (view?.zone === "hq" || view?.zone === "studio")) {
      const s = home.sites[view.zone];
      const headquarters = view.zone === "hq";
      const target = headquarters ? new T.Vector3(-.14, 1.80, 2.19) : new T.Vector3(...zones.find(zone => zone.id === view.zone)!.target);
      const direction = s.normal.clone().addScaledVector(s.south, headquarters ? 1.23 : .77).normalize();
      target.applyMatrix4(s.matrix);
      return { target, eye: target.clone().addScaledVector(direction, (headquarters ? 13.4 : 10.8) / Math.max(.62, factor)) };
    }
    const distance = globeDistance(radius,camera.aspect,camera.fov*Math.PI/180);
    const direction = safeDirection(id, normalOf(id), distance);
    return { target: point, eye: point.clone().addScaledVector(direction, distance) };
  }
  function mapPose(width = bounds.x, height = bounds.y): Pose {
    // The camera remains in front of the orbital plane. Narrow screens use depth rather than smaller hit targets.
    const aspect = width / height;
    const portrait = aspect < .77;
    const short = portrait && height < 725;
    const target = new T.Vector3(portrait ? short ? -20 : -7 : 6, 0, 0);
    const span = portrait ? 106 : 153;
    const distance = Math.max(short ? 640 : systemDistance, span / (Math.tan(fov) * Math.min(1, aspect)));
    return { target, eye: target.clone().addScaledVector(systemAxis, distance) };
  }
  function setUp(id: Body | null) {
    if (!id && camera.aspect < .77) camera.up.set(1, 0, 0);
    else camera.up.set(0, 1, 0);
  }
  function setControls(focus: boolean) {
    wholePlanet=!!body&&!focus;
    orbitPointers.clear();
    dragging=false;
    controls.enabled = !flying && !wholePlanet && !explorer.active && !space.active;
    controls.enableDamping = !motion.matches;
    if (body) {
      controls.minAzimuthAngle = -Infinity; controls.maxAzimuthAngle = Infinity;
      controls.minPolarAngle = .012; controls.maxPolarAngle = Math.PI - .012;
      controls.minDistance = focus ? 2.3 : planets[body].radius + 3.5;
      controls.maxDistance = Math.max(planets[body].radius * 8, focusOf(body).target.distanceTo(focusOf(body).eye) * 1.24);
    } else {
      controls.minAzimuthAngle = -.36; controls.maxAzimuthAngle = .36;
      controls.minPolarAngle = 1.24; controls.maxPolarAngle = 1.77;
      controls.minDistance = Math.max(365, mapPose().eye.length() * .79);
      controls.maxDistance = 1800;
    }
  }
  function setPose(pose: Pose) {
    controls.target.copy(pose.target);
    camera.position.copy(pose.eye);
    camera.lookAt(pose.target);
  }
  function keepOutside(eye = camera.position) {
    if (!body) { clearancePose(eye, null); return; }
    if (!eye.lengthSq()) eye.copy(heading);
    play.bodyFocus(body, center);
    radial.copy(eye).sub(center).normalize();
    const activeBounds = body === "home" ? play.bounds : detail?.bounds ?? [];
    let minHeight = 1.08;
    for (const patch of activeBounds) if (radial.angleTo(patch.normal) < patch.radius + .02) minHeight = Math.max(minHeight, patch.height + .7);
    if (body === "home") {
      for (const site of [home.sites.hq, home.sites.studio]) if (radial.dot(site.normal) > .985) minHeight = Math.max(minHeight, 5.15);
      minHeight += Math.max(0, surfaceRadius(radial) - planets.home.radius);
    }
    if (isSecretBody(body)) minHeight = 1.85;
    // Other planets are hidden here; they must never push a manual orbit off course.
    if(!flying)localOrbitClearance(eye,center,planets[body].radius+minHeight);
    else clearancePose(eye, body, minHeight);
  }
  function placeLight() {
    play.bodyFocus(body, center);
    sun.position.copy(center).add(new T.Vector3(38, 49, 44));
    fill.position.copy(center).add(new T.Vector3(-15, 17, -31));
    sun.target.position.copy(center);
    fill.target.position.copy(center);
    renderer.shadowMap.needsUpdate = true;
  }
  function show() {
    home.group.visible = planet.group.visible = body === "home";
    if (detail) detail.root.visible = !!body && body !== "home" && !isSecretBody(body);
    play.setBody(body);
    universe.show(body === null || flying, body, moonKnown, unknown, garage);
  }
  function coords(point: T.Vector3 | null, report: (x: number, y: number, on: boolean) => void) {
    if (!point || mode === "photo" || flying) { report(0, 0, false); return; }
    projected.copy(point).project(camera);
    report((projected.x * .5 + .5) * bounds.x, (.5 - projected.y * .5) * bounds.y,
      Math.abs(projected.x) <= .935 && Math.abs(projected.y) <= .91 && Math.abs(projected.z) <= 1);
  }
  function projectMarkers() {
    const pad = playground();
    for (const id of toyIds) {
      const toy = pad?.toys.find(item => item.id === id);
      let anchor: T.Vector3 | null = null;
      if (toy && body && !grabbed && visibleTree(toy.root)) {
        toy.root.getWorldPosition(toyPoint);
        play.bodyFocus(body,center);
        if (toyPoint.distanceTo(camera.position)<19 && toyNormal.copy(toyPoint).sub(center).dot(offset.copy(camera.position).sub(toyPoint))>0) {
          anchor = toyPoint.clone().addScaledVector(toyNormal.normalize(),.86);
        }
      }
      coords(anchor,(x,y,on)=>callbacks.toyMarker(id,x,y,on));
    }
    for (const { key } of spheres) {
      const point = !body && universe.marker(key);
      coords(point || null, (x, y, on) => {
        if (!on && atlasFocus === key) highlightPlanet(null);
        callbacks.planet(key, x, y, on);
      });
    }
    const hq = body === "home" && !poseView.zone ? v.copy(home.avatar.position).add(new T.Vector3(0, 2.3, 0)).applyMatrix4(home.sites.hq.matrix) : null;
    coords(hq && v.dot(camera.position.clone().sub(v)) > 0 ? hq : null, (x, y, on) => callbacks.marker("hq", x, y, on));
    const marker = detail?.marker;
    play.bodyFocus(body, center);
    const front = marker && radial.copy(marker).sub(center).dot(offset.copy(camera.position).sub(marker)) > 0;
    coords(front && !poseView.zone ? marker! : null, (x, y, on) => callbacks.beacon("landmark", x, y, on));
    let nearbyVisible = false;
    let prompt = play.projectBeacons(camera, (id, point) => coords(point, (x, y, on) => {
      if (id === "nearby") nearbyVisible = on;
      callbacks.beacon(id, x, y, on);
    }));
    if (!body) coords(universe.visitor, (x, y, on) => callbacks.beacon("ufo", x, y, on));
    coords(body === "home" && moonKnown ? universe.marker("moon") : null, (x, y, on) => callbacks.beacon("moon", x, y, on));
    // Keep a keyboard equivalent near each project artifact, alongside direct raycast interaction.
    action = undefined;
    if (detail && !flying) {
      let nearest = Infinity, anchor: T.Vector3 | null = null;
      prompt = null;
      for (const item of detail.interactive) {
        if (!visibleTree(item.root)) continue;
        item.root.getWorldPosition(v);
        if (radial.copy(v).sub(center).dot(offset.copy(camera.position).sub(v)) <= 0) continue;
        const distance = v.distanceToSquared(camera.position);
        if (distance > nearest || distance > (wholePlanet ? controls.maxDistance : 23) ** 2) continue;
        projected.copy(v).project(camera);
        if (Math.abs(projected.x) > .80 || Math.abs(projected.y) > .78 || Math.abs(projected.z) > 1) continue;
        nearest = distance;
        anchor = v.clone();
        action = item.action;
        prompt = item.prompt ?? "investigate";
      }
      coords(anchor, (x, y, on) => { nearbyVisible = on; callbacks.beacon("nearby", x, y, on); });
    }
    reportAction(nearbyVisible && !grabbed && !flight ? prompt : null);
  }
  function resize() {
    measured.set(host.clientWidth || 1, host.clientHeight || 1);
    if (bounds.equals(measured)) return;
    const oldAspect = camera.aspect;
    bounds.copy(measured);
    camera.aspect = bounds.x / bounds.y;
    camera.updateProjectionMatrix();
    if (!flight && !flying && !explorer.active && !space.active) {
      if (!ready || !body) {
        setUp(body);
        setPose(body ? focusOf(body) : mapPose());
      } else {
        // Preserve the user's azimuth, elevation and target when the UI changes size.
        offset.copy(camera.position).sub(controls.target);
        const length = resizeOrbitDistance(offset.length(), oldAspect, camera.aspect, controls.minDistance, controls.maxDistance);
        if (offset.lengthSq() > .0001) camera.position.copy(controls.target).add(offset.setLength(length));
        if (tour) {
          const startOffset = tour.start.clone().sub(tour.center);
          startOffset.setLength(resizeOrbitDistance(startOffset.length(), oldAspect, camera.aspect, controls.minDistance, controls.maxDistance));
          tour.start.copy(tour.center).add(startOffset);
        }
        keepOutside();
        camera.lookAt(controls.target);
      }
    }
    redraw();
  }
  function updateShowroom() {
    if (flying || body !== "starcars" || !detail) return;
    // Keep the full cars for close inspection. The orbit uses the batched silhouettes on touch screens.
    const threshold = detail.viewDistance * (nearShowroom ? 1.95 : 1.75);
    const close = !compact || camera.position.distanceToSquared(detail.focus) < threshold ** 2;
    if (close && !nearShowroom) detail.loadCars(() => { renderer.shadowMap.needsUpdate = true; redraw(); });
    nearShowroom = close;
    detail.showCars(close);
  }
  function cullHome(eye: T.Vector3) {
    home.cull(eye);
    play.cullHome(eye);
  }
  function frame(now: number) {
    // Match the drawing buffer and projected labels to the same committed layout.
    resize();
    pending = 0;
    const seconds = previous ? Math.min((now - previous) / 1000, .12) : .016;
    previous = now;
    const animate = !motion.matches;
    const decorated = fx && quality !== "economy";
    if (animate) worldTime += seconds;
    if (flight) {
      const progress = Math.max(0, Math.min(1, (now - flight.start) / flight.duration, flight.progress + flight.maxStep));
      flight.progress = progress;
      if (flying) callbacks.flightProgress(progress);
      flight.tween.progress(progress);
      if (progress === 1) {
        const done = flight.finish;
        flight.tween.kill();
        flight = undefined;
        done();
      }
    }
    if (tour && !flight && animate) {
      tour.angle = orbitTourStep(tour.angle, seconds);
      setPose({ target: tour.center, eye: orbitTourEye(tour.center, tour.start, tour.angle) });
      if (tour.angle >= Math.PI * 2) stopOrbitTour();
    }
    const autoGlobe=auto&&animate&&manualOrbit()&&!tour&&!dragging&&now>=manualUntil;
    if(autoGlobe)rotateGlobe(camera.position,controls.target,camera.up,seconds*.045,0);
    controls.autoRotate = false;
    const orbiting = autoGlobe || (!wholePlanet && !space.active && !explorer.active && !flight && !tour && !grabbed && controls.update(seconds));
    if(space.active&&!flying){
      if(!pausedExplorer){space.tick(seconds,camera);controls.target.copy(space.aim);}
      if(now-lastExplorerReport>120){lastExplorerReport=now;callbacks.spaceStatus(space.status(visibleBodies(moonKnown,unknown,garage)));}
    } else if(explorer.active && !flying) {
      if(!pausedExplorer) explorer.tick(seconds,camera,body==="home"?play.bounds:detail?.bounds??[],animate,()=>{
        play.sound.play("find");callbacks.signalCollected(explorer.status().found===explorer.status().total);
      });
      if(now-lastExplorerReport>120){lastExplorerReport=now;callbacks.explorerStatus(explorer.status());}
    } else if (!flight) { keepOutside(); camera.lookAt(controls.target); }
    if (animate && !flying) detail?.update(worldTime, decorated);
    playground()?.update(seconds,animate);
    universe.update(worldTime, animate);
    play.tick(seconds, animate && !flying, decorated);
    if (body === "home" && animate) {
      const a = worldTime * .39;
      home.avatar.position.x = .10 + Math.sin(a) * 1.73;
      home.avatar.position.z = 3.43 + Math.cos(a) * 1.73;
      home.avatar.rotation.y = Math.atan2(Math.cos(a), -Math.sin(a));
      home.legs.forEach((leg, i) => { leg.rotation.x = Math.sin(worldTime * 6 + i * Math.PI) * .42; });
    }
    const night = body === "beatmarket" || day === "night" ? .72 : day === "day" || !animate ? 0 : T.MathUtils.smoothstep(Math.sin(worldTime * .019 - .9), .34, .98) * .58;
    sun.intensity = 2.65 - night * 1.68;
    sun.color.setRGB(1 - night * .25, .94 - night * .23, .86 + night * .12);
    ambient.intensity = 1.02 - night * .38;
    const moving = space.active || explorer.active || !!flight || !!tour || dragging || !!orbiting;
    if (moving && seconds > .064) slow = Math.min(12, slow + 1);
    else slow = Math.max(0, slow - 1);
    if (slow > 5) fastBudget = false;
    const chart = body === null && !flying;
    const softwareBudget = chart ? 580_000 : moving ? 135_000 : 475_000;
    const budget = software ? softwareBudget : fastBudget && quality !== "economy" ? 1_440_000 : 390_000;
    const ratio = Math.min(devicePixelRatio || 1, quality === "high" ? 1.55 : 1.25, Math.sqrt(budget / (bounds.x * bounds.y)));
    if (Math.abs(ratio - engineDpr) > .018 || canvas.width !== Math.floor(bounds.x * engineDpr) || canvas.height !== Math.floor(bounds.y * engineDpr)) {
      engineDpr = ratio;
      renderer.setDrawingBufferSize(bounds.x, bounds.y, ratio);
    }
    if (body === "home") cullHome(camera.position);
    universe.highlight(atlasFocus, camera.position);
    detail?.cull(camera.position);
    updateShowroom();
    renderer.render(scene, camera);
    projectMarkers();
    if (!ready) {
      ready = true;
      callbacks.rendered();
    }
    if (space.active || explorer.active || flight || tour || orbiting || dragging || controls.autoRotate) redraw();
    else if (animate && !timer) {
      if (!low && quality !== "economy") redraw();
      else timer = window.setTimeout(() => { timer = 0; redraw(); }, software ? 80 : 19);
    }
  }
  function cancelTransition() {
    flight?.tween.kill();
    flight = undefined;
  }
  function clearArrival() {
    resetArrival?.();
    resetArrival = undefined;
  }
  function transition(duration: number, update: (phase: number) => void, finish: () => void, maxStep = 1) {
    if (motion.matches) { update(1); finish(); return; }
    const phase = { p: 0 };
    const tween = gsap.to(phase, { p: 1, paused: true, duration: duration / 1000, ease: "sine.inOut", onUpdate: () => update(phase.p) });
    flight = { tween, start: performance.now(), duration, progress: 0, maxStep, finish };
    redraw();
  }
  function revealMoon() {
    moonKnown = true;
    callbacks.moonRevealed();
    show(); redraw();
  }
  async function fly(destination: Destination, requested?: View, instant = false, pilot = false) {
    const next = destination === "system" ? null : destination;
    if (next === body && !flying) {
      if (requested) focus(requested, instant);
      return;
    }
    stopExplorer();
    stopSpaceFlight();
    finishGrab(true);
    stopOrbitTour();
    const token = ++flightToken;
    highlightPlanet(null);
    cancelTransition();
    clearArrival();
    previewPrepared?.dispose();
    previewPrepared = undefined;
    flying = true;
    controls.enabled = false;
    callbacks.traveling(destination, !!requested);
    const previousBody = body;
    try {
      let prepared: ProjectScene | undefined;
      let arrival: T.Group[] | undefined;
      if (isSecretBody(next)) {
        const satellite = await play.load(next);
        arrival = [satellite.root];
      } else if (next === "home") {
        arrival = homeSurface;
      } else if (next) {
        if (next === body && detail) prepared = detail;
        else {
          const { buildProjectScene } = await import("./planetScene");
          if (disposed || token !== flightToken) return;
          prepared = buildProjectScene(next, low, software, {
            find(id) {
              play.find(id);
              if (id === "gold") garage = true;
            }, alert: play.sound.play, beat: play.sound.beat, portal: play.portal,
          });
          previewPrepared = prepared;
          prepared.root.visible = false;
          scene.add(prepared.root);
        }
        arrival = [prepared.root];
      }
      if (disposed || token !== flightToken) { if (prepared && prepared !== detail) prepared.dispose(); return; }
      // Travel to the full-screen map even when the launch view has a shorter, inset canvas.
      const mapWidth = document.documentElement.clientWidth;
      const mapHeight = window.innerHeight;
      const destinationPose = next ? focusOf(next) : mapPose(mapWidth, mapHeight);
      const follow = flightPath(camera.position, destinationPose.eye, previousBody, next);
      const startingAim = controls.target.clone(), startingUp = camera.up.clone();
      const endingUp = next === null && mapWidth / mapHeight < .77 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0);
      const eye = new T.Vector3(), aim = new T.Vector3();
      const endPoint = play.bodyFocus(next, new T.Vector3());
      universe.show(true, previousBody, moonKnown || next === "moon", unknown || next === "signal", garage || next === "garage");
      play.sound.play("warp");
      function finish() {
        if (token !== flightToken || disposed) return;
        clearArrival();
        resize();
        if (detail && detail !== prepared) detail.dispose();
        if (previousBody !== next && isSecretBody(previousBody)) play.release(previousBody);
        detail = prepared;
        nearShowroom = false;
        previewPrepared = undefined;
        body = next;
        poseView = requested ?? { zone: null, project: null };
        flying = false;
        mode = "planet";
        if (next === "signal") unknown = true;
        if (next === "moon") moonKnown = true;
        show();
        setUp(body);
        setPose(next ? destinationPose : mapPose());
        setControls(false);
        placeLight();
        detail?.loadSurfaces(redraw);
        callbacks.traveling(null);
        callbacks.arrived(destination);
        if(pilot&&!next)launchSpace(previousBody);
        redraw();
      }
      if (instant || motion.matches) { finish(); return; }
      let approach: ((eye: T.Vector3) => void) | undefined;
      if (next && previousBody !== next && arrival) {
        const roots = arrival;
        const root = roots[0];
        const mix = surfaces.get(root) ?? planetLod(roots);
        surfaces.set(root, mix);
        const radius = planets[next].radius;
        const near = Math.max(radius * 6, destinationPose.eye.distanceTo(endPoint) * 1.19);
        const far = near + radius * 10;
        for (const item of roots) renderer.compile(item, camera, scene);
        prepared?.loadSurfaces(redraw);
        resetArrival = () => {
          universe.setDetail(next, 0);
          mix(1);
          for (const item of roots) item.visible = false;
        };
        approach = eye => {
          const distance = eye.distanceTo(endPoint);
          const fraction = 1 - T.MathUtils.smoothstep(distance, near, far);
          const turn = 1 - T.MathUtils.smoothstep(distance, far, far + radius * 12);
          universe.setDetail(next, fraction, turn);
          mix(fraction);
          for (const item of roots) item.visible = fraction > 0;
          if (fraction > 0) {
            if (next === "home") cullHome(eye);
            else prepared?.cull(eye);
          }
        };
      }
      // Leave enough transition frames even after a slow frame or a shader compilation stall.
      transition(next === "signal" ? 2300 : next === null || previousBody === null ? 1770 : 1960, amount => {
        follow.sample(amount, eye);
        approach?.(eye);
        aim.copy(startingAim).lerp(endPoint, T.MathUtils.smoothstep(amount, .13, .63)).lerp(destinationPose.target, T.MathUtils.smoothstep(amount, .65, .98));
        if (eye.distanceToSquared(aim) < .025) aim.z -= .85;
        camera.up.copy(startingUp).lerp(endingUp, T.MathUtils.smoothstep(amount,.33,.85)).normalize();
        setPose({ target: aim, eye });
      }, finish, .085);
    } catch {
      if (disposed || flightToken !== token) return;
      clearArrival(); previewPrepared?.dispose(); previewPrepared = undefined;
      flying = false; show(); setUp(body);setPose(body?focusOf(body):mapPose());setControls(false); callbacks.traveling(null); callbacks.interrupted(poseView, true); redraw();
    }
  }
  function stopFlight() {
    const interrupted = flying;
    flightToken++;
    cancelTransition();
    clearArrival();
    previewPrepared?.dispose(); previewPrepared = undefined;
    flying = false;
    if (disposed) return;
    show();
    setUp(body);
    setPose(body ? focusOf(body) : mapPose());
    setControls(false);
    callbacks.traveling(null);
    if (interrupted) callbacks.interrupted(poseView, false);
    redraw();
  }
  function focus(view: View, instant: boolean) {
    stopExplorer();
    stopSpaceFlight();
    finishGrab(true);
    stopOrbitTour();
    poseView = view;
    if (!body || view.zone === "contact" || view.zone === "gallery" && view.project === null) { redraw(); return; }
    const next = focusOf(body);
    if(wholePlanet){
      // Opening the portfolio card is not a request to change the user's orbit.
      setControls(false);redraw();return;
    }
    const startEye = camera.position.clone(), startTarget = controls.target.clone();
    const eye = new T.Vector3(), aim = new T.Vector3();
    cancelTransition();
    controls.enabled = false;
    const finish = () => { setUp(body);setPose(next); setControls(false); keepOutside(); redraw(); };
    if (instant || motion.matches) { finish(); return; }
    transition(730, amount => {
      eye.copy(startEye).lerp(next.eye, amount);
      aim.copy(startTarget).lerp(next.target, amount);
      keepOutside(eye);
      setPose({ target: aim, eye });
    }, finish);
  }
  function moveView(view: View, instant = false) {
    stopOrbitTour();
    mode = "planet";
    if (view.zone === "contact" || view.zone === "gallery" && view.project === null) { poseView = view; redraw(); return; }
    const next = view.project !== null ? projects[view.project].id : view.zone === "lab" ? "ai" : view.zone ? "home" : body;
    if (next && next !== body) void fly(next, view, instant);
    else if (!flying) focus(view, instant);
  }
  function inspect() {
    if (detail) callbacks.select(detail.inspect);
    else if (body === "home") callbacks.select({ zone: "hq" });
  }
  function setRay(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    cast.setFromCamera(originRay.set((event.clientX - box.left) * 2 / box.width - 1, 1 - (event.clientY - box.top) * 2 / box.height), camera);
  }
  function raycastPlanet() {
    return cast.intersectObjects(universe.visible(), false)[0]?.object.userData.body as Body | undefined;
  }
  function highlightPlanet(id: Body | null, owner?: Body) {
    if (id && (body || flying || mode === "photo")) return;
    if ((owner && owner !== atlasFocus) || atlasFocus === id) return;
    atlasFocus = id;
    callbacks.atlasFocus(id);
    redraw();
  }
  function pick(event: PointerEvent) {
    setRay(event);
    if (!body) {
      if (universe.hitVisitor(cast)) return encounter;
      const found = raycastPlanet();
      return found ? () => { void fly(found); } : undefined;
    }
    if (body === "home" && moonKnown && universe.marker("moon")) {
      const moon = cast.intersectObjects(universe.visible(), false).find(hit => hit.object.userData.body === "moon");
      if (moon) return () => { void fly("moon"); };
    }
    play.bodyFocus(body, center);
    sphere.set(center, planets[body].radius - .22);
    const surface = cast.ray.intersectSphere(sphere, rayPoint);
    let distance = surface ? cast.ray.origin.distanceTo(surface) + .20 : Infinity;
    const building = cast.intersectObjects(body === "home" ? home.hits : detail?.hits ?? [], false)[0];
    let resolved: (() => void) | undefined;
    if (building && building.distance <= distance) {
      distance = building.distance + .05;
      resolved = () => callbacks.select(building.object.userData.hit);
    }
    if (detail) {
      for (const item of detail.interactive) {
        const mesh = cast.intersectObject(item.root, true).find(hit => hit.object.visible);
        if (mesh && mesh.distance < distance) { resolved = item.action; distance = mesh.distance; }
      }
    }
    return play.pick(cast, distance) ?? resolved;
  }
  function down(event: PointerEvent) {
    stopOrbitTour();
    manualUntil = performance.now() + 2500;
    pointers.add(event.pointerId);
    press = pointers.size === 1 && event.isPrimary && event.button === 0 ? { x: event.clientX, y: event.clientY, id: event.pointerId } : undefined;
  }
  function up(event: PointerEvent) {
    pointers.delete(event.pointerId);
    const start = press; press = undefined;
    if (!start || pointers.size || start.id !== event.pointerId || Math.hypot(start.x - event.clientX, start.y - event.clientY) > 7 || flying || flight || mode === "photo") return;
    pick(event)?.(); redraw();
  }
  function encounter() {
    if (!body && universe.visitor) { play.find("ufo"); play.sound.play("ufo"); void fly("signal"); }
    else play.ufo();
    redraw();
  }
  function hover(event: PointerEvent) {
    if (press && press.id === event.pointerId && Math.hypot(press.x - event.clientX, press.y - event.clientY) > 7) press = undefined;
    if (event.pointerType !== "mouse" || event.buttons || flying) return;
    if (!body && mode !== "photo") {
      setRay(event);
      const id = raycastPlanet();
      highlightPlanet(id ?? null);
      canvas.style.cursor = id || universe.hitVisitor(cast) ? "pointer" : "grab";
      return;
    }
    canvas.style.cursor = toyAt(event) ? "grab" : pick(event) ? "pointer" : "grab";
  }
  function startDrag() { stopOrbitTour(); manualUntil = performance.now() + 2500; dragging = true; redraw(); }
  function stopDrag() {
    dragging = false;
    manualUntil = performance.now() + 2500;
    // Releasing a drag or pinch must never launch a different destination.
    redraw();
  }
  function visibility() {
    if (document.hidden) {
      orbitPointers.clear();dragging=false;space.input(0,0);
      finishGrab(true);
      cancelAnimationFrame(pending); pending = 0; window.clearTimeout(timer); timer = 0;
    } else { previous = 0; redraw(); }
  }
  function contextLost(event: Event) {
    event.preventDefault();
    lost = true; callbacks.lost();
  }
  function reduced() {
    controls.enableDamping = !motion.matches;
    if (motion.matches) stopOrbitTour();
    if (motion.matches && flight) { const complete = flight.finish; cancelTransition(); complete(); }
    redraw();
  }
  function zoom(amount: number) {
    if (flying || flight || space.active || explorer.active) return;
    stopOrbitTour();
    manualUntil = performance.now() + 2500;
    offset.copy(camera.position).sub(controls.target);
    const distance = offset.length() * amount;
    camera.position.copy(controls.target).add(offset.setLength(T.MathUtils.clamp(distance, controls.minDistance, controls.maxDistance)));
    redraw();
  }
  function nudge(x: number, y: number) {
    if (flying || flight || space.active || explorer.active) return;
    stopOrbitTour();
    manualUntil = performance.now() + 2500;
    if(manualOrbit()){rotateGlobe(camera.position,controls.target,camera.up,x,y);keepOutside();camera.lookAt(controls.target);redraw();return;}
    offset.copy(camera.position).sub(controls.target);
    const spherical = new T.Spherical().setFromVector3(offset);
    spherical.theta += x;
    spherical.phi = T.MathUtils.clamp(spherical.phi + y, controls.minPolarAngle, controls.maxPolarAngle);
    spherical.theta = T.MathUtils.clamp(spherical.theta, controls.minAzimuthAngle, controls.maxAzimuthAngle);
    spherical.makeSafe();
    camera.position.copy(controls.target).add(offset.setFromSpherical(spherical));
    redraw();
  }
  function stopOrbitTour() {
    if (!tour) return;
    tour = undefined;
    manualUntil = performance.now() + 2500;
    callbacks.orbitTour(false);
    redraw();
  }
  function startOrbitTour() {
    if (!body || flying || motion.matches) return;
    if (tour) { stopOrbitTour(); return; }
    orbitPlanet();
    const center = controls.target.clone();
    const start = camera.position.clone();
    tour = { center, start, angle: 0 };
    callbacks.orbitTour(true);
    redraw();
  }
  function orbitPlanet() {
    if (!body || flying) return;
    stopExplorer();
    stopSpaceFlight();
    stopOrbitTour();
    cancelTransition();
    poseView={zone:null,project:null};
    mode = "explore";
    const target = new T.Vector3(...planets[body].center);
    const distance = focusOf(body).eye.distanceTo(target);
    const eye = fullOrbitEye(camera.position, target, distance, normalOf(body));
    setUp(body);
    setControls(false);
    setPose({ target, eye });
    keepOutside();
    redraw();
  }
  function resetCamera() {
    if (flying) return;
    stopExplorer();stopSpaceFlight();
    stopOrbitTour();
    if (body) {
      cancelTransition();
      setUp(body);
      setControls(false);
      setPose(focusOf(body));
      redraw();
      return;
    }
    cancelTransition();
    setUp(null);
    setPose(mapPose());
    setControls(false);
    redraw();
  }

  const observer = new ResizeObserver(resize);
  const controller = {
    moveView, fly, zoom, nudge, inspect, revealMoon, stopFlight, highlightPlanet, resetCamera, orbitPlanet, startOrbitTour, stopOrbitTour, focusPlayground, tapToy,
    startExplorer, stopExplorer, startSpaceFlight, stopSpaceFlight,dockSpace,
    setExplorerInput(x:number,y:number,fast=false){if(space.active)space.input(x,y,fast);else explorer.input(x,y,fast);redraw();},
    pauseExplorer(value:boolean){pausedExplorer=value;if(value){explorer.input(0,0);space.input(0,0);}redraw();},
    refresh() { resize(); redraw(); },
    setMode(next: CameraMode) {
      const previousMode = mode;
      if(next!=="explore"){stopExplorer();stopSpaceFlight();}
      mode = next;
      if (next !== "explore") stopOrbitTour();
      if (next === "photo") highlightPlanet(null);
      if (next === "explore" && previousMode !== "photo" && previousMode !== "explore") orbitPlanet();
      redraw();
    },
    scan() {
      if (body !== "home" || flying) return;
      stopOrbitTour();
      cancelTransition();
      const start = camera.position.clone();
      const target = origin.clone();
      const goal = observatoryDirection.clone().applyAxisAngle(T.Object3D.DEFAULT_UP, .16);
      const beginning = start.clone().normalize();
      const rotation = new T.Quaternion().setFromUnitVectors(beginning, goal);
      const partial = new T.Quaternion(), eye = new T.Vector3();
      const distance = focusOf("home").eye.length();
      controls.enabled = false;
      transition(710, phase => {
        partial.identity().slerp(rotation, phase);
        eye.copy(beginning).applyQuaternion(partial).multiplyScalar(T.MathUtils.lerp(start.length(), distance, phase));
        keepOutside(eye);
        setPose({ target, eye });
      }, () => {
        setControls(false);
        play.scan();
        redraw();
      });
    },
    setAuto(value: boolean) { auto = value; redraw(); },
    setDay(value: typeof day) { day = value; redraw(); },
    setEffects(value: boolean) { fx = value; if (motion.matches) detail?.update(0, false); redraw(); },
    setQuality(value: typeof quality) { quality = value; fastBudget = !software; redraw(); },
    setSound(value: boolean) { play.sound.setEnabled(value); },
    setFinds(ids: FindId[], moon: boolean, secret: boolean) { play.setFinds(ids); moonKnown = moon; unknown = secret; garage = ids.includes("gold"); show(); redraw(); },
    portal() { play.portal(); redraw(); },
    interact() { if (action) action(); else play.interact(); redraw(); },
    ufo: encounter,
    dispose() {
      disposed = true; stopSpaceFlight();space.dispose();stopExplorer(); explorer.dispose(); finishGrab(true); stopOrbitTour(); stopFlight();
      cancelAnimationFrame(pending); window.clearTimeout(timer);
      observer.disconnect(); controls.dispose(); play.dispose(); detail?.dispose(); universe.dispose(); home.dispose(); planet.dispose();
      document.removeEventListener("visibilitychange", visibility);
      motion.removeEventListener("change", reduced);
      canvas.removeEventListener("webglcontextlost", contextLost);
      sun.shadow.dispose(); environment?.dispose(); renderer.dispose();
      if (!lost) renderer.forceContextLoss();
      canvas.remove();
    },
  };
  resize();
  setPose(focusOf("home"));
  setControls(false);
  show();
  placeLight();
  try {
    if (gl.getExtension("KHR_parallel_shader_compile")) await renderer.compileAsync(scene, camera);
    else renderer.compile(scene, camera);
    signal.throwIfAborted();
  } catch (error) { controller.dispose(); throw error; }
  started = true;
  controls.addEventListener("change", redraw);
  controls.addEventListener("start", startDrag);
  controls.addEventListener("end", stopDrag);
  canvas.addEventListener("pointerdown", grabDown, true);
  canvas.addEventListener("pointermove", grabMove, true);
  canvas.addEventListener("pointerup", grabUp, true);
  canvas.addEventListener("pointercancel", grabUp, true);
  canvas.addEventListener("lostpointercapture", grabUp, true);
  canvas.addEventListener("pointerdown", orbitDown, true);
  canvas.addEventListener("pointermove", orbitMove, true);
  canvas.addEventListener("pointerup", orbitUp, true);
  canvas.addEventListener("pointercancel", orbitUp, true);
  canvas.addEventListener("lostpointercapture", orbitUp, true);
  canvas.addEventListener("wheel",orbitWheel,{passive:false});
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointermove", hover);
  canvas.addEventListener("pointerleave", () => { if (!document.activeElement?.matches("[data-map-body]")) highlightPlanet(null); });
  canvas.addEventListener("pointercancel", event => { pointers.delete(event.pointerId); press = undefined; });
  canvas.addEventListener("lostpointercapture", event => { pointers.delete(event.pointerId); });
  canvas.addEventListener("wheel", () => { stopOrbitTour(); manualUntil = performance.now() + 2500; }, { passive: true });
  canvas.addEventListener("webglcontextlost", contextLost);
  document.addEventListener("visibilitychange", visibility);
  motion.addEventListener("change", reduced);
  observer.observe(host);
  redraw();
  return controller;
}

export type WorldController = Awaited<ReturnType<typeof createWorld>>;
