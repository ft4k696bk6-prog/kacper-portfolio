import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { gsap } from "gsap";
import { projects, zones, type Zone, type StopId } from "./content";
import { buildModel, type Hit } from "./model";
import { loadLighting } from "./lighting";
import { createPlanetWeather } from "./planetFinish";
import { globeDirection, loadPlanet, type SurfaceStop } from "./globe";
import { shapeTerrain, surfaceRadius, terrainFinish } from "./terrain";
import { createPlay, type Beacon } from "./play";
import { makeUniverse } from "./universe";
import { clearancePose, flightPath, pathClear, safeDirection, spheres, systemAxis } from "./cameraFlight";
import { isSecretBody, planets, systemDistance, visibleBodies } from "./planets";
import { fullOrbitEye, resizeOrbitDistance, orbitTourEye, orbitTourStep } from "./cameraOrbit";
import { toyIds, type Playground, type Toy, type ToyId } from "./playground";
import type { ActionPrompt, SurfaceNotice } from "./actionPrompt";
import { makeExplorer, type ExplorerStatus, type TestDrive } from "./explorer";
import { frontNormal } from "./planetSurface";
import { rotateGlobe, coastGlobe, localOrbitClearance, globeDistance } from "./planetOrbit";
import { makeSpaceFlight, launchPosition, pilotPose, type SpaceStatus } from "./spaceFlight";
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
  surfaceNotice: (notice: SurfaceNotice) => void;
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
type CameraPose = Pose & { up: T.Vector3 };
type SavedOrbit = { eye: T.Vector3; up: T.Vector3; aspect: number };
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
  signal.throwIfAborted();
  const renderer = new T.WebGLRenderer({ ...options, canvas, context: gl });
  renderer.setClearColor(0x181b28, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  canvas.setAttribute("aria-hidden", "true");
  canvas.dataset.renderer = software ? "software" : "hardware";
  host.appendChild(canvas);
  const scene = new T.Scene();
  scene.environmentIntensity = .72;
  const camera = new T.PerspectiveCamera(36, 1, .20, 2300);
  const stageLayout = host.closest("[data-opening]");
  const filmShift = new T.Vector2();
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

  const weather = createPlanetWeather(redraw);
  const planet = loadPlanet(software, low, terrainFinish(low, weather));
  shapeTerrain(planet.sphere);
  const home = buildModel(low, software, new Set<SurfaceStop>(["hq", "studio"]));
  scene.add(planet.group, home.group);
  const universe = makeUniverse(low, redraw);
  scene.add(universe.group, universe.stars);
  const play = createPlay(scene, low, {
    found: callbacks.found,
    notice: callbacks.surfaceNotice,
    voyage(destination) { void fly(destination); },
    observatory() { revealMoon(); void fly("system"); },
  });
  const explorer = makeExplorer(scene);
  const space = makeSpaceFlight(scene,redraw);
  let wholePlanet = true;
  const orbitPointers = new Map<number, { x: number; y: number; time: number }>();
  const orbitVelocity = new T.Vector3(), orbitStep = new T.Vector3();
  const savedOrbits = new Map<Body, SavedOrbit>();
  let lastOrbitMove = 0;
  function visibleWorlds() { return visibleBodies(moonKnown, unknown, garage); }
  function stopSpaceFlight(restore = true) {
    if (!space.active) return;
    const start = capturePose();
    space.stop();
    callbacks.explorerMode(false);
    if (restore && !body && !flying) {
      const up = camera.aspect < .77 ? new T.Vector3(1, 0, 0) : T.Object3D.DEFAULT_UP;
      controls.enabled = false;
      cancelTransition();
      interpolatePose(start, { ...mapPose(), up }, 800, () => setControls(false));
      return;
    }
    setControls(false);
    redraw();
  }
  function launchSpace(origin: Body | null) {
    stopExplorer(false);
    stopOrbitTour(); cancelTransition();
    space.start(origin);
    controls.enabled = false;
    space.tick(0, camera, visibleWorlds(), true);
    controls.target.copy(space.aim);
    callbacks.explorerMode(true);
    callbacks.spaceStatus(space.status(visibleWorlds()));
    redraw();
  }
  function startSpaceFlight() {
    if (flying || space.active) return;
    if (body) void fly("system", undefined, false, true);
    else {
      const start = capturePose(), end = pilotPose(launchPosition(null), camera);
      controls.enabled = false;
      cancelTransition();
      interpolatePose(start, { ...end, up: T.Object3D.DEFAULT_UP }, 850, () => launchSpace(null));
    }
  }
  function setSpaceTarget(target: Body | null) {
    if (!space.active || flying) return;
    space.setTarget(target);
    callbacks.spaceStatus(space.status(visibleWorlds()));
    redraw();
  }
  function dockSpace() {
    if (!space.active || flying) return;
    const status = space.status(visibleWorlds());
    if (status.target && status.canDock) void fly(status.target);
  }
  function manualOrbit() { return !!body && wholePlanet && !explorer.active && !space.active && !flying && !flight && !grabbed; }
  function orbitDown(event: PointerEvent) {
    if (!manualOrbit() || event.button !== 0 || orbitPointers.size >= 2) return;
    orbitPointers.set(event.pointerId, { x: event.clientX, y: event.clientY, time: event.timeStamp });
    canvas.setPointerCapture(event.pointerId);
    stopOrbitTour();
    orbitVelocity.set(0, 0, 0);
    dragging = true;
    manualUntil = performance.now() + 2500;
  }
  function orbitMove(event: PointerEvent) {
    const before = orbitPointers.get(event.pointerId);
    if (!before || !manualOrbit()) return;
    const [other] = [...orbitPointers.values()].filter(point => point !== before);
    const dx = event.clientX - before.x, dy = event.clientY - before.y;
    orbitPointers.set(event.pointerId, { x: event.clientX, y: event.clientY, time: event.timeStamp });
    const scale = 2 * Math.PI / Math.max(260, Math.min(bounds.x, bounds.y));
    orbitStep.set(-dx * scale, -dy * scale, 0);
    if (other) {
      const ax = before.x - other.x, ay = before.y - other.y;
      const bx = event.clientX - other.x, by = event.clientY - other.y;
      const oldSpan = Math.hypot(ax, ay), nextSpan = Math.hypot(bx, by);
      orbitStep.set(0, 0, 0);
      if (oldSpan > 12 && nextSpan > 12) {
        dolly(oldSpan / nextSpan);
        orbitStep.z = Math.atan2(ay * bx - ax * by, ax * bx + ay * by);
      }
      press = undefined;
    }
    applyOrbit(orbitStep.x, orbitStep.y, orbitStep.z);
    const seconds = T.MathUtils.clamp((event.timeStamp - before.time) / 1000, .008, .06);
    orbitVelocity.lerp(orbitStep.multiplyScalar(.72 / seconds).clampLength(0, 5.8), .58);
    lastOrbitMove = event.timeStamp;
  }
  function orbitUp(event: PointerEvent) {
    if (!orbitPointers.delete(event.pointerId)) return;
    if (event.type !== "pointerup" || orbitPointers.size || event.timeStamp - lastOrbitMove > 95 || motion.matches) orbitVelocity.set(0, 0, 0);
    if (!orbitPointers.size) dragging = false;
    manualUntil = performance.now() + 2500;
    redraw();
  }
  function applyOrbit(yaw: number, pitch: number, roll = 0) {
    rotateGlobe(camera.position, controls.target, camera.up, yaw, pitch, roll);
    keepOutside();
    camera.lookAt(controls.target);
    redraw();
  }
  function orbitWheel(event: WheelEvent) {
    if (!manualOrbit() && !space.active || flying) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? bounds.y : 1;
    zoom(Math.exp(T.MathUtils.clamp(event.deltaY * unit, -180, 180) * .0018));
  }
  let lastExplorerReport = 0;
  let pausedExplorer = false;
  let pauseStarted = 0;
  function stopExplorer(restore = true) {
    if (!explorer.active) return;
    const start = capturePose();
    explorer.stop();
    callbacks.explorerMode(false);
    if (restore && body) {
      toOrbit(start);
      return;
    }
    redraw();
  }
  function startExplorer(testDrive?: TestDrive) {
    if(!body || flying || isSecretBody(body))return;
    rememberOrbit();
    stopSpaceFlight();
    finishGrab(true);stopOrbitTour();cancelTransition();
    mode="explore";poseView={zone:null,project:null};
    const pad=playground();
    const spawn=pad?pad.root.getWorldPosition(new T.Vector3()).sub(new T.Vector3(...planets[body].center)).normalize():body==="home"?homeOrbit.clone():frontNormal.clone();
    const heading=pad?new T.Vector3(0,0,-1).transformDirection(pad.root.matrixWorld):new T.Vector3(0,0,-1);
    const start = capturePose();
    explorer.start(body,spawn,heading,testDrive);controls.enabled=false;
    explorer.tick(0,camera,body==="home"?play.bounds:detail?.bounds??[],!motion.matches,()=>{},true);
    const end = capturePose();
    camera.up.copy(start.up);
    setPose(start);
    interpolatePose(start, end, 920, () => {}, true);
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
  let tour: { center: T.Vector3; start: T.Vector3; up: T.Vector3; angle: number } | undefined;
  let fx = true;
  let nearShowroom = false;
  let atlasFocus: Body | null = null;
  let moonKnown = false, unknown = false, garage = false;
  let previous = 0, worldTime = 0, pending = 0, timer = 0, flightToken = 0;
  let engineDpr = 1;
  let adaptiveScale = 1;
  let performanceWindow = { elapsed: 0, frames: 0 };
  let started = false, disposed = false, lost = false, dragging = false, ready = false, flying = false;
  let flight: { tween: gsap.core.Tween; start: number; duration: number; progress: number; maxStep: number; finish: () => void } | undefined;
  let transitOrigin: (CameraPose & { focus: boolean; piloting: boolean }) | undefined;
  let action: (() => void) | undefined;
  let previousPrompt: ActionPrompt | null = null;
  function reportAction(prompt: ActionPrompt | null) {
    if (previousPrompt === prompt) return;
    previousPrompt = prompt;
    callbacks.actionPrompt(prompt);
  }
  let press: { x: number; y: number; id: number } | undefined;
  const pointers = new Set<number>();
  let grabbed: {
    pad: Playground; toy: Toy; pointer: number; plane: T.Plane; start: T.Vector3; initial: T.Vector3;
    velocity: T.Vector3; last: number; x: number; y: number; moved: boolean;
  } | undefined;
  const toyPoint = new T.Vector3(), toyNormal = new T.Vector3(), toyHit = new T.Vector3(), toyPrevious = new T.Vector3();
  const toyPlane = new T.Plane();
  function playground() { return body === "home" ? play.playground : body && !isSecretBody(body) ? detail?.playground : undefined; }
  function visibleTree(object: T.Object3D) {
    for (let node: T.Object3D | null = object; node; node = node.parent) if (!node.visible) return false;
    return true;
  }
  function toyAt(event: PointerEvent, pad = playground()) {
    if (!pad || !body || flying || flight || mode === "photo" || wholePlanet && !explorer.active || space.active) return undefined;
    setRay(event);
    play.bodyFocus(body, center);
    let nearest = Infinity, chosen: Toy | undefined;
    for (const toy of pad.toys) {
      if (!visibleTree(toy.root)) continue;
      toy.root.getWorldPosition(toyPoint);
      if (toyNormal.copy(toyPoint).sub(center).dot(offset.copy(camera.position).sub(toyPoint)) <= 0) continue;
      const hit = cast.intersectObject(toy.root, true)[0];
      if (hit && hit.distance < nearest) { nearest = hit.distance; chosen = toy; }
    }
    return chosen;
  }
  function tapToy(id: ToyId) {
    const pad = playground();
    const toy = pad?.toys.find(item => item.id === id);
    if (!pad || !toy || flying || flight || mode === "photo") return;
    pad.tap(toy, !motion.matches);
    play.sound.play("find");
    callbacks.toyPlayed(id);
    redraw();
  }
  function finishGrab(cancel = false) {
    if (!grabbed) return;
    const { pad, toy, pointer, moved, velocity, last } = grabbed;
    grabbed = undefined;
    const animate = !motion.matches && !pausedExplorer;
    if (cancel || moved) {
      // A pause before releasing is a drop. A flick carries the prop forward.
      const momentum = cancel ? 0 : Math.max(0, 1 - (performance.now() - last) / 125);
      pad.release(toy, velocity.multiplyScalar(momentum), animate);
      if (!cancel) callbacks.toyPlayed(toy.id);
    } else tapToy(toy.id);
    controls.enabled = !wholePlanet && !space.active && !explorer.active && !flying && !flight;
    if (canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer);
    canvas.style.cursor = "grab";
    callbacks.grabbing(false);
    redraw();
  }
  function grabDown(event: PointerEvent) {
    if (grabbed) { finishGrab(true); return; }
    if (!event.isPrimary || event.button !== 0) return;
    const pad = playground();
    const toy = toyAt(event, pad);
    if (!pad || !toy || !toy.root.parent) return;
    const parent = toy.root.parent;
    parent.updateWorldMatrix(true, false);
    toy.root.getWorldPosition(toyPoint);
    play.bodyFocus(body, center);
    toyNormal.copy(toyPoint).sub(center).normalize();
    toyPlane.setFromNormalAndCoplanarPoint(toyNormal, toyPoint);
    if (!cast.ray.intersectPlane(toyPlane, toyHit)) return;
    stopOrbitTour();
    press = undefined;
    manualUntil = performance.now() + 3500;
    controls.enabled = false;
    grabbed = {
      pad, toy, pointer: event.pointerId, plane: toyPlane.clone(), start: parent.worldToLocal(toyHit.clone()),
      initial: toy.root.position.clone(), velocity: new T.Vector3(), last: performance.now(), x: event.clientX, y: event.clientY, moved: false,
    };
    pad.hold(toy);
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = "grabbing";
    callbacks.grabbing(true);
    event.preventDefault(); event.stopImmediatePropagation();
    redraw();
  }
  function grabMove(event: PointerEvent) {
    const hold = grabbed;
    if (!hold || hold.pointer !== event.pointerId || !hold.toy.root.parent) return;
    if (Math.hypot(event.clientX - hold.x, event.clientY - hold.y) > 5) hold.moved = true;
    setRay(event);
    if (hold.moved && cast.ray.intersectPlane(hold.plane, toyHit)) {
      const local = hold.toy.root.parent.worldToLocal(toyHit).sub(hold.start).clampLength(0, 8).add(hold.initial);
      toyPrevious.copy(hold.toy.root.position);
      hold.pad.drag(hold.toy, local);
      const now = performance.now();
      const speed = toyHit.copy(hold.toy.root.position).sub(toyPrevious).multiplyScalar(1000 / Math.max(12, now - hold.last)).clampLength(0, 11);
      hold.velocity.lerp(speed, .57);
      hold.last = now;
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
    const normal = new T.Vector3(0, 1, 0).transformDirection(pad.root.matrixWorld);
    const tangent = new T.Vector3(0, 0, 1).transformDirection(pad.root.matrixWorld);
    const aim = toyPoint.clone().addScaledVector(tangent, .65).addScaledVector(normal, .58);
    const eye = aim.clone().addScaledVector(normal, 6.3).addScaledVector(tangent, 6.6);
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
      cardevo: [.66, .39, .74],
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
    const framing = id === "home" ? T.MathUtils.lerp(1, 1.12, T.MathUtils.smoothstep(camera.aspect, .85, 1.45)) : 1;
    const distance = globeDistance(radius, camera.aspect, camera.fov * Math.PI / 180) * framing;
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
    orbitVelocity.set(0, 0, 0);
    dragging = false;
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
  function capturePose(): CameraPose {
    const target = explorer.active ? camera.getWorldDirection(new T.Vector3()).multiplyScalar(10).add(camera.position) : controls.target.clone();
    return { eye: camera.position.clone(), target, up: new T.Vector3(0, 1, 0).applyQuaternion(camera.quaternion) };
  }
  function rememberOrbit() {
    if (!body || !manualOrbit()) return;
    savedOrbits.set(body, { eye: camera.position.clone(), up: camera.up.clone(), aspect: camera.aspect });
  }
  function orbitPose(id: Body): CameraPose {
    const preset = focusOf(id), saved = savedOrbits.get(id);
    if (!saved) return { ...preset, up: T.Object3D.DEFAULT_UP };
    const min = planets[id].radius + 3.5;
    const max = Math.max(planets[id].radius * 8, preset.eye.distanceTo(preset.target) * 1.24);
    const distance = resizeOrbitDistance(saved.eye.distanceTo(preset.target), saved.aspect, camera.aspect, min, max);
    return { target: preset.target, eye: fullOrbitEye(saved.eye, preset.target, distance, normalOf(id)), up: saved.up };
  }
  function interpolatePose(start: CameraPose, end: CameraPose, duration: number, done: () => void, local = false) {
    const eye = new T.Vector3(), target = new T.Vector3();
    const matrix = new T.Matrix4();
    const startFrame = new T.Quaternion().setFromRotationMatrix(matrix.lookAt(start.eye, start.target, start.up));
    const endFrame = new T.Quaternion().setFromRotationMatrix(matrix.lookAt(end.eye, end.target, end.up));
    const frame = new T.Quaternion();
    const finish = () => {
      camera.up.copy(end.up);
      setPose(end);
      done();
      redraw();
    };
    transition(duration, phase => {
      eye.copy(start.eye).lerp(end.eye, phase);
      if (local) keepOutside(eye);
      target.copy(start.target).lerp(end.target, phase);
      frame.copy(startFrame).slerp(endFrame, phase);
      camera.up.set(0, 1, 0).applyQuaternion(frame);
      setPose({ eye, target });
    }, finish);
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
      if (toy && body && !grabbed && (!wholePlanet || explorer.active) && visibleTree(toy.root)) {
        toy.root.getWorldPosition(toyPoint);
        play.bodyFocus(body,center);
        if (toyPoint.distanceTo(camera.position) < (explorer.active ? 39 : 19) && toyNormal.copy(toyPoint).sub(center).dot(offset.copy(camera.position).sub(toyPoint))>0) {
          anchor = toyPoint.clone().addScaledVector(toyNormal.normalize(), .54);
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
    coords(front && wholePlanet && !poseView.zone ? marker! : null, (x, y, on) => callbacks.beacon("landmark", x, y, on));
    let nearbyVisible = false;
    const localActions = !wholePlanet || isSecretBody(body);
    let prompt = play.projectBeacons(camera, (id, point) => coords(id === "nearby" && !localActions ? null : point, (x, y, on) => {
      if (id === "nearby") nearbyVisible = on;
      callbacks.beacon(id, x, y, on);
    }));
    if (!body) coords(universe.visitor, (x, y, on) => callbacks.beacon("ufo", x, y, on));
    coords(body === "home" && moonKnown ? universe.marker("moon") : null, (x, y, on) => callbacks.beacon("moon", x, y, on));
    // Keep a keyboard equivalent near each project artifact, alongside direct raycast interaction.
    action = undefined;
    if (detail && !flying && localActions) {
      let nearest = Infinity, anchor: T.Vector3 | null = null;
      prompt = null;
      for (const item of detail.interactive) {
        if (!visibleTree(item.root)) continue;
        item.root.getWorldPosition(v);
        if (radial.copy(v).sub(center).dot(offset.copy(camera.position).sub(v)) <= 0) continue;
        const distance = v.distanceToSquared(camera.position);
        if (distance > nearest || distance > 23 ** 2) continue;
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
  function openingComposition(seconds: number) {
    const opening = stageLayout?.getAttribute("data-opening") === "true" && body === "home" && !flying;
    const portrait = camera.aspect < .85;
    const x = opening && !portrait ? -.10 : 0;
    const y = opening ? portrait ? .083 : .012 : 0;
    const ease = !ready || motion.matches ? 1 : 1 - Math.exp(-seconds * 10);
    filmShift.x = T.MathUtils.lerp(filmShift.x, x, ease);
    filmShift.y = T.MathUtils.lerp(filmShift.y, y, ease);
    const shifting = Math.abs(filmShift.x - x) + Math.abs(filmShift.y - y) > .0004;
    if (!shifting) filmShift.set(x, y);
    const offsetX = filmShift.x * bounds.x, offsetY = filmShift.y * bounds.y;
    if (filmShift.lengthSq() > 0) {
      const view = camera.view;
      if (!view?.enabled || view.offsetX !== offsetX || view.offsetY !== offsetY || view.width !== bounds.x || view.height !== bounds.y) {
        camera.setViewOffset(bounds.x, bounds.y, offsetX, offsetY, bounds.x, bounds.y);
      }
    } else if (camera.view?.enabled) camera.clearViewOffset();
    return shifting;
  }
  function frame(now: number) {
    // Match the drawing buffer and projected labels to the same committed layout.
    resize();
    pending = 0;
    const seconds = previous ? Math.min((now - previous) / 1000, .12) : .016;
    previous = now;
    const animate = !motion.matches && !pausedExplorer;
    const shifting = openingComposition(seconds);
    const decorated = fx && quality !== "economy";
    if (animate) worldTime += seconds;
    if (flight && !pausedExplorer) {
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
      setPose({ target: tour.center, eye: orbitTourEye(tour.center, tour.start, tour.angle, tour.up) });
      if (tour.angle >= Math.PI * 2) stopOrbitTour();
    }
    const coasting = animate && manualOrbit() && !tour && !dragging && orbitVelocity.lengthSq() > .0004;
    if (coasting) {
      coastGlobe(orbitVelocity, seconds, orbitStep);
      applyOrbit(orbitStep.x, orbitStep.y, orbitStep.z);
    }
    const autoGlobe = auto && animate && manualOrbit() && !tour && !dragging && !coasting && now >= manualUntil;
    if (autoGlobe) rotateGlobe(camera.position, controls.target, camera.up, seconds * .045, 0);
    controls.autoRotate = false;
    const orbiting = coasting || autoGlobe || (!pausedExplorer && !wholePlanet && !space.active && !explorer.active && !flight && !tour && !grabbed && controls.update(seconds));
    if (space.active && !flying && !flight) {
      if (!pausedExplorer) { space.tick(seconds, camera, visibleWorlds()); controls.target.copy(space.aim); }
      if (now - lastExplorerReport > 120) { lastExplorerReport = now; callbacks.spaceStatus(space.status(visibleWorlds())); }
    } else if (explorer.active && !flying && !flight) {
      if(!pausedExplorer && !grabbed) explorer.tick(seconds,camera,body==="home"?play.bounds:detail?.bounds??[],animate,()=>{
        play.sound.play("find");callbacks.signalCollected(explorer.status().found===explorer.status().total);
      });
      if(now-lastExplorerReport>120){lastExplorerReport=now;callbacks.explorerStatus(explorer.status());}
    } else if (!flight) { keepOutside(); camera.lookAt(controls.target); }
    if (animate && !flying) detail?.update(worldTime, decorated);
    const props = playground();
    if (!pausedExplorer) {
      props?.update(seconds, animate, (strength, toy) => {
        play.sound.impact(strength / 9, toy.root.getWorldPosition(toyPoint));
      });
      universe.update(worldTime, animate);
      play.tick(seconds, animate && !flying, decorated);
    }
    play.sound.spatial(camera, space.active ? space.position : undefined, space.boosting ? 1 : Math.min(1, space.speed / 55));
    if (body === "home" && animate) {
      const a = worldTime * .39;
      home.avatar.position.x = .10 + Math.sin(a) * 1.73;
      home.avatar.position.z = 3.43 + Math.cos(a) * 1.73;
      home.avatar.rotation.y = Math.atan2(Math.cos(a), -Math.sin(a));
      home.legs.forEach((leg, i) => { leg.rotation.x = Math.sin(worldTime * 6 + i * Math.PI) * .42; });
    }
    const night = body === "beatmarket" || day === "night" ? .72 : day === "day" || motion.matches ? 0 : T.MathUtils.smoothstep(Math.sin(worldTime * .019 - .9), .34, .98) * .58;
    weather.update(worldTime, night, decorated);
    sun.intensity = 2.65 - night * 1.68;
    sun.color.setRGB(1 - night * .25, .94 - night * .23, .86 + night * .12);
    ambient.intensity = 1.02 - night * .38;
    const moving = space.active || explorer.active || !!flight || !!tour || dragging || !!orbiting;
    if (moving && !pausedExplorer && !software && quality === "auto") {
      performanceWindow.elapsed += seconds;
      performanceWindow.frames++;
      if (performanceWindow.elapsed >= .8) {
        const average = performanceWindow.elapsed / performanceWindow.frames;
        if (average > .024) adaptiveScale = Math.max(.53, adaptiveScale * .88);
        else if (average < .0178) adaptiveScale = Math.min(1, adaptiveScale + .07);
        performanceWindow = { elapsed: 0, frames: 0 };
      }
    } else if (!moving) {
      performanceWindow = { elapsed: 0, frames: 0 };
    }
    const chart = body === null && !flying;
    const softwareBudget = chart ? 580_000 : moving ? 135_000 : 475_000;
    const budget = software ? softwareBudget : quality === "economy" ? 390_000 : quality === "high" ? 2_050_000 : 1_440_000 * adaptiveScale ** 2;
    const ratio = Math.min(devicePixelRatio || 1, quality === "high" ? 1.55 : 1.25, Math.sqrt(budget / (bounds.x * bounds.y)));
    if (Math.abs(ratio - engineDpr) > .018 || canvas.width !== Math.floor(bounds.x * engineDpr) || canvas.height !== Math.floor(bounds.y * engineDpr)) {
      engineDpr = ratio;
      renderer.setDrawingBufferSize(bounds.x, bounds.y, ratio);
    }
    if (body === "home") {
      cullHome(camera.position);
      if (explorer.active || camera.position.length() < planets.home.radius * 1.8) home.loadSurfaces(redraw);
    }
    universe.highlight(atlasFocus, camera.position);
    detail?.cull(camera.position);
    updateShowroom();
    renderer.render(scene, camera);
    if (canvas.dataset.telemetry === "camera" || canvas.dataset.telemetry === "interaction") {
      const inspectInteractions = canvas.dataset.telemetry === "interaction";
      const area = inspectInteractions ? canvas.getBoundingClientRect() : null;
      const screenPoint = (root: T.Object3D) => {
        const aim = new T.Box3().setFromObject(root).getCenter(new T.Vector3()).project(camera);
        return area && Math.abs(aim.x) < 1 && Math.abs(aim.y) < 1 && Math.abs(aim.z) < 1
          ? [area.x + (aim.x * .5 + .5) * area.width, area.y + (.5 - aim.y * .5) * area.height]
          : null;
      };
      canvas.dispatchEvent(new CustomEvent("world-camera-frame", { detail: {
        view: [...camera.matrixWorldInverse.elements],
        eye: camera.position.toArray(),
        target: controls.target.toArray(),
        mode: flying ? "transit" : space.active ? "flight" : explorer.active ? "surface" : body ? wholePlanet ? "orbit" : "local" : "atlas",
        body: body ?? "system",
        ship: space.active ? { position: space.position.toArray(), speed: space.speed } : undefined,
        memory: { ...renderer.info.memory },
        interactions: inspectInteractions ? {
          actions: (detail?.interactive ?? []).filter(item => visibleTree(item.root))
            .map(item => ({ action: item.prompt, point: screenPoint(item.root) })),
          props: (playground()?.toys ?? []).filter(toy => visibleTree(toy.root))
            .map(toy => ({ id: toy.id, point: screenPoint(toy.root) })),
        } : undefined,
      } }));
    }
    projectMarkers();
    if (!ready) {
      ready = true;
      callbacks.rendered();
    }
    if (!pausedExplorer && (shifting || space.active || explorer.active || flight || tour || orbiting || dragging || props?.toys.some(toy => toy.moving))) redraw();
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
    if (!flying) {
      rememberOrbit();
      transitOrigin = { ...capturePose(), focus: !wholePlanet, piloting: space.active };
    }
    stopExplorer(false);
    if (space.active) {
      space.input(0, 0);
      space.setVisible(false);
      callbacks.explorerMode(false);
    }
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
            }, has: play.has, notice: callbacks.surfaceNotice,
            drive: (lane, distance) => {
              if (explorer.status().vehicle === "test-drive") return;
              startExplorer({ lane, distance, onLap: () => play.find("trackLap") });
              callbacks.surfaceNotice("trackStarted");
            },
            reducedMotion: () => motion.matches, alert: play.sound.play, beat: play.sound.beat, portal: play.portal,
          }, weather);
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
      const destinationPose = next ? orbitPose(next) : pilot ? pilotPose(launchPosition(previousBody), camera) : mapPose(mapWidth, mapHeight);
      const startingAim = transitOrigin?.target ?? controls.target.clone();
      const startingUp = new T.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
      const endingUp = "up" in destinationPose && destinationPose.up instanceof T.Vector3 ? destinationPose.up : !pilot && next === null && mapWidth / mapHeight < .77 ? new T.Vector3(1, 0, 0) : T.Object3D.DEFAULT_UP;
      const startingEye = camera.position.clone();
      const follow = pathClear(startingEye, destinationPose.eye, 1.2) ? null : flightPath(startingEye, destinationPose.eye, previousBody, next);
      const basis = new T.Matrix4();
      const frameFrom = new T.Quaternion().setFromRotationMatrix(basis.lookAt(startingEye, startingAim, startingUp));
      const frameTo = new T.Quaternion().setFromRotationMatrix(basis.lookAt(destinationPose.eye, destinationPose.target, endingUp));
      const viewFrame = new T.Quaternion();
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
        space.stop();
        transitOrigin = undefined;
        poseView = requested ?? { zone: null, project: null };
        flying = false;
        mode = "planet";
        if (next === "signal") unknown = true;
        if (next === "moon") moonKnown = true;
        show();
        camera.up.copy(endingUp);
        setPose(next || pilot ? destinationPose : mapPose());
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
        if (follow) follow.sample(amount, eye);
        else eye.copy(startingEye).lerp(destinationPose.eye, amount);
        approach?.(eye);
        aim.copy(startingAim).lerp(endPoint, T.MathUtils.smoothstep(amount, .13, .63)).lerp(destinationPose.target, T.MathUtils.smoothstep(amount, .65, .98));
        if (eye.distanceToSquared(aim) < .025) aim.z -= .85;
        viewFrame.copy(frameFrom).slerp(frameTo, T.MathUtils.smoothstep(amount, .2, .9));
        camera.up.set(0, 1, 0).applyQuaternion(viewFrame);
        setPose({ target: aim, eye });
      }, finish, .085);
    } catch {
      if (disposed || flightToken !== token) return;
      clearArrival(); previewPrepared?.dispose(); previewPrepared = undefined;
      flying = false;
      show(); restoreTransit();
      callbacks.traveling(null); callbacks.interrupted(poseView, true); redraw();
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
    restoreTransit();
    callbacks.traveling(null);
    if (interrupted) callbacks.interrupted(poseView, false);
    redraw();
  }
  function restoreTransit() {
    const saved = transitOrigin;
    transitOrigin = undefined;
    if (!saved) return;
    if (space.active && saved.piloting) {
      space.setVisible(true);
      callbacks.explorerMode(true);
      callbacks.spaceStatus(space.status(visibleWorlds()));
    }
    const pose = body && savedOrbits.has(body) && !saved.focus ? orbitPose(body) : saved;
    camera.up.copy(pose.up);
    setPose(pose);
    setControls(!!body && saved.focus);
  }
  function focus(view: View, instant: boolean) {
    stopExplorer(false);
    stopSpaceFlight(false);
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
      if (!found) return undefined;
      return space.active ? () => setSpaceTarget(found) : () => { void fly(found); };
    }
    if (body === "home" && moonKnown && universe.marker("moon")) {
      const moon = cast.intersectObjects(universe.visible(), false).find(hit => hit.object.userData.body === "moon");
      if (moon) return () => { void fly("moon"); };
    }
    play.bodyFocus(body, center);
    sphere.set(center, planets[body].radius - .22);
    const surface = cast.ray.intersectSphere(sphere, rayPoint);
    let distance = surface ? cast.ray.origin.distanceTo(surface) + .20 : Infinity;
    const building = cast.intersectObjects(body === "home" ? home.hits : detail?.hits ?? [], false)
      .find(hit => wholePlanet || !hit.object.userData.portfolioProxy);
    let resolved: (() => void) | undefined;
    if (building && building.distance <= distance) {
      resolved = () => callbacks.select(building.object.userData.hit);
      if (!building.object.userData.portfolioProxy) distance = building.distance + .05;
    }
    if (detail) {
      for (const item of detail.interactive) {
        if (!visibleTree(item.root)) continue;
        const mesh = cast.intersectObject(item.root, true).find(hit => visibleTree(hit.object));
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
      orbitPointers.clear(); orbitVelocity.set(0, 0, 0); dragging = false; space.input(0, 0);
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
    if (motion.matches) { orbitVelocity.set(0, 0, 0); stopOrbitTour(); }
    if (motion.matches && flight) { const complete = flight.finish; cancelTransition(); complete(); }
    redraw();
  }
  function zoom(amount: number) {
    if (flying || flight || explorer.active) return;
    if (space.active) { space.zoom(amount); redraw(); return; }
    stopOrbitTour();
    manualUntil = performance.now() + 2500;
    dolly(amount);
    redraw();
  }
  function dolly(amount: number) {
    offset.copy(camera.position).sub(controls.target);
    const distance = offset.length() * amount;
    camera.position.copy(controls.target).add(offset.setLength(T.MathUtils.clamp(distance, controls.minDistance, controls.maxDistance)));
    redraw();
  }
  function nudge(x: number, y: number) {
    if (flying || flight || space.active || explorer.active) return;
    stopOrbitTour();
    manualUntil = performance.now() + 2500;
    orbitVelocity.set(0, 0, 0);
    if (manualOrbit()) { applyOrbit(x, y); return; }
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
    if (!manualOrbit()) return;
    orbitVelocity.set(0, 0, 0);
    const center = controls.target.clone();
    const start = camera.position.clone();
    const up = new T.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    tour = { center, start, up, angle: 0 };
    callbacks.orbitTour(true);
    redraw();
  }
  function rollOrbit(angle: number) {
    if (!manualOrbit()) return;
    stopOrbitTour();
    orbitVelocity.set(0, 0, 0);
    applyOrbit(0, 0, angle);
  }
  function orbitPlanet() {
    if (!body || flying) return;
    if (manualOrbit()) {
      mode = "explore";
      poseView = { zone: null, project: null };
      redraw();
      return;
    }
    const start = capturePose();
    stopExplorer(false);
    stopSpaceFlight(false);
    toOrbit(start);
  }
  function toOrbit(start: CameraPose) {
    if (!body) return;
    stopOrbitTour();
    cancelTransition();
    poseView = { zone: null, project: null };
    mode = "explore";
    const end = orbitPose(body);
    setControls(false);
    interpolatePose(start, end, 760, () => {}, true);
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
    startExplorer, stopExplorer, startSpaceFlight, stopSpaceFlight, dockSpace, setSpaceTarget, rollOrbit,
    setExplorerInput(x: number, y: number, fast = false, depth = 0, brake = false) {
      if (space.active && !flying) space.input(x, y, fast, depth, brake);
      else explorer.input(x, y, fast);
      redraw();
    },
    pauseExplorer(value: boolean) {
      if (value === pausedExplorer) return;
      const now = performance.now();
      if (value) {
        pauseStarted = now;
        explorer.input(0, 0);
        space.input(0, 0);
      } else {
        if (flight) flight.start += now - Math.max(pauseStarted, flight.start);
        previous = now;
      }
      pausedExplorer = value;
      play.sound.setPaused(value);
      redraw();
    },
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
    setQuality(value: typeof quality) {
      quality = value;
      adaptiveScale = 1;
      performanceWindow = { elapsed: 0, frames: 0 };
      redraw();
    },
    setSound(value: boolean) { play.sound.setEnabled(value); },
    setFinds(ids: FindId[], moon: boolean, secret: boolean) { play.setFinds(ids); moonKnown = moon; unknown = secret; garage = ids.includes("gold"); show(); redraw(); },
    portal() { play.portal(); redraw(); },
    interact() {
      if (action) action();
      else if (!wholePlanet || isSecretBody(body)) play.interact();
      redraw();
    },
    ufo: encounter,
    dispose() {
      disposed = true; stopSpaceFlight();space.dispose();stopExplorer(); explorer.dispose(); finishGrab(true); stopOrbitTour(); stopFlight();
      cancelAnimationFrame(pending); window.clearTimeout(timer);
      observer.disconnect(); controls.dispose(); play.dispose(); detail?.dispose(); universe.dispose(); home.dispose(); planet.dispose();
      document.removeEventListener("visibilitychange", visibility);
      motion.removeEventListener("change", reduced);
      canvas.removeEventListener("webglcontextlost", contextLost);
      sun.shadow.dispose(); scene.environment?.dispose(); weather.dispose(); renderer.dispose();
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
  if (!low) void loadLighting(signal).then(environment => {
    if (disposed || signal.aborted) environment.dispose();
    else { scene.environment = environment; redraw(); }
  }).catch(() => {});
  redraw();
  return controller;
}

export type WorldController = Awaited<ReturnType<typeof createWorld>>;
