import * as T from "three";
import { box, solid, type GamePalette } from "./gameObjects";

export const toyIds = ["cube", "orb", "rocket"] as const;
export type ToyId = typeof toyIds[number];
type Surface = (normal: T.Vector3) => number;
type Site = { frame: T.Group; x: number; z: number };
export type Toy = {
  id: ToyId;
  root: T.Group;
  home: T.Vector3;
  radius: number;
  velocity: T.Vector3;
  spin: T.Vector3;
  held: boolean;
  moving: boolean;
};

const step = 1 / 120;
const radii = [.29, .28, .32];
const up = new T.Vector3(0, 1, 0);
const right = new T.Vector3(1, 0, 0);

function prop(id: ToyId, p: GamePalette) {
  const root = new T.Group();
  if (id === "cube") {
    root.add(box(.46, .38, .40, p.sea, 0, 0, 0, .08),
      box(.47, .068, .41, p.ink, 0, .14, 0, .025),
      box(.18, .049, .035, p.warm, 0, .106, .205, .012));
    for (const x of [-.145, .145]) root.add(box(.059, .37, .414, p.chalk, x, 0, 0, .02));
  } else if (id === "orb") {
    root.add(solid(new T.SphereGeometry(.245, 20, 14), p.crystal));
    for (const y of [-.079, .079]) {
      const band = solid(new T.TorusGeometry(.235, .026, 7, 20), p.ink, 0, y);
      band.rotation.x = Math.PI / 2;
      root.add(band);
    }
    const contact = solid(new T.CylinderGeometry(.085, .12, .065, 10), p.chalk, 0, .24);
    root.add(contact);
  } else {
    root.add(solid(new T.CapsuleGeometry(.143, .27, 5, 12), p.chalk),
      solid(new T.CylinderGeometry(.124, .15, .079, 12), p.coral, 0, .23),
      solid(new T.CylinderGeometry(.145, .145, .085, 12), p.ink, 0, -.17),
      box(.10, .24, .037, p.glass, 0, .028, .142, .018));
    for (const x of [-.166, .166]) root.add(box(.064, .173, .165, p.ink, x, -.035, 0, .025));
  }
  return root;
}

/** Small rigid props use planet-local coordinates. Rendering and pointer rays can
 * transform them independently of each planet's location in the system. */
