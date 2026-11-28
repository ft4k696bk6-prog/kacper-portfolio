import * as T from "three";

const offset = new T.Vector3();
const vertical = new T.Vector3();
const horizontal = new T.Vector3();
const rotation = new T.Quaternion();

/** Rotate the camera frame alongside the eye so either geographic pole can be crossed. */
export function rotateGlobe(eye: T.Vector3, center: T.Vector3, up: T.Vector3, yaw: number, pitch: number, roll = 0) {
  offset.subVectors(eye, center);
  if (offset.lengthSq() < 1e-8) return;
  horizontal.crossVectors(up, offset);
  if (horizontal.lengthSq() < 1e-8) {
    horizontal.crossVectors(Math.abs(offset.y) < Math.abs(offset.x) ? T.Object3D.DEFAULT_UP : vertical.set(1, 0, 0), offset);
  }
  horizontal.normalize();
  vertical.crossVectors(offset, horizontal).normalize();
  rotation.setFromAxisAngle(vertical, yaw);
  offset.applyQuaternion(rotation);
  horizontal.applyQuaternion(rotation);
  rotation.setFromAxisAngle(horizontal, pitch);
  offset.applyQuaternion(rotation);
  up.copy(vertical).applyQuaternion(rotation);
  eye.copy(center).add(offset);
  if (roll) up.applyAxisAngle(offset.normalize(), roll);
}

/** Return the exact angular displacement for exponentially damped velocity over this frame. */
export function coastGlobe(velocity: T.Vector3, seconds: number, step: T.Vector3) {
  const damping = 7.5;
  const retain = Math.exp(-seconds * damping);
  step.copy(velocity).multiplyScalar((1 - retain) / damping);
  velocity.multiplyScalar(retain);
  return step;
}

export function localOrbitClearance(eye: T.Vector3, center: T.Vector3, min: number) {
  offset.subVectors(eye, center);
  if (offset.lengthSq() < 1e-8) offset.set(0, 0, 1);
  if (offset.lengthSq() < min * min) eye.copy(center).add(offset.setLength(min));
}

export function globeDistance(radius: number, aspect: number, fov: number) {
  // Keep breathing room around the entire disk even when horizontal field of view is narrower.
  return radius / Math.sin(Math.atan(Math.tan(fov / 2) * Math.min(1, Math.max(.15, aspect)) * .73));
}
