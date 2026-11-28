import * as T from "three";

/** Retain the current viewing hemisphere when switching from a local landmark to the whole globe. */
export function fullOrbitEye(eye: T.Vector3, center: T.Vector3, distance: number, fallback: T.Vector3) {
  const radial = eye.clone().sub(center);
  if (radial.lengthSq() < 1e-8) radial.copy(fallback);
  return center.clone().add(radial.setLength(distance));
}

/** A portrait viewport may require more distance, but must not change viewing direction. */
export function resizeOrbitDistance(distance: number, oldAspect: number, newAspect: number, min: number, max: number) {
  const oldWidth = T.MathUtils.clamp(oldAspect, .15, 1);
  const newWidth = T.MathUtils.clamp(newAspect, .15, 1);
  return T.MathUtils.clamp(distance * oldWidth / newWidth, min, max);
}

/** A single deliberate revolution, based on elapsed time rather than frame count. */
export function orbitTourStep(angle: number, seconds: number) {
  return Math.min(Math.PI * 2, angle + Math.max(0, seconds) * Math.PI * 2 / 18);
}
export function orbitTourEye(center: T.Vector3, start: T.Vector3, angle: number, axis = T.Object3D.DEFAULT_UP) {
  return start.clone().sub(center).applyAxisAngle(axis, angle).add(center);
}