export function makePlayground(parent: T.Group, focus: T.Group, p: GamePalette, surface: Surface, sites: Site[]) {
  let accumulator = 0;
  const normal = new T.Vector3();
  const delta = new T.Vector3();
  const tangent = new T.Vector3();
  const angular = new T.Vector3();
  const rotation = new T.Quaternion();
  const toys: Toy[] = toyIds.map((id, index) => {
    const site = sites[index];
    const root = prop(id, p);
    root.name = `surface-prop-${id}`;
    root.userData.dynamicSurface = true;
    site.frame.updateMatrix();
    normal.set(site.x, 0, site.z).applyMatrix4(site.frame.matrix).normalize();
    const radius = radii[index];
    root.position.copy(normal).multiplyScalar(surface(normal) + radius);
    root.quaternion.setFromUnitVectors(up, normal);
    parent.add(root);
    return { id, root, home: root.position.clone(), radius, velocity: new T.Vector3(), spin: new T.Vector3(), held: false, moving: false };
  });

  function place(toy: Toy, point: T.Vector3, lift: number) {
    normal.copy(point).normalize();
    toy.root.position.copy(normal).multiplyScalar(surface(normal) + toy.radius + lift);
  }

  function release(toy: Toy, velocity: T.Vector3, animate: boolean) {
    toy.held = false;
    toy.velocity.copy(velocity).clampLength(0, 9);
    normal.copy(toy.root.position).normalize();
    toy.spin.crossVectors(normal, toy.velocity).multiplyScalar(1.35);
    toy.moving = animate;
    if (!animate) place(toy, toy.root.position, 0);
  }

  function ground(toy: Toy, onImpact?: (strength: number, toy: Toy) => void) {
    const position = toy.root.position;
    normal.copy(position).normalize();
    const floor = surface(normal) + toy.radius;
    if (position.lengthSq() >= floor * floor) return;
    position.copy(normal).multiplyScalar(floor);
    const normalSpeed = toy.velocity.dot(normal);
    if (normalSpeed >= 0) return;
    const impact = -normalSpeed;
    toy.velocity.addScaledVector(normal, impact * (impact > .5 ? 1.40 : 1));
    const drag = Math.min(.09, .024 + impact * .038);
    tangent.copy(toy.velocity).addScaledVector(normal, -toy.velocity.dot(normal));
    toy.velocity.addScaledVector(tangent, -drag);
    angular.crossVectors(normal, tangent).multiplyScalar(1 / toy.radius);
    toy.spin.lerp(angular, .18);
    if (impact > .85) onImpact?.(impact, toy);
    if (toy.velocity.lengthSq() < .006 && impact < .5) {
      toy.velocity.set(0, 0, 0);
      toy.spin.set(0, 0, 0);
      toy.moving = false;
    }
  }

  function collide(a: Toy, b: Toy, onImpact?: (strength: number, toy: Toy) => void) {
    if ((!a.moving && !b.moving) || a.held || b.held) return;
    const separation = a.radius + b.radius;
    delta.copy(b.root.position).sub(a.root.position);
    const distance = delta.length();
    if (distance >= separation || distance < .0001) return;
    delta.divideScalar(distance);
    const overlap = (separation - distance) * .51;
    a.root.position.addScaledVector(delta, -overlap);
    b.root.position.addScaledVector(delta, overlap);
    const approach = tangent.copy(a.velocity).sub(b.velocity).dot(delta);
    if (approach > 0) {
      a.velocity.addScaledVector(delta, -approach * .68);
      b.velocity.addScaledVector(delta, approach * .68);
      if (approach > .85) onImpact?.(approach, a);
    }
    a.moving = b.moving = true;
  }

  return {
    root: focus, toys,
    hold(toy: Toy) {
      toy.held = true;
      toy.moving = false;
      toy.velocity.set(0, 0, 0);
      place(toy, toy.root.position, .53);
    },
    drag(toy: Toy, point: T.Vector3) { place(toy, point, .53); },
    release,
    tap(toy: Toy, animate: boolean) {
      normal.copy(toy.root.position).normalize();
      tangent.crossVectors(up, normal);
      if (tangent.lengthSq() < .02) tangent.crossVectors(right, normal);
      if (animate) {
        // release also uses the scratch normal and tangent vectors.
        release(toy, angular.copy(tangent.normalize()).multiplyScalar(1.1).addScaledVector(normal, 2.2), true);
      } else {
        toy.root.rotateY(.6);
        release(toy, delta.set(0, 0, 0), false);
      }
    },
    update(dt: number, animate: boolean, onImpact?: (strength: number, toy: Toy) => void) {
      if (!animate) {
        accumulator = 0;
        for (const toy of toys) if (toy.moving && !toy.held) release(toy, delta.set(0, 0, 0), false);
        return;
      }
      if (!toys.some(toy => toy.moving)) { accumulator = 0; return; }
      accumulator += Math.min(dt, .12);
      while (accumulator >= step) {
        accumulator -= step;
        for (const toy of toys) {
          if (!toy.moving) continue;
          normal.copy(toy.root.position).normalize();
          toy.velocity.addScaledVector(normal, -10.5 * step).multiplyScalar(.998);
          toy.root.position.addScaledVector(toy.velocity, step);
          ground(toy, onImpact);
          const speed = toy.spin.length();
          if (speed > .001) {
            rotation.setFromAxisAngle(angular.copy(toy.spin).divideScalar(speed), speed * step);
            toy.root.quaternion.premultiply(rotation);
            toy.spin.multiplyScalar(.994);
          }
        }
        for (let i = 0; i < toys.length; i++) {
          for (let j = i + 1; j < toys.length; j++) collide(toys[i], toys[j], onImpact);
        }
      }
    },
  };
}
export type Playground = ReturnType<typeof makePlayground>;
