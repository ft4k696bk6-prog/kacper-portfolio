import * as T from "three";

/** Rotate the entire camera frame around the center, without polar limits.
 * The camera up vector is carried along, so crossing either pole never locks. */
export function rotateGlobe(eye:T.Vector3, center:T.Vector3, up:T.Vector3, dx:number,dy:number) {
  const offset=eye.clone().sub(center);
  if(offset.lengthSq()<1e-8)return;
  const vertical=up.clone().normalize();
  const horizontal=new T.Vector3().crossVectors(vertical,offset).normalize();
  const rotation=new T.Quaternion().setFromAxisAngle(vertical,dx);
  offset.applyQuaternion(rotation);
  horizontal.applyQuaternion(rotation);
  rotation.setFromAxisAngle(horizontal,dy);
  offset.applyQuaternion(rotation);up.applyQuaternion(rotation).normalize();
  eye.copy(center).add(offset);
}
export function localOrbitClearance(eye:T.Vector3,center:T.Vector3,min:number) {
  const radial=eye.clone().sub(center);
  if(radial.lengthSq()<1e-8)radial.set(0,0,1);
  if(radial.length()<min)eye.copy(center).add(radial.setLength(min));
}
export function globeDistance(radius:number,aspect:number,fov:number) {
  // At least 22% breathing room around the globe, including portrait screens.
  return radius/Math.sin(Math.atan(Math.tan(fov/2)*Math.min(1,Math.max(.15,aspect))*.73));
}
