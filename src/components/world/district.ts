import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { alignRadially, box, gamePalette, solid, canopyGeometry } from "./gameObjects";
import { makeCar } from "./vehicle";
import { frontNormal, worldSurface } from "./planetSurface";
import { createTraffic, laneMesh, loopLane, regionFrame, type Lane, type TrafficKind } from "./routes";
import { planets } from "./planets";
import { globeDirection } from "./globe";
import { surfaceRadius, terrainField } from "./terrain";
import type { FindId, ProjectBody } from "./discoveries";
import { makePlayground } from "./playground";
import type { ActionPrompt, SurfaceNotice } from "./actionPrompt";

type Action = { root: T.Object3D; action: () => void; prompt?: ActionPrompt };
type Effects = {
  find: (id: FindId) => void;
  has: (id: FindId) => boolean;
  alert: (mode: "horn" | "find" | "warp" | "launch", position?: T.Vector3) => void;
  portal: () => void;
  beat: (style: number) => void;
  notice: (notice: SurfaceNotice) => void;
  reducedMotion?: () => boolean;
  drive?: (lane: Lane, distance: number) => void;
};

const ring = Math.PI * 2;
const path = (time: number, length: number) => T.MathUtils.euclideanModulo(time, length);

export function makeDistrict(id: ProjectBody | "home", low: boolean, effects: Effects) {
  const root = new T.Group(), traffic = createTraffic();
  const p = gamePalette();
  const colors = planets[id].colors;
  const north = id === "home" ? globeDirection(25, -26) : frontNormal;
  const detail = regionFrame(north);
  const surface = id === "home" ? {
    radius: surfaceRadius, land: (direction: T.Vector3) => terrainField(direction) > .65,
    contour: (direction: T.Vector3) => terrainField(direction) - .65,
  } : worldSurface(id);
  const radius = planets[id].radius;
  const wall = new T.MeshLambertMaterial({ color: colors[3] });
  const garden = new T.MeshLambertMaterial({ color: colors[2] });
  const roof = new T.MeshLambertMaterial({ color: colors[0] });
  const accent = new T.MeshLambertMaterial({ color: colors[1], emissive: colors[1], emissiveIntensity: .37 });
  const animate: ((time: number, fx: boolean) => void)[] = [];
  const interactive: Action[] = [];
  const bounds: { normal: T.Vector3; radius: number; height: number }[] = [];
  const lanes: Lane[] = [];
  const output = new T.Vector3();
  const audioPoint = new T.Vector3();
  const textures: T.Texture[] = [];

  function position(east: number, south: number, center = north) {
    const basis = center === north ? detail : regionFrame(center);
    return center.clone().addScaledVector(basis.east, east).addScaledVector(basis.south, south).normalize();
  }
  function district(east: number, south: number, spread = .063, height = 2.1, back = false) {
    const normal = position(east, south, back ? north.clone().negate() : north);
    const group = new T.Group();
    root.add(alignRadially(group, normal, surface.radius(normal) + .035));
    bounds.push({ normal, radius: spread, height });
    return group;
  }
  function secret(object: T.Object3D, name: FindId, action?: () => void) {
    interactive.push({ root: object, prompt: name, action: () => { effects.find(name); action?.(); } });
  }
  function switchPanel(group: T.Group, x: number, z: number, prompt: ActionPrompt, action: () => void, height = 0) {
    const panel = new T.Group();
    panel.position.set(x, height, z);
    const indicator = new T.MeshLambertMaterial({ color: 0xc2956d, emissive: 0xa7612b, emissiveIntensity: .25 });
    const button = box(.23, .072, .15, indicator, 0, .435, .05, .035);
    panel.add(box(.17, .40, .16, p.ink, 0, .185), box(.36, .10, .30, p.chalk, 0, .383, .05), button);
    group.add(panel);
    let pressed = -1, clock = 0;
    animate.push(t => {
      clock = t;
      button.position.y = .435 - Math.max(0, 1 - (t - pressed) * 6) * .032;
    });
    interactive.push({ root: panel, prompt, action: () => {
      pressed = clock;
      button.position.y = .405;
      effects.alert("horn", panel.getWorldPosition(audioPoint));
      action();
    } });
    return {
      panel,
      display(active: boolean) {
        indicator.color.setHex(active ? 0x66c8b4 : 0xc2956d);
        indicator.emissive.setHex(active ? 0x2ca89b : 0xa7612b);
        indicator.emissiveIntensity = active ? .74 : .25;
      },
    };
  }
  function kitchen(group: T.Group, height: number, ticket: "recipe" | "jalapenoOrder", grillX: number, grillZ: number) {
    const counter = new T.Group();
    counter.position.set(0, height, 1.43);
    const tray = box(.47, .065, .37, p.chalk, 0, .47, .06, .05);
    const order = new T.Group().add(solid(new T.CapsuleGeometry(.09, .20, 4, 10), p.warm),
      box(.13, .10, .051, p.moss, 0, 0, .105, .022));
    order.rotateZ(-Math.PI / 2);
    order.position.set(0, .55, .06);
    counter.add(box(.58, .45, .43, p.ink, 0, .235, .04), tray, order);
    group.add(counter);
    let ready = false;
    order.visible = false;
    const grill = switchPanel(group, grillX, grillZ, "prepGrill", () => {
      ready = true;
      order.visible = true;
      grill.display(true);
      service.display(true);
      effects.notice("grillReady");
    }, height);
    const service = switchPanel(group, -.38, 1.42, "prepServe", () => {
      if (!ready) { effects.notice("grillWaiting"); return; }
      ready = false;
      order.visible = false;
      grill.display(false);
      service.display(false);
      effects.find(ticket);
      effects.notice("grillServed");
    }, height);
  }
  function lane(kind: TrafficKind, size: number, center = north, squash = 1) {
    const created = loopLane(kind, size, center, squash, surface, bounds);
    if (created) lanes.push(created);
    return created;
  }
  function booth(group: T.Group, x: number, z: number, height: number, tint = wall) {
    const building = new T.Group();
    building.position.set(x, 0, z);
    const pieces = [box(1.16, height, .86, tint, 0, height / 2), box(1.25, .12, .96, roof, 0, height),
      box(1.20, .095, .91, p.ink, 0, .055), box(.31, .47, .08, p.ink, .28, .263, .447),
      box(.23, .35, .025, p.glass, .28, .292, .489, .022)];
    for (let y = .58; y < height - .13; y += .40) {
      pieces.push(box(.76, .18, .055, p.glass, -.12, y, .445, .022), box(.055, .17, .57, p.glass, .584, y, -.04, .022),
        box(.82, .024, .080, roof, -.12, y - .105, .452, .012));
    }
    if (id === "b-crm" || id === "ai") {
      for (const dx of [-.48, -.23, .02, .52]) pieces.push(box(.041, height - .16, .068, roof, dx, height / 2, .475, .02));
      pieces.push(box(.65, .14, .56, p.ink, -.21, height + .095, -.13, .032));
      for (let i = 0; i < 4; i++) pieces.push(box(.085, .022, .43, p.glass, -.43 + i * .145, height + .173, -.13, .01));
    } else if (id === "reenergy") {
      const collector = box(.70, .048, .52, p.glass, -.1, height + .163, -.06, .03);
      collector.rotation.x = .27;
      pieces.push(box(.66, .11, .41, p.ink, -.1, height + .075, -.06, .023), collector);
      for (const dx of [-.46, -.20, .06]) pieces.push(box(.04, .40, .08, p.chalk, dx, .58, .487, .015));
    } else {
      pieces.push(box(1.24, .10, .29, roof, 0, Math.min(height - .13, .65), .48, .035));
      pieces.push(box(.70, .055, .026, id === "starcars" ? p.coral : p.warm, -.14, Math.min(height - .13, .65), .628, .01));
      if (id === "starcars") pieces.push(box(.64, .05, .58, p.chalk, .22, height + .06, -.10, .023));
    }
    addStatic(building, pieces);
    group.add(building);
    return building;
  }
  function addStatic(group: T.Group, pieces: T.Mesh[]) {
    const batches = new Map<T.Material, T.BufferGeometry[]>();
    for (const piece of pieces) {
      const material = piece.material as T.Material;
      piece.updateMatrix();
      piece.geometry.applyMatrix4(piece.matrix);
      const geometries = batches.get(material) ?? [];
      geometries.push(piece.geometry);
      batches.set(material, geometries);
    }
    for (const [material, geometries] of batches) {
      if (geometries.length === 1) group.add(solid(geometries[0], material));
      else {
        group.add(solid(mergeGeometries(geometries), material));
        geometries.forEach(geometry => geometry.dispose());
      }
    }
  }
  function planter(group: T.Group, x: number, z: number) {
    group.add(box(.54, .14, .52, roof, x, .07, z),
      solid(new T.SphereGeometry(.23, 9, 6).scale(.87, 1.32, .83), garden, x, .33, z),
      solid(new T.SphereGeometry(.084, 7, 5), p.warm, x + .15, .41, z + .05));
  }
  function lamp(group: T.Group, x: number, z: number) {
    group.add(solid(new T.CylinderGeometry(.035, .084, .91, 7), p.ink, x, .46, z),
      solid(new T.SphereGeometry(.11, 8, 6), p.warm, x, .98, z));
  }
  function citizen(material = p.coral, alien = false) {
    const figure = new T.Group();
    const head = solid(new T.SphereGeometry(.18, 10, 8), alien ? p.crystal : p.chalk, 0, .60, .025);
    const coat = box(.28, .31, .22, material, 0, .34, 0, .09);
    const legs = [-1, 1].map(side => box(.085, .24, .12, p.ink, side * .08, .12));
    figure.add(head, coat, ...legs);
    const arm = box(.092, .25, .092, material, .189, .36, 0, .04);
    arm.geometry.translate(0, -.08, 0);
    figure.add(arm, solid(new T.SphereGeometry(.028, 6, 5), p.ink, -.065, .62, .178),
      solid(new T.SphereGeometry(.028, 6, 5), p.ink, .065, .62, .178));
    return { figure, arm, move(t: number) { legs.forEach((leg, i) => { leg.rotation.x = Math.sin(t * 8 + i * Math.PI) * .45; }); }};
  }
  function signalWire(group: T.Group, start: T.Vector3, end: T.Vector3, offset: number, live = () => true) {
    const line = new T.LineCurve3(start, end);
    group.add(solid(new T.TubeGeometry(line, 5, .027, 5, false), accent));
    const packet = solid(new T.SphereGeometry(.093, 8, 6), p.warm);
    group.add(packet);
    animate.push(t => {
      packet.visible = live();
      if (packet.visible) packet.position.copy(start).lerp(end, path(t * .44 + offset, 1));
    });
    return packet;
  }
  function vessel(cargo = false) {
    const boat = new T.Group();
    const hull = solid(new T.CapsuleGeometry(.23, .82, 5, 9), p.coral, 0, .15, 0);
    hull.rotation.x = Math.PI / 2;
    hull.scale.y = 1.34;
    boat.add(hull, box(.39, .14, 1.04, p.chalk, 0, .29), box(.27, .19, .36, p.glass, 0, .45, -.31));
    if (cargo) for (const x of [-.1, .13]) for (const z of [-.04, .28]) boat.add(box(.20, .19, .28, x > 0 ? p.warm : p.sea, x, .43, z));
    return boat;
  }

  // The campus is a clear area around the reused project landmark. Loops run outside its footprint.
  bounds.push({ normal: north, radius: id === "home" ? .19 : .29, height: id === "ai" ? 6.3 : 4.8 });
  const centralTown = id === "jalapeno" || id === "cardevo";
  const town = district(centralTown ? 0 : -.38, centralTown ? 0 : .045, .089, 3.4);
  let serviceSite = town;

  let mainPoint: T.Vector3 | undefined;
  if (id === "starcars") {
    booth(town, -.62, 0, 1.31);
    booth(town, .65, .2, .98, p.coral);
    town.add(box(2, .15, .97, p.ink, 0, .69, 1.15));
    for (let x = -.84; x <= .84; x += .28) town.add(box(.14, .032, .95, p.warm, x, .78, 1.15));
    const container = district(.44, .17, .10, 3.4);
    serviceSite = container;
    container.add(box(2.21, .15, 1.72, roof, 0, .08), box(.86, .69, 1.64, p.coral, -.48, .48),
      box(.86, .12, 1.64, p.chalk, -.48, .88), box(.89, .66, .09, p.ink, -.48, .48, .855));
    const hoist = new T.Group();
    hoist.position.set(.63, .2, -.55);
    hoist.add(box(.12, 1.58, .16, p.ink, 0, .79), box(1.33, .14, .18, p.chalk, -.46, 1.59));
    const cargo = box(.50, .38, .56, p.sea, -.89, .35, 0);
    hoist.add(cargo);
    container.add(hoist);
    let signalTime = -20;
    let time = 0;
    animate.push(t => {
      time = t;
      hoist.rotation.y = Math.sin(t * .67) * .66;
      cargo.position.y = .35 + T.MathUtils.smoothstep(Math.sin(t * .9), -.33, .93) * .76;
      if (t - signalTime < 4) cargo.rotation.y = t * .7;
    });
    secret(hoist, "chest", () => { signalTime = time; });
    const champion = makeCar(p, true).root;
    champion.position.set(-.48, .19, 1.14);
    champion.scale.setScalar(.62);
    champion.traverse(item => { if (item instanceof T.Mesh && item.material === p.coral) item.material = p.gold; });
    container.add(champion);
    secret(champion, "gold", () => effects.alert("horn"));
    const signal = solid(new T.SphereGeometry(.22, 11, 7), p.warm, .63, .31, 1.02);
    container.add(signal);
    secret(signal, "horn", () => effects.alert("horn"));
    const door = new T.Group();
    door.position.set(-.48, .25, .923);
    for (let i = 0; i < 6; i++) door.add(box(.92, .094, .042, i === 0 ? p.chalk : p.ink, 0, i * .096, 0, .021));
    container.add(door);
    let garageOpen = false, doorClock = 0;
    const garage = switchPanel(container, -.99, 1.02, "garageDoor", () => {
      garageOpen = !garageOpen;
      garage.display(garageOpen);
      if (effects.reducedMotion?.()) door.position.y = garageOpen ? .85 : .25;
      effects.notice(garageOpen ? "garageOpen" : "garageClosed");
    });
    animate.push(t => {
      door.position.y = T.MathUtils.damp(door.position.y, garageOpen ? .85 : .25, 8, Math.min(.10, t - doorClock));
      doorClock = t;
    });
    const road = lane("road", .67, frontNormal, .86) ?? lane("road", .61);
    if (road) {
      const roadSpawn = container.position.clone().normalize();
      let index = 0;
      for (let i = 1; i < road.directions.length; i++) {
        if (roadSpawn.dot(road.directions[i]) > roadSpawn.dot(road.directions[index])) index = i;
      }
      switchPanel(container, .28, 1.5, "driveTrack", () => effects.drive?.(road, road.distances[index]));
      for (let i = 0; i < (low ? 3 : 5); i++) {
        const car = makeCar(p, true).root;
        car.scale.setScalar(i === 0 ? .73 : .53);
        if (i === 0) {
          const deck = box(.86, .22, 1.43, p.ink, 0, .45, -.32);
          const payload = makeCar(p, true).root;
          payload.position.set(0, .56, -.34);
          payload.scale.setScalar(.48);
          car.add(deck, payload);
          secret(car, "ramp", () => effects.alert("horn"));
        }
        traffic.add(car, road, 2.42, i / (low ? 3 : 5), .17);
      }
    }
    const tide = lane("water", .16, new T.Vector3(.72, .1, -.70).normalize());
    const freight = district(-.76, .29, .10, 2.4);
    freight.add(box(2.17, .18, 1.27, roof, 0, .08), box(.68, .46, .89, p.coral, .58, .34),
      box(.68, .53, .85, p.glass, -.52, .38), box(.092, 1.26, .12, p.chalk, .86, .69, -.57),
      box(1.3, .11, .11, p.warm, .23, 1.31, -.57));
    traffic.add(vessel(true), tide, .85, .18);
  } else if (id === "reenergy") {
    const gardenPad = district(.35, .16, .10, 3.6);
    const sunPanels = new T.Group();
    gardenPad.add(sunPanels);
    for (const x of [-.95, 0, .95]) for (const z of [-.59, .2, .99]) {
      const panel = new T.Group();
      panel.position.set(x, .5, z);
      panel.add(box(.74, .062, .53, p.ink), box(.67, .026, .46, p.glass, 0, .044),
        box(.021, .032, .45, p.chalk, 0, .059), box(.68, .033, .018, p.chalk, 0, .060));
      panel.rotation.x = .52;
      sunPanels.add(panel);
      gardenPad.add(box(.084, .47, .081, p.ink, x, .25, z));
    }
    const wind = district(-.34, -.20, .09, 4);
    for (const [i, x] of [-1, 0, 1].entries()) {
      const mill = new T.Group();
      mill.position.set(x * 1.24, 0, i * -.28);
      mill.add(solid(new T.CylinderGeometry(.053, .13, 1.91 + i * .17, 10), p.chalk, 0, .95 + i * .085));
      const rotor = new T.Group();
      rotor.position.set(0, 1.96 + i * .17, .16);
      rotor.add(solid(new T.SphereGeometry(.128, 10, 8), p.ink));
      for (let j = 0; j < 3; j++) {
        const blade = new T.Group();
        blade.rotation.z = j * ring / 3;
        blade.add(box(.12, .82, .065, p.chalk, 0, .47), box(.099, .12, .064, p.coral, 0, .79));
        rotor.add(blade);
      }
      mill.add(rotor);
      wind.add(mill);
      animate.push(t => { rotor.rotation.z = t * (1.63 + i * .25); });
    }
    const storage = district(.23, -.37, .091, 2.4);
    serviceSite = storage;
    booth(storage, 0, 0, 1.38, p.moss);
    for (const x of [-.73, .73]) storage.add(box(.34, .91, .37, p.ink, x, .47),
      box(.20, .61, .08, accent, x, .55, .22));
    const connected = [effects.has("grid"), effects.has("grid"), effects.has("grid")];
    let online = effects.has("grid");
    const load = district(.08, .46, .10, 2.4);
    const loadLight = new T.MeshLambertMaterial({ color: 0xa9e8cb, emissive: 0x4adca9, emissiveIntensity: 0 });
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * .71;
      load.add(box(.57, .76, .65, p.ink, x, .39, -.15, .065),
        box(.44, .40, .055, loadLight, x, .45, .18, .02),
        box(.58, .09, .69, p.chalk, x, .81, -.15, .033));
    }
    const switchboard = switchPanel(load, 0, .65, "gridSelector", () => {
      if (!connected.every(Boolean)) { effects.notice("gridWaiting"); return; }
      online = !online;
      if (online) effects.find("grid");
      switchboard.display(online);
      updatePower();
      effects.notice(online ? "gridOnline" : "gridOffline");
    });
    switchboard.display(online);
    const sources = [
      switchPanel(wind, -.13, .7, "wind", () => connect(0)),
      switchPanel(gardenPad, .06, 1.48, "solar", () => connect(1)),
      switchPanel(storage, .54, .75, "battery", () => connect(2)),
    ];
    function connect(index: number) {
      connected[index] = !connected[index];
      if (!connected[index]) online = false;
      sources[index].display(connected[index]);
      switchboard.display(online);
      updatePower();
    }
    function updatePower() {
      loadLight.emissiveIntensity = online ? .95 : 0;
      loadLight.color.setHex(online ? 0xa9e8cb : 0x34495a);
    }
    sources.forEach((source, i) => source.display(connected[i]));
    updatePower();
    animate.push(t => {
      sunPanels.children.forEach(panel => { panel.rotation.x = connected[1] ? .47 + .20 * Math.sin(t * .17) : .14; });
      accent.emissiveIntensity = online ? .83 + .09 * Math.sin(t * 1.9) : .16;
    });
    const feedPoint = (group: T.Group) => group.position.clone().multiplyScalar(1.037);
    signalWire(root, feedPoint(wind), feedPoint(storage), .25, () => connected[0] && connected[2]);
    signalWire(root, feedPoint(gardenPad), feedPoint(storage), .72, () => connected[1] && connected[2]);
    signalWire(root, feedPoint(storage), feedPoint(load), .52, () => online);
    for (const x of [-.73, .66]) booth(town, x, 0, .96, p.chalk);
    const loop = lane("walk", .58);
    for (let i = 0; i < 3; i++) {
      const worker = citizen(i ? p.sea : p.warm);
      traffic.add(worker.figure, loop, .47, i * .33, 0, worker.move);
    }
  } else if (id === "b-crm") {
    for (let i = 0; i < 4; i++) booth(town, (i % 2 - .5) * 1.68, (Math.floor(i / 2) - .5) * 1.39, 1.25 + i * .50, i % 2 ? p.chalk : wall);
    const data = district(.42, .21, .13, 4.2);
    serviceSite = data;
    const stack = booth(data, 0, .13, 2.59, p.ink);
    const bars: T.Mesh[] = [];
    for (let i = 0; i < 7; i++) {
      const line = box(.105, .62, .057, i % 2 ? p.crystal : p.warm, (i - 3) * .143, .53, .61);
      bars.push(line);
      data.add(line);
    }
    const sides = [-1.25, 1.25].map(x => booth(data, x, -.21, 1.36, roof));
    let route = 0;
    const delivered = new Set<number>();
    const relay = sides.map((tower, i) => {
      const status = new T.MeshLambertMaterial({ color: 0x302b49, emissive: 0x51d5c9, emissiveIntensity: 0 });
      data.add(box(.37, .15, .06, status, tower.position.x, .93, .29, .023));
      signalWire(data, stack.position.clone().add(new T.Vector3(0, 1.31, .28)),
        tower.position.clone().add(new T.Vector3(0, .78, .40)), i * .56, () => i === route - 1);
      return status;
    });
    const router = switchPanel(data, .03, .98, "crmRoute", () => {
      route = (route + 1) % 3;
      router.display(route !== 0);
      if (route) {
        delivered.add(route);
        relay[route - 1].emissiveIntensity = .79;
        relay[route - 1].color.setHex(0x8acabd);
      }
      if (delivered.size === 2) {
        effects.find("leads");
        effects.notice("crmDelivered");
      } else effects.notice("crmWaiting");
    });
    animate.push(t => bars.forEach((bar, i) => {
      bar.scale.y = .28 + Math.max(0, Math.sin(t * (route ? 3.2 : 1.1) + i)) * .99;
      bar.position.y = .29 + bar.scale.y * .31;
    }));
    const walk = lane("walk", .59, frontNormal, .87);
    for (let i = 0; i < 3; i++) {
      const operator = citizen(i % 2 ? p.sea : p.warm);
      traffic.add(operator.figure, walk, .66, i * .34, 0, operator.move);
    }
  } else if (id === "ai") {
    const repair = district(.41, .15, .115, 3.8);
    serviceSite = repair;
    for (let i = 0; i < 3; i++) {
      const console = booth(repair, (i - 1) * 1.15, -.32, 1.4 + i * .35, i % 2 ? roof : p.ink);
      console.add(box(.59, .33, .07, p.crystal, 0, .94, .49));
    }
    const alien = citizen(p.sea, true);
    alien.figure.position.set(-.6, 0, .68);
    repair.add(alien.figure);
    let waving = false;
    secret(alien.figure, "robot", () => { waving = !waving; });
    const repairBot = new T.Group();
    repairBot.position.set(.6, .28, .63);
    repairBot.add(box(.47, .29, .40, p.chalk), box(.34, .12, .065, p.crystal, 0, .045, .216),
      box(.086, .38, .083, p.ink, -.25, .24));
    repair.add(repairBot);
    animate.push(t => {
      alien.arm.rotation.z = -(.33 + (waving ? 1.05 : .48) * Math.sin(t * 7));
      repairBot.rotation.z = Math.sin(t * 3) * .16;
      repairBot.position.y = .42 + Math.sin(t * 1.8) * .21;
    });
    const portal = district(-.36, -.19, .111, 3.1);
    const anomaly = solid(new T.TorusGeometry(.91, .12, 10, 32), p.crystal, 0, 1.13);
    portal.add(anomaly, box(2.07, .23, 1.36, p.ink, 0, .12));
    const gate = solid(new T.IcosahedronGeometry(.43, 1), p.gold, 0, 1.14);
    portal.add(gate);
    const portalLight = new T.MeshBasicMaterial({ color: 0xa3f3d0, side: T.DoubleSide, transparent: true, opacity: .54, depthWrite: false });
    const curtain = solid(new T.CircleGeometry(.82, 30), portalLight, 0, 1.13, .005);
    curtain.visible = false;
    portal.add(curtain);
    let started = -20, time = 0;
    interactive.push({ root: portal, prompt: "portal", action: () => { started = time; curtain.visible = true; effects.portal(); } });
    animate.push(t => {
      time = t;
      const active = t - started < 2.25;
      curtain.visible = active;
      if (active) curtain.scale.setScalar(.84 + Math.sin(t * 4) * .11);
      gate.rotation.set(t * .42, t, t * .6);
      gate.position.y = 1.14 + Math.sin(t * 2.4) * .19;
      gate.scale.setScalar(active ? 1.18 : 1);
    });
    for (const x of [-.8, .68]) booth(town, x, .15, 1.63, p.ink);
    const path = lane("walk", .68);
    for (let i = 0; i < 3; i++) {
      const drone = citizen(i % 2 ? p.chalk : p.coral, true);
      traffic.add(drone.figure, path, .49, i / 3, 0, drone.move);
    }
  } else if (id === "motomizer") {
    const factory = district(.39, .17, .14, 4.1);
    serviceSite = factory;
    factory.add(box(3.87, .21, 2.63, roof, 0, .12), box(3.71, 1.04, .14, wall, 0, .59, -1.16),
      box(.23, 1.12, 2.41, wall, -1.71, .63), box(.20, 1.17, 2.41, wall, 1.72, .65),
      box(3.79, .13, .89, p.coral, 0, 1.32, -.80));
    for (let i = 0; i < 8; i++) factory.add(box(.21, .16, .92, p.ink, (i - 3.5) * .38, .36, .31));
    const manufacture = makeCar(p, true).root;
    manufacture.scale.setScalar(.42);
    manufacture.position.set(-1.3, .44, .31);
    factory.add(manufacture);
    const arms = [-.85, .43, 1.10].map(x => {
      const spindle = new T.Group();
      spindle.position.set(x, .34, -.48);
      spindle.add(solid(new T.CylinderGeometry(.15, .18, .28, 10), p.ink, 0, .12),
        box(.11, .71, .12, p.warm, 0, .48));
      const pivot = new T.Group();
      pivot.position.set(0, .80, 0);
      pivot.add(box(.105, .74, .12, p.warm, 0, .34), box(.19, .12, .19, p.ink, 0, .71));
      spindle.add(pivot);
      factory.add(spindle);
      return { spindle, pivot };
    });
    let running = effects.has("cones");
    let beltTime = 0, clock = 0;
    const power = switchPanel(factory, 1.08, 1.1, "linePower", () => {
      running = !running;
      if (running) effects.find("cones");
      power.display(running);
      effects.notice(running ? "lineOnline" : "lineOffline");
    }, .22);
    power.display(running);
    animate.push(t => {
      if (running) beltTime += Math.min(.12, t - clock);
      clock = t;
      const cycle = path(beltTime * .34, 1);
      manufacture.position.x = (cycle - .5) * 2.42;
      manufacture.scale.setScalar(.41);
      arms.forEach(({ spindle, pivot }, i) => {
        spindle.rotation.y = Math.sin(beltTime * 2.1 + i) * .45;
        pivot.rotation.x = .43 + Math.sin(beltTime * 3 + i) * .61;
      });
    });
    booth(town, -.66, 0, 1.69); booth(town, .72, .07, 1.24, p.ink);
    for (const x of [-1.02, .95]) town.add(solid(new T.CylinderGeometry(.15, .23, 2.37, 13), p.coral, x, 1.25, -.53));
    const smoke = new T.InstancedMesh(new T.SphereGeometry(.25, 8, 6), new T.MeshLambertMaterial({ color: 0x9994a0, transparent: true, opacity: .69, depthWrite: false }), low ? 7 : 13);
    const dummy = new T.Object3D();
    town.add(smoke);
    animate.push((t, effects) => {
      smoke.visible = running && (effects || !low);
      if (!smoke.visible) return;
      for (let i = 0; i < smoke.count; i++) {
        const phase = path(t * .64 + i * .22, 1);
        dummy.position.set((i % 2 ? 1.02 : -.96) + phase * .71, 2.48 + phase * 1.41, -.53 + Math.sin(t + i) * .18);
        dummy.scale.setScalar(Math.sin(phase * Math.PI) * 1.44);
        dummy.updateMatrix();
        smoke.setMatrixAt(i, dummy.matrix);
      }
      smoke.instanceMatrix.needsUpdate = true;
    });
    const service = lane("road", .63, frontNormal, .89);
    const tug = makeCar(p, true).root;
    tug.scale.setScalar(.49);
    tug.add(box(.10, .56, .10, p.ink, -.25, .78, .56), box(.10, .56, .10, p.ink, .25, .78, .56));
    traffic.add(tug, service, .83, .2);
  } else if (id === "beatmarket") {
    const club = district(.40, .02, .14, 3.3);
    serviceSite = club;
    const beats = new T.Group();
    club.add(box(3.84, .21, 2.51, p.ink, 0, .11), box(3.24, .17, .54, p.coral, 0, .48, -.68), beats);
    const led = [p.crystal, p.warm, accent, p.coral];
    const bars = Array.from({ length: 12 }, (_, i) => {
      const bar = box(.14, .91, .11, led[i % 4], (i - 5.5) * .228, .86, -.92);
      beats.add(bar);
      return bar;
    });
    const dj = citizen(p.coral);
    dj.figure.position.set(0, .31, -.53);
    club.add(dj.figure);
    const crowdCount = low ? 22 : 43;
    const dancers = new T.InstancedMesh(new T.CapsuleGeometry(.13, .28, 4, 7), new T.MeshLambertMaterial({ color: 0xffffff }), crowdCount);
    const dance = new T.Object3D();
    club.add(dancers);
    const rays = new T.Group();
    const beam = new T.MeshBasicMaterial({ color: 0xcd8bf4, transparent: true, opacity: .27, side: T.DoubleSide, depthWrite: false });
    for (const x of [-1.25, 1.25]) {
      const light = solid(new T.ConeGeometry(.36, 3.1, 10, 1, true), beam, x, 1.82, -.55);
      rays.add(light);
    }
    club.add(rays);
    const spark = new T.InstancedMesh(new T.IcosahedronGeometry(.073, 0), p.warm, low ? 18 : 39);
    spark.frustumCulled = false;
    club.add(spark);
    let style = 0, encore = -20, clock = 0;
    secret(dj.figure, "concert", () => { style = (style + 1) % 3; encore = clock; effects.beat(style); });
    animate.push((t, fx) => {
      clock = t;
      const last = t - encore, schedule = path(t + 4, 49);
      const burst = last < 4.2 ? last : schedule > 32 && schedule < 35 ? schedule - 32 : -1;
      spark.visible = fx && burst > .24;
      if (spark.visible) {
        for (let i = 0; i < spark.count; i++) {
          const age = path(burst * .78 + (i % 3) * .24, 1);
          const angle = i * 2.39996;
          dance.position.set(Math.cos(angle) * age * 1.45, 2.21 + 1.5 * Math.sin(age * Math.PI), -.63 + Math.sin(angle) * age * 1.28);
          dance.rotation.set(angle,0,0);
          dance.scale.setScalar(Math.sin(age * Math.PI) * 1.39);
          dance.updateMatrix();
          spark.setMatrixAt(i, dance.matrix);
        }
        spark.instanceMatrix.needsUpdate = true;
      }
      dance.scale.setScalar(1);
      dance.rotation.set(0,0,0);
      const pulse = 2.95 + style * .47;
      bars.forEach((bar, i) => { bar.scale.y = .2 + Math.abs(Math.sin(t * pulse + i * .81)) * 1.12; });
      dj.arm.rotation.z = -1.15 + Math.sin(t * pulse) * .62;
      beam.color.setHex([0xcd8bf4, 0x69e5df, 0xf4b752][style]);
      rays.visible = fx;
      rays.rotation.z = .23 * Math.sin(t * 1.44);
      for (let i = 0; i < dancers.count; i++) {
        dance.position.set((i % 9 - 4) * .365 + .03 * Math.sin(t * pulse + i), .47 + (Math.sin(t * pulse * 2 + i) + 1) * .071, Math.floor(i / 9) * .39 -.21);
        dance.rotation.z = .25 * Math.sin(t * pulse + i);
        dance.updateMatrix();
        dancers.setMatrixAt(i, dance.matrix);
        if (t === 0) dancers.setColorAt(i, led[i % led.length].color);
      }
      dancers.instanceMatrix.needsUpdate = true;
    });
    for (const x of [-.81, .62]) booth(town, x, 0, 1.04, x < 0 ? p.coral : p.sea);
    const vinyl = solid(new T.CylinderGeometry(.29, .29, .05, 22), p.rubber, .24, 1.2, .51);
    town.add(vinyl, solid(new T.CylinderGeometry(.10, .10, .055, 17), p.coral, .24, 1.2, .51));
    secret(vinyl, "billboard", () => { style = (style + 1) % 3; effects.beat(style); });
  } else if (id === "cardevo") {
    const titanium = new T.MeshStandardMaterial({ color: 0xb6c8d2, metalness: .52, roughness: .33 });
    const porcelain = new T.MeshStandardMaterial({ color: 0xd1d6d7, roughness: .58 });
    const cobalt = new T.MeshStandardMaterial({ color: 0x294860, metalness: .34, roughness: .46 });
    const bronze = new T.MeshStandardMaterial({ color: 0xb28160, metalness: .39, roughness: .44 });
    const midnight = new T.MeshLambertMaterial({ color: 0x19364d });
    const plaza = [
      box(5.16, .16, 4.78, cobalt, 0, .088, -.36, .19),
      box(4.94, .065, 4.58, porcelain, 0, .198, -.36, .15),
      box(4.67, .026, .057, bronze, 0, .237, 1.52, .011),
    ];
    for (const x of [-2.23, 2.23]) plaza.push(box(.054, .026, 3.78, bronze, x, .234, -.25, .012));
    for (const z of [.32, .67, 1.02]) plaza.push(box(.90, .016, .029, bronze, -1.21, .235, z, .007));
    addStatic(town, plaza);
    const civic = new T.Group();
    civic.position.set(.1, .24, -1.17);
    town.add(civic);
    for (let i = 0; i < 3; i++) {
      const tower = new T.Group();
      const height = [2.43, 3.77, 2.80][i];
      tower.position.set((i - 1) * 1.18, 0, -.27 - (i % 2) * .33);
      tower.rotation.y = (1 - i) * .16;
      const pieces = [
        box(1.53, height, .69, i === 1 ? titanium : cobalt, 0, height / 2, 0, .22),
        box(1.28, height - .29, .10, i === 1 ? midnight : p.glass, 0, height / 2, .331, .17),
        box(.79, .42, .083, p.ink, 0, .22, .4, .08),
      ];
      for (let y = .71; y < height - .29; y += .27) pieces.push(box(1.17, .048, .054, i === 1 ? bronze : titanium, 0, y, .403, .016));
      if (i === 1) {
        pieces.push(box(1.14, .078, .10, p.glass, 0, height - .32, .38, .028),
          box(1.14, .078, .10, p.warm, 0, height - .43, .38, .028));
      }
      addStatic(tower, pieces);
      civic.add(tower);
    }
    addStatic(civic, [box(4.02, .15, 1.37, titanium, 0, .94, .33, .078),
      box(3.86, .095, .098, bronze, 0, .905, 1.03, .042),
      box(3.66, .05, .84, p.glass, 0, 1.059, .34, .035)]);
    bounds.push({ normal: north, radius: .16, height: 4.3 });
    const wallet = new T.Group();
    wallet.position.set(.91, .23, .52);
    wallet.rotation.y = -.16;
    const display = new T.MeshLambertMaterial({ color: 0x152f42, emissive: 0x315064, emissiveIntensity: .26 });
    wallet.add(box(.92, 1.45, .22, titanium, 0, .79, 0, .15),
      box(.79, 1.29, .047, display, 0, .79, .122, .13), box(.27, .028, .039, p.ink, 0, 1.363, .151, .014));
    town.add(wallet);
    const walletCards = new T.Group();
    walletCards.position.set(0, .84, .164);
    wallet.add(walletCards);
    const passMat = new T.MeshLambertMaterial({ color: 0x6fa8ab, emissive: 0x4bb3aa, emissiveIntensity: .35 });
    const receipt = box(.62, .39, .039, passMat, 0, -.08, .005, .05);
    walletCards.add(box(.60, .35, .026, bronze, 0, .13, -.003, .05),
      box(.61, .35, .028, cobalt, 0, .045, .016, .05), receipt);
    const marks = [-.16, .006].map(x => solid(new T.CircleGeometry(.059, 12), p.warm, x, -.155, .028));
    walletCards.add(...marks);
    const logo = document.createElement("canvas");
    logo.width = 256; logo.height = 72;
    const label = logo.getContext("2d");
    if (label) {
      label.fillStyle = "#e8e6d5";
      label.font = "600 43px system-ui";
      label.textAlign = "center";
      label.textBaseline = "middle";
      label.fillText("Cardevo", 128, 36);
      const texture = new T.CanvasTexture(logo);
      texture.colorSpace = T.SRGBColorSpace;
      textures.push(texture);
      const stamp = solid(new T.PlaneGeometry(.54, .15), new T.MeshBasicMaterial({ map: texture, transparent: true }), 0, -.024, .026);
      walletCards.add(stamp);
      civic.add(solid(new T.PlaneGeometry(1.65, .41), stamp.material, 0, 1.20, 1.036));
    }

    let walletMode: "apple" | "google" = "apple";
    const venueIds = ["cardevoBrew", "cardevoRide"] as const;
    function updateWallet() {
      walletCards.visible = effects.has("cardevoPass");
      const walletSeen = effects.has("cardevoWallet");
      issuer.display(walletCards.visible);
      apple.display(walletSeen && walletMode === "apple");
      google.display(walletSeen && walletMode === "google");
      passMat.color.setHex(walletMode === "apple" ? 0x465a6e : 0x5baf96);
      passMat.emissive.setHex(walletMode === "apple" ? 0x284d75 : 0x1c8061);
      marks.forEach((mark, i) => { mark.visible = effects.has(venueIds[i]); });
      reward.display(effects.has("cardevoReward"));
    }
    function showWallet(platform: typeof walletMode) {
      if (!effects.has("cardevoPass")) { effects.notice("passNeeded"); return; }
      walletMode = platform;
      effects.find("cardevoWallet");
      updateWallet();
      effects.notice(platform === "apple" ? "appleDemo" : "googleDemo");
    }
    const issuer = switchPanel(town, -.62, .81, "cardIssue", () => {
      effects.find("cardevoPass"); updateWallet();
    }, .23);
    const apple = switchPanel(town, .54, 1.39, "walletApple", () => showWallet("apple"), .23);
    const google = switchPanel(town, 1.20, 1.39, "walletGoogle", () => showWallet("google"), .23);
    const reward = switchPanel(town, 1.84, .60, "cardReward", () => {
      if (!venueIds.every(effects.has)) { effects.notice(effects.has("cardevoPass") ? "twoStamps" : "passNeeded"); return; }
      effects.find("cardevoReward");
      updateWallet();
      effects.notice("loyaltyComplete");
    }, .23);
    for (const [i, findId] of venueIds.entries()) {
      const venue = district(i === 0 ? -.34 : .37, .21, .08, 2.3);
      if (i === 1) serviceSite = venue;
      const tile = i === 0 ? bronze : cobalt;
      addStatic(venue, [box(2.88, .14, 2.21, tile, 0, .083, 0, .11),
        box(2.46, .14, 1.54, titanium, 0, 1.31, -.2, .095),
        box(2.17, 1.14, .91, porcelain, 0, .71, -.43, .12),
        box(2.02, .53, .075, p.glass, 0, .86, .047, .086),
        box(2.28, .10, .43, tile, 0, .65, .33, .055)]);
      const host = citizen(i === 0 ? p.coral : p.sea);
      host.figure.position.set(-.69, .17, .55);
      venue.add(host.figure);
      const stamp = switchPanel(venue, .55, .69, "cardStamp", () => {
        if (!effects.has("cardevoPass")) { effects.notice("passNeeded"); return; }
        effects.find(findId); stamp.display(true); updateWallet();
      }, .15);
      stamp.display(effects.has(findId));
      animate.push(t => { host.arm.rotation.z = -.67 + Math.sin(t * 2.2 + i) * .27; });
    }
    const tracks = [
      new T.Vector3(-2.5, .85, -2.70), new T.Vector3(-2.76, .58, -.23),
      new T.Vector3(-.92, .48, 1.91), new T.Vector3(1.86, .48, 1.93),
      new T.Vector3(2.68, .58, -.16), new T.Vector3(2.25, .85, -2.72),
    ];
    const route = new T.CatmullRomCurve3(tracks, true, "centripetal");
    town.add(solid(new T.TubeGeometry(route, 68, .051, 6, true), titanium));
    const tram = new T.Group();
    tram.add(box(.25, .22, .64, titanium, 0, .143, 0, .10), box(.21, .11, .45, p.glass, 0, .215, .037, .054),
      box(.12, .055, .03, p.warm, 0, .142, .33, .018));
    town.add(tram);
    const axis = new T.Vector3();
    animate.push(t => {
      const progress = path(t * .048 + .33, 1);
      tram.position.copy(route.getPointAt(progress, output));
      route.getTangentAt(progress, axis);
      tram.rotation.y = Math.atan2(axis.x, axis.z);
    });
    updateWallet();
    town.updateMatrix();
    mainPoint = new T.Vector3(0, 1.27, -.22).applyMatrix4(town.matrix);
  } else if (id === "jalapeno") {
    town.add(box(4.03,.19,2.61,roof,0,.10),box(3.58,.14,2.23,wall,0,.25));
    const trailer = new T.Group();
    trailer.position.set(-.67,.32,-.21);
    trailer.add(box(1.69,.88,.90,p.coral,0,.60,0,.22),box(1.24,.45,.07,p.ink,0,.69,.451),
      box(1.25,.10,.38,p.chalk,0,.55,.63),box(1.23,.066,.45,p.warm,0,.98,.65));
    for (const x of [-.55,.57]) {
      const tire = solid(new T.CylinderGeometry(.21,.21,.115,14),p.rubber,x,.18,.453);
      tire.rotateX(Math.PI/2);
      trailer.add(tire);
    }
    town.add(trailer);
    const wordmark = document.createElement("canvas");
    wordmark.width=256; wordmark.height=64;
    const color=wordmark.getContext("2d")!;
    color.fillStyle="#f8d28f"; color.textAlign="center"; color.font="bold 33px system-ui";
    color.fillText("JALAPENO",128,42,242);
    const label = new T.CanvasTexture(wordmark);
    label.colorSpace=T.SRGBColorSpace;
    town.add(solid(new T.PlaneGeometry(1.29,.34),new T.MeshBasicMaterial({map:label,transparent:true,depthWrite:false}),-.66,1.60,.32));
    const cook=citizen(p.chalk);
    cook.figure.position.set(-.32,.26,.60);
    town.add(cook.figure);
    animate.push(t=>{cook.arm.rotation.z=-.77+Math.sin(t*5)*.63;});
    for(const x of [.40,1.20]) {
      town.add(solid(new T.CylinderGeometry(.22,.22,.08,15),p.chalk,x,.58,.67),
        solid(new T.CylinderGeometry(.034,.063,.33,7),p.ink,x,.38,.67));
      for(const side of [-1,1]) town.add(box(.20,.21,.21,p.sea,x,.34,.68+side*.32));
    }
    for(const [x,z] of [[-1.34,-1],[1.37,.92]]) {
      lamp(town,x,z); planter(town,x,z+.18);
    }
    const grill = box(.52,.45,.52,p.ink,1.25,.52,-.48);
    town.add(grill,solid(new T.SphereGeometry(.14,9,5),p.gold,1.25,.79,-.48));
    kitchen(town, .32, "jalapenoOrder", 1.34, -.03);
    const steam = [0,1,2].map(i=>solid(new T.SphereGeometry(.11,8,6),p.chalk,1.25,.85+i*.16,-.48));
    town.add(...steam);
    animate.push((t,fx)=>steam.forEach((puff,i)=>{
      const a=path(t*.64+i*.31,1);
      puff.visible=fx; puff.position.y=.85+a*.66; puff.position.x=1.25+Math.sin(t+i)*a*.17; puff.scale.setScalar(Math.sin(a*Math.PI));
    }));
    const guests = lane("walk",.58);
    for(let i=0;i<4;i++) {
      const diner=citizen(i%2?p.sea:p.coral);
      traffic.add(diner.figure,guests,.44,i/4,0,diner.move);
    }
    mainPoint=town.position.clone().addScaledVector(north,1.71);
    textures.push(label);
  } else if (id === "isto-kebab") {
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 1.06;
      booth(town, x, .11, .85, i % 2 ? p.coral : p.chalk);
      for (let j = 0; j < 6; j++) town.add(box(.16, .081, .51, j % 2 ? p.coral : p.chalk, x + (j - 2.5) * .16, .83, .72));
    }
    const cook = citizen(p.chalk);
    cook.figure.position.set(.75, .01, 1.09);
    town.add(cook.figure, solid(new T.CylinderGeometry(.25, .25, .08, 16), p.ink, .32, .54, 1.22),
      solid(new T.ConeGeometry(.18, .24, 11), p.coral, .32, .72, 1.22));
    kitchen(town, .04, "recipe", .28, 1.53);
    interactive.push({ root: cook.figure, prompt: "recipe", action: () => effects.notice("grillWaiting") });
    animate.push(t => { cook.arm.rotation.z = -1.03 + Math.sin(t * 4.1) * .34; });
    const plaza = district(.41, .16, .092, 2);
    serviceSite = plaza;
    for (let i = -1; i <= 1; i++) {
      lamp(plaza, i * .67, -.36);
      planter(plaza, i * .68, .56);
    }
    const walk = lane("walk", .61, frontNormal, .9);
    for (let i = 0; i < 4; i++) {
      const guest = citizen(i % 2 ? p.coral : p.sea);
      traffic.add(guest.figure, walk, .54, i / 4, 0, guest.move);
    }
  } else {
    const courtyard = [box(3.34, .18, 2.94, roof, 0, .072, .026, .18),
      box(3.21, .046, 2.80, p.chalk, 0, .172, .026, .15), box(.29, .016, 2.64, roof, 0, .199, .026, .04)];
    for (let i = -4; i <= 4; i++) courtyard.push(box(.094, .014, .146, p.warm, 0, .208, i * .27, .01));
    addStatic(town, courtyard);
    for (let i = 0; i < 4; i++) {
      const tower = booth(town, (i % 2 - .5) * 1.58, (Math.floor(i / 2) - .5) * 1.29, 1.49 + i * .46, i % 2 ? p.chalk : wall);
      tower.position.y = .202;
      if (i >= 2) {
        const deck = i === 2 ? p.glass : p.sea;
        const level = 1.55 + i * .46;
        addStatic(tower, [box(.71, .22, .62, deck, -.14, level, -.12, .07),
          box(.81, .071, .715, roof, -.14, level + .14, -.12, .046),
          box(.53, .024, .062, p.warm, -.14, level + .092, .19, .014)]);
      }
    }
    const runway = district(.40, .20, .098, 2.4);
    serviceSite = runway;
    runway.add(box(1.65, .14, 3.43, p.ink, 0, .08), box(1.53, .14, .75, wall, 1.33, .75, -.86),
      box(1.60, .12, .85, roof, 1.33, .872, -.86));
    for (const x of [.84, 1.82]) runway.add(box(.18, .63, .77, wall, x, .36, -.86));
    const tarmac = [box(1.03, .025, .93, roof, 0, .166, .087, .14)];
    for (let i = -2; i <= 2; i++) tarmac.push(box(.073, .018, .278, p.chalk, 0, .16, i * .59, .01));
    for (const x of [-.60, .60]) tarmac.push(box(.043, .023, 3.15, p.chalk, x, .164, 0, .011));
    const gate = new T.Group();
    for (let i = 0; i < 4; i++) gate.add(box(.83, .116, .047, i === 0 ? p.coral : p.ink, 1.32, .21 + i * .116, -.461, .015));
    runway.add(gate);
    let gateOpen = false, gateClock = 0;
    const gatePanel = switchPanel(runway, 1.95, -.37, "gateSwitch", () => {
      gateOpen = !gateOpen;
      gatePanel.display(gateOpen);
      if (effects.reducedMotion?.()) gate.position.y = gateOpen ? .61 : 0;
      effects.notice(gateOpen ? "gateOpen" : "gateClosed");
    });
    animate.push(t => {
      gate.position.y = T.MathUtils.damp(gate.position.y, gateOpen ? .61 : 0, 7, Math.min(.1, t - gateClock));
      gateClock = t;
    });
    addStatic(runway, tarmac);
    const shuttle = new T.Group();
    shuttle.add(solid(new T.CylinderGeometry(.261, .31, .20, 14), p.ink, 0, .23),
      solid(new T.CylinderGeometry(.21, .31, 1.12, 18), p.chalk, 0, .87),
      solid(new T.CylinderGeometry(.229, .244, .067, 18), p.coral, 0, 1.22),
      solid(new T.ConeGeometry(.214, .51, 18), p.coral, 0, 1.682));
    const port = solid(new T.CylinderGeometry(.089, .093, .034, 13), p.glass, 0, 1.10, .248);
    port.rotation.x = Math.PI / 2;
    shuttle.add(port);
    for (let i = 0; i < 3; i++) {
      const a = i * ring / 3;
      const wing = box(.11, .36, .26, roof, .274 * Math.sin(a), .42, .274 * Math.cos(a), .045);
      wing.rotation.set(.25, a, 0, "YXZ");
      shuttle.add(wing);
    }
    runway.add(shuttle);
    let launch = -50, time = 0;
    secret(shuttle, "launch", () => { launch = time; effects.alert("launch"); });
    animate.push(t => {
      time = t;
      const flight = t - launch;
      shuttle.position.y = flight < 5 ? Math.max(0, flight) ** 2 * .75 : 0;
    });
  }

  // Each district has a second silhouette and a reason to follow the coastline.
  function scenic(x: number, z: number, span: number, height: number) {
    const ideal = position(x, z);
    if (!surface.land(ideal) || bounds.some(zone => ideal.angleTo(zone.normal) < zone.radius + span + .02)
      || lanes.some(route => route.kind !== "water" && route.directions.some((p, i) => i % 3 === 0 && p.angleTo(ideal) < span + .045))) return;
    return district(x, z, span, height);
  }

  if (id === "starcars") {
    const lookout = scenic(-.22, .36, .07, 2.5);
    if (lookout) {
      for (const side of [-1, 1]) lookout.add(box(.08, 1.72, .10, p.ink, side * .7, .86));
      lookout.add(box(1.67, .22, .18, p.ink, 0, 1.62));
      for (let i = 0; i < 8; i++) lookout.add(box(.145, .07, .19, i % 2 ? p.chalk : p.coral, (i - 3.5) * .16, 1.61));
      for (let i = 0; i < 3; i++) lookout.add(box(1.63, .20, .30, i % 2 ? p.coral : p.chalk, 0, .22 + i * .19, -.16 - i * .28));
    }
  }
  if (id === "reenergy") {
    const hydro = scenic(-.06, .41, .092, 2.3);
    if (hydro) {
      const reservoir = solid(new T.CylinderGeometry(1.15, 1.26, .11, 28), p.sea, 0, .11);
      hydro.add(reservoir, box(1.48, .37, .33, p.chalk, 0, .25, .53));
      const current = [-.48, -.16, .16, .48].map(x => box(.13, .56, .07, p.crystal, x, .27, .72));
      hydro.add(...current);
      animate.push(t => current.forEach((object, i) => { object.scale.y = .69 + Math.sin(t * 6 + i * .5) * .21; }));
      for (const x of [-.93, .94]) planter(hydro, x, .63);
    }
  }
  if (id === "ai" || id === "beatmarket") {
    const arc = scenic(.26, -.35, .077, 3.1);
    if (arc) {
      const fixture = solid(new T.TorusGeometry(1.1, .092, 9, 31, Math.PI), p.crystal, 0, .89, .03);
      arc.add(fixture, box(2.32, .16, .74, roof, 0, .08));
      if (id === "ai") {
        const stone = solid(new T.IcosahedronGeometry(.34, 0), p.crystal, 0, 1.18);
        stone.scale.y = 1.52;
        arc.add(stone);
        animate.push(t => { stone.rotation.y = t * .93; stone.position.y = 1.16 + Math.sin(t * 2.7) * .18; });
      } else {
        for (let i = 0; i < 7; i++) arc.add(solid(new T.SphereGeometry(.091, 8, 6), i % 2 ? p.warm : p.coral, (i - 3) * .24, .56, .13));
      }
    }
  }
  if (id === "motomizer") {
    const plant = scenic(.06, -.38, .087, 3.7);
    if (plant) {
      const drum = solid(new T.CylinderGeometry(.54, .54, 1.35, 16), p.coral, 0, .68);
      drum.rotation.z = Math.PI / 2;
      plant.add(drum, box(1.69, .27, .86, p.ink, 0, .16));
      for (const x of [-.5, 0, .5]) {
        const rim = solid(new T.TorusGeometry(.56, .06, 7, 24), p.chalk, x, .68);
        rim.rotateY(Math.PI / 2);
        plant.add(rim);
      }
      plant.add(solid(new T.CylinderGeometry(.16,.20,2.4,11),roof,.89,1.22,-.44));
      animate.push(t => { drum.rotation.y = t * .52; });
    }
  }
  if (id === "b-crm") {
    const transit = scenic(.03, -.45, .089, 3.9);
    if (transit) {
      const mast = solid(new T.CylinderGeometry(.22,.43,2.1,14), p.ink, 0,1.05);
      const beacon = solid(new T.OctahedronGeometry(.51), p.crystal, 0, 2.25);
      transit.add(mast, beacon);
      for (const x of [-.75,.75]) {
        transit.add(box(.5, .62, .63, wall, x, .32), box(.33, .20, .07, accent, x, .46, .33));
        signalWire(transit, new T.Vector3(x,.57,.03), new T.Vector3(0,1.80,.12), x > 0 ? .25 : .72);
      }
      animate.push(t => { beacon.rotation.y = t * .58; });
    }
  }
  if (id === "isto-kebab") {
    const orchard = scenic(.04, -.40, .076, 2.3);
    if (orchard) {
      const pepper = solid(new T.CapsuleGeometry(.24, .73, 8, 15), p.coral, 0, 1.05);
      pepper.rotation.z = -.56;
      orchard.add(pepper, solid(new T.CylinderGeometry(.058,.082,.32,9),garden,-.34,1.63),
        box(1.54, .23, .84, p.chalk, 0, .15));
      for (const x of [-.63,.64]) planter(orchard,x,.49);
    }
  }

  // Secondary settlements and vegetation run around the whole globe.
  for (const [i, pair] of [[-.15, .46], [.22, .49], [-.48, -.12], [.38, -.32]].entries()) {
    const reverse = north.clone().negate();
    if (!surface.land(position(pair[0], pair[1], reverse))) {
      if (id === "home") continue;
      const smaller = [pair[0] * .51, pair[1] * .51];
      if (!surface.land(position(smaller[0], smaller[1], reverse))) continue;
      pair[0] = smaller[0];
      pair[1] = smaller[1];
    }
    const back = district(pair[0], pair[1], .064, id === "beatmarket" ? 1.6 : 2.4, true);
    booth(back, -.42, 0, .82 + i * .20, i % 2 ? p.sea : wall);
    booth(back, .55, -.23, .66 + i * .14, i % 2 ? wall : p.chalk);
    lamp(back, 0, .74);
    planter(back, .61, .59);
  }
  for (const i of [-1, 1]) { lamp(town, i * 1.13, 1.22); planter(town, i * 1.14, -.95); }
  // Supplies sit along the approach and service paths of the district.
  const playground = makePlayground(root, town, p, surface.radius, [
    { frame: town, x: id === "cardevo" ? -2.67 : -1.05, z: 1.63 },
    { frame: town, x: id === "cardevo" ? 2.71 : .62, z: 1.78 },
    { frame: serviceSite, x: 1.71, z: -.82 },
  ]);
  const groveCount = id === "home" ? 36 : low ? 87 : 156;
  const leaves = new T.InstancedMesh(canopyGeometry(.42, low), garden, groveCount);
  const trunks = new T.InstancedMesh(new T.CylinderGeometry(.053, .089, .47, 7), p.ink, groveCount);
  const rocks = new T.InstancedMesh(new T.IcosahedronGeometry(.39, 1), roof, groveCount);
  const dummy = new T.Object3D();
  let tree = 0, rock = 0;
  for (let i = 0; i < (low ? 560 : 960) && (tree < groveCount || rock < groveCount); i++) {
    const a = (i + .5) * 2.39996;
    const y = 1 - 2 * i / (low ? 560 : 960);
    output.set(Math.sqrt(1 - y * y) * Math.sin(a), y, Math.sqrt(1 - y * y) * Math.cos(a));
    if (bounds.some(zone => output.angleTo(zone.normal) < zone.radius + .052)) continue;
    if (lanes.some(route => route.directions.some((p, index) => index % 5 === 0 && p.angleTo(output) < .089))) continue;
    if (surface.land(output) && tree < groveCount) {
      alignRadially(dummy, output, surface.radius(output) + .22);
      const s = .61 + .38 * Math.sin(i * 17);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunks.setMatrixAt(tree, dummy.matrix);
      dummy.position.addScaledVector(output, .40 * s);
      const axis = id === "ai" ? .44 : id === "starcars" ? 1.63 : id === "beatmarket" ? .71 : 1.32;
      dummy.scale.set(s * (id === "ai" ? 1.22 : 1), s * axis, s);
      dummy.updateMatrix();
      leaves.setMatrixAt(tree, dummy.matrix);
      leaves.setColorAt(tree++, new T.Color().setRGB(.83 + .17 * Math.abs(Math.sin(i * 2.7)), .87 + .13 * Math.abs(Math.cos(i * 1.9)), .82 + .18 * Math.abs(Math.sin(i * .83))));
    } else if (rock < groveCount && surface.contour(output) > -.07) {
      alignRadially(dummy, output, surface.radius(output) + .032);
      dummy.scale.set(.77 + .30 * Math.cos(i * .71), .44 + .32 * Math.abs(Math.sin(i)), .77);
      dummy.rotateY(i * .62);
      dummy.updateMatrix();
      rocks.setMatrixAt(rock++, dummy.matrix);
    }
  }
  leaves.count = trunks.count = tree;
  rocks.count = rock;
  root.add(leaves, trunks, rocks, traffic.group, laneMesh(lanes));
  for (const activity of animate) activity(0, true);
  return {
    root, bounds, interactive, lanes, mainPoint, playground,
    disposeTextures() { textures.forEach(texture => texture.dispose()); },
    update(t: number, effects: boolean) {
      traffic.tick(t);
      for (const activity of animate) activity(t, effects);
    },
    radius,
  };
}
