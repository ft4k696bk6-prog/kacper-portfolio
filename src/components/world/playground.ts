import * as T from "three";
import { box, solid, type GamePalette } from "./gameObjects";

export const toyIds = ["cube", "orb", "rocket"] as const;
export type ToyId = typeof toyIds[number];
export type Toy = { id: ToyId; root: T.Group; home: T.Vector3; lift: number; kick: number; held: boolean };
export function constrainToy(x: number, z: number) {
  return { x: T.MathUtils.clamp(x, -1.02, 1.02), z: T.MathUtils.clamp(z, -.43, .43) };
}
export function makePlayground(parent: T.Group, p: GamePalette) {
  const root = new T.Group();
  root.position.set(0, .08, -1.95);
  parent.add(root);
  root.add(box(2.8,.14,1.42,p.ink,0,.07,0,.09),box(2.64,.055,1.27,p.sea,0,.166,0,.07));
  for (const x of [-1.34,1.34]) root.add(box(.08,.14,1.33,p.chalk,x,.2,0,.025));
  const toys: Toy[] = toyIds.map((id,i) => {
    const object = new T.Group();
    object.position.set((i-1)*.84,.24,0);
    if (id === "cube") {
      object.add(box(.54,.54,.54,p.coral,0,.27,0,.085),
        box(.39,.062,.39,p.chalk,0,.55,0,.025));
      for (const x of [-.16,.16]) object.add(solid(new T.SphereGeometry(.055,8,6),p.ink,x,.30,.275));
    } else if (id === "orb") {
      object.add(solid(new T.SphereGeometry(.28,20,14),p.crystal,0,.29));
      const band = solid(new T.TorusGeometry(.29,.035,8,24),p.chalk,0,.29);
      band.rotation.x = Math.PI/2; object.add(band);
    } else {
      object.add(solid(new T.CylinderGeometry(.13,.21,.53,16),p.chalk,0,.29),
        solid(new T.ConeGeometry(.15,.26,16),p.coral,0,.68),
        solid(new T.SphereGeometry(.075,10,8),p.glass,0,.43,.14));
      for (const x of [-.18,.18]) object.add(box(.09,.24,.18,p.coral,x,.15,0,.03));
    }
    root.add(object);
    return {id,root:object,home:object.position.clone(),lift:0,kick:0,held:false};
  });
  return {root,toys,update(dt:number,animate:boolean) {
    for(const toy of toys) {
      if(toy.held) continue;
      toy.kick = animate ? Math.max(0,toy.kick-dt*1.6) : 0;
      toy.lift = animate ? Math.max(0,toy.lift-dt*2.7) : 0;
      toy.root.position.y = toy.home.y + toy.lift + Math.sin(toy.kick*Math.PI)*.34;
      if(animate && toy.kick>0) toy.root.rotation.y += dt*4;
    }
  }};
}
export type Playground = ReturnType<typeof makePlayground>;
