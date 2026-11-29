import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { box, solid, disposeObjects } from "./gameObjects";
import { planets, shipClearance } from "./planets";
import type { Body } from "./discoveries";

export type SpaceStatus = {
  target: Body | null;
  distance: number;
  canDock: boolean;
  speed: number;
  bearing: number;
  depth: number;
};

export const flightAltitude = 48;
const dockRange = 14;
const launchDirection = new T.Vector3(.73, -.18, .66).normalize();
const forward = new T.Vector3(0, 1, 0);
const spaceUp = new T.Vector3(0, 1, 0);

export function closestWorld(position: T.Vector3, visible: readonly Body[], requested: Body | null = null, speed = 0): SpaceStatus {
  let target: Body | null = null;
  let distance = Infinity;
  for (const id of requested && visible.includes(requested) ? [requested] : visible) {
    const { center, radius } = planets[id];
    const range = Math.max(0, Math.hypot(position.x - center[0], position.y - center[1], position.z - center[2]) - radius);
    if (range < distance) {
      distance = range;
      target = id;
    }
  }
  if (!target) return { target: null, distance: 0, canDock: false, speed: Math.round(speed), bearing: 0, depth: 0 };
  const [x, y, z] = planets[target].center;
  return {
    target,
    distance: Math.round(distance),
    canDock: distance <= dockRange,
    speed: Math.round(speed),
    bearing: Math.atan2(x - position.x, y - position.y),
    depth: Math.round(z - position.z),
  };
}

export function launchPosition(origin: Body | null) {
  if (!origin) return new T.Vector3(32, -24, flightAltitude);
  const { center, radius } = planets[origin];
  return new T.Vector3(...center).addScaledVector(launchDirection, radius + 19);
}

/** A wide, axis-stable chase view keeps controls legible as the ship changes course. */
export function pilotPose(
  position: T.Vector3, camera: T.PerspectiveCamera, lookAhead?: T.Vector3, distanceScale = 1,
  pose = { target: new T.Vector3(), eye: new T.Vector3() },
) {
  const { target, eye } = pose;
  target.copy(position);
  target.y += 1.5;
  target.z -= 13;
  if (lookAhead) target.addScaledVector(lookAhead, .21);
  const distance = Math.min(240, Math.max(122, 68 / (Math.max(.42, camera.aspect) * Math.tan(T.MathUtils.degToRad(camera.fov / 2))))) * distanceScale;
  eye.copy(target);
  eye.z = Math.max(eye.z + distance, 46);
  return pose;
}

export function makeSpaceFlight(scene: T.Scene, redraw: () => void) {
  const root = new T.Group();
  root.visible = false;
  scene.add(root);
  const model = new T.Group();
  root.add(model);
  const metal = new T.MeshStandardMaterial({ color: 0xc9dcec, roughness: .36, metalness: .4 });
  const dark = new T.MeshStandardMaterial({ color: 0x27405b, roughness: .5 });
  const canopy = new T.MeshBasicMaterial({ color: 0x94f8d3 });
  const fallback = new T.Group();
  fallback.add(box(2.6, 5.5, 1.3, metal, 0, 0, 0, .4), box(6, 2, .75, dark, 0, -.8, 0, .3), box(1.7, 2.4, .95, canopy, 0, 1.2, .7, .25));
  model.add(fallback);

  const exhaust = new T.Group();
  const plumeMaterial = new T.MeshBasicMaterial({ color: 0x83ffe5, transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending });
  const jetGeometry = new T.ConeGeometry(.29, 3.4, 10, 1, true);
  jetGeometry.translate(0, 1.6, 0);
  for (const x of [-1.45, 1.45]) {
    const jet = solid(jetGeometry, plumeMaterial);
    jet.position.set(x, -2.6, 0);
    jet.rotation.z = Math.PI;
    exhaust.add(jet);
  }
  model.add(exhaust);
  let disposed = false, requestedAsset = false;
  function loadShip() {
    if (requestedAsset) return;
    requestedAsset = true;
    void new GLTFLoader().loadAsync("/models/universe/kenney/craft-speederc.glb").then(({ scene: asset }) => {
      if (disposed) { disposeObjects(asset); return; }
      const bounds = new T.Box3().setFromObject(asset);
      const size = bounds.getSize(new T.Vector3());
      const center = bounds.getCenter(new T.Vector3());
      const scale = 8 / Math.max(size.x, size.y, size.z, .01);
      asset.scale.multiplyScalar(scale);
      asset.position.copy(center.multiplyScalar(-scale));
      const orient = new T.Group();
      orient.rotation.x = Math.PI / 2;
      orient.add(asset);
      model.add(orient);
      fallback.visible = false;
      redraw();
    }).catch(() => {});
  }

  const velocity = new T.Vector3();
  const input = new T.Vector3();
  const desire = new T.Vector3();
  const radial = new T.Vector3();
  const correction = new T.Vector3();
  const aim = new T.Vector3();
  const chase = { target: new T.Vector3(), eye: new T.Vector3() };
  const orientation = new T.Quaternion();
  const banking = new T.Quaternion();
  let active = false, boost = false, brake = false, bank = 0, zoom = 1;
  let target: Body | null = null;

  function start(origin: Body | null) {
    root.position.copy(launchPosition(origin));
    velocity.set(0, 0, 0);
    input.set(0, 0, 0);
    model.quaternion.identity();
    target = null;
    boost = brake = false;
    bank = 0;
    zoom = 1;
    root.visible = active = true;
    loadShip();
  }
  function stop() {
    root.visible = active = false;
    input.set(0, 0, 0);
    velocity.set(0, 0, 0);
    boost = brake = false;
  }
  function tick(dt: number, camera: T.PerspectiveCamera, visible: readonly Body[], snap = false) {
    if (!active) return;
    const propulsion = !brake && input.lengthSq() > .001;
    const maxSpeed = boost ? 76 : 37;
    desire.copy(input).clampLength(0, 1).multiplyScalar(propulsion ? maxSpeed : 0);
    const rate = brake ? 11 : propulsion ? 3.5 : 1.55;
    velocity.lerp(desire, 1 - Math.exp(-dt * rate));
    root.position.addScaledVector(velocity, dt);
    root.position.clampScalar(-185, 185);
    for (const id of visible) {
      const { center, radius } = planets[id];
      radial.copy(root.position).sub(correction.fromArray(center));
      const distance = radial.length();
      const minimum = radius + shipClearance;
      if (distance >= minimum) continue;
      if (distance < .001) radial.copy(launchDirection);
      else radial.divideScalar(distance);
      root.position.copy(correction).addScaledVector(radial, minimum);
      const toward = velocity.dot(radial);
      if (toward < 0) velocity.addScaledVector(radial, -toward);
    }
    if (velocity.lengthSq() > 2) {
      orientation.setFromUnitVectors(forward, desire.copy(velocity).normalize());
      bank = T.MathUtils.lerp(bank, -input.x * .33, 1 - Math.exp(-dt * 6));
      orientation.multiply(banking.setFromAxisAngle(forward, bank));
      model.quaternion.slerp(orientation, 1 - Math.exp(-dt * 8));
    }
    for (const jet of exhaust.children) jet.scale.y = brake ? .28 : propulsion ? (boost ? 2.1 : 1.18) : .58;
    plumeMaterial.color.setHex(boost && propulsion ? 0x9bb9ff : 0x83ffe5);
    plumeMaterial.opacity = brake ? .24 : boost && propulsion ? .94 : .53;
    const pose = pilotPose(root.position, camera, velocity, zoom, chase);
    const follow = snap ? 1 : 1 - Math.exp(-dt * 5.5);
    camera.position.lerp(pose.eye, follow);
    aim.lerp(pose.target, follow);
    camera.up.copy(spaceUp);
    camera.lookAt(aim);
  }
  return {
    get active() { return active; },
    get position() { return root.position; },
    get speed() { return velocity.length(); },
    get boosting() { return boost && !brake && input.lengthSq() > .001; },
    get aim() { return aim; },
    start, stop, tick,
    setVisible(show: boolean) { root.visible = active && show; },
    setTarget(value: Body | null) { target = value; },
    zoom(amount: number) { zoom = T.MathUtils.clamp(zoom * amount, .78, 1.24); },
    input(x: number, y: number, fast = false, depth = 0, stopping = false) {
      input.set(x, y, depth).clampLength(0, 1);
      boost = fast;
      brake = stopping;
    },
    status(visible: readonly Body[]) { return closestWorld(root.position, visible, target, velocity.length()); },
    dispose() { disposed = true; root.removeFromParent(); disposeObjects(root); },
  };
}
