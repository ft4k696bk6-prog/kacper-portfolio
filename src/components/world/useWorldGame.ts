import { useEffect, useRef, useState } from "react";
import { emptyExpedition, gameStorage, readExpedition, type Body, type CameraMode, type Destination, type Expedition, type FindId } from "./discoveries";
import type { Beacon } from "./play";
import type { ToyId } from "./playground";
import type { ActionPrompt } from "./actionPrompt";
import type { ExplorerStatus } from "./explorer";
import type { SpaceStatus } from "./spaceFlight";
import type { WorldController } from "./scene";

const settingsKey = "bernecki-world-settings-v1";
type Equipment = { auto: boolean; sound: boolean; fx: boolean; day: "cycle" | "day" | "night"; quality: "auto" | "economy" | "high" };
const defaults: Equipment = { auto: false, sound: false, fx: true, day: "cycle", quality: "auto" };

function readEquipment(): Equipment {
  try {
    const saved = JSON.parse(localStorage.getItem(settingsKey) ?? "null");
    if (!saved) return defaults;
    return {
      auto: saved.auto === true,
      sound: false,
      fx: saved.fx !== false,
      day: saved.day === "day" || saved.day === "night" ? saved.day : "cycle",
      quality: saved.quality === "economy" || saved.quality === "high" ? saved.quality : "auto",
    };
  } catch {
    return defaults;
  }
}

export function useWorldGame() {
  const [body, setBody] = useState<Destination>("home");
  const [transit, setTransit] = useState<Destination | null>(null);
  const [mode, setMode] = useState<CameraMode>("planet");
  const [tourActive, setTourActive] = useState(false);
  const [grabActive, setGrabActive] = useState(false);
  const [actionPrompt, setActionPrompt] = useState<ActionPrompt | null>(null);
  const [driving,setDriving]=useState(false);
  const [spaceStatus,setSpaceStatus]=useState<SpaceStatus>({ target: null, distance: 0, canDock: false, speed: 0, bearing: 0, depth: 0 });
  const [explorerStatus,setExplorerStatus]=useState<ExplorerStatus>({found:0,total:5,bearing:0,distance:0});
  const [played, setPlayed] = useState<string[]>([]);
  const [chartedMoon, revealMoon] = useState(false);
  const [expedition, setExpedition] = useState<Expedition>(emptyExpedition);
  const [equipment, updateEquipment] = useState(defaults);
  const settings = useRef(defaults);
  const [visited, setVisited] = useState<Body[]>(["home"]);
  const [notice, setNotice] = useState("");
  const [atlasFocus, setAtlasFocus] = useState<Body | null>(null);
  const live = useRef(emptyExpedition);
  const markers = useRef<Partial<Record<Beacon | `map-${Body}` | `toy-${ToyId}`, HTMLButtonElement | null>>>({});
  const timer = useRef<number>(0);
  const flightTrack = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    live.current = readExpedition();
    setExpedition(live.current);
    revealMoon(live.current.moon);
    settings.current = readEquipment();
    updateEquipment(settings.current);
    setVisited(live.current.visited?.length ? live.current.visited : ["home"]);
    return () => window.clearTimeout(timer.current);
  }, []);

  function notify(message: string) {
    window.clearTimeout(timer.current);
    setNotice(message);
    timer.current = window.setTimeout(() => setNotice(""), 4200);
  }

  function save(next: Expedition) {
    const disk = readExpedition();
    next = {
      finds: [...new Set([...disk.finds, ...next.finds])],
      moon: disk.moon || next.moon,
      signal: disk.signal || next.signal,
      visited: [...new Set<Body>(["home", ...(disk.visited ?? []), ...(next.visited ?? [])])],
    };
    live.current = next;
    setExpedition(next);
    setVisited(next.visited ?? ["home"]);
    try { localStorage.setItem(gameStorage, JSON.stringify(next)); } catch {}
  }

  function found(id: FindId) {
    if (live.current.finds.includes(id)) return false;
    save({ ...live.current, finds: [...live.current.finds, id] });
    return true;
  }

  function arrive(destination: Destination) {
    setBody(destination);
    setMode("planet");
    if (destination === "system") return;
    const previous = live.current;
    const charted = previous.visited ?? ["home"];
    if (destination === "moon") revealMoon(true);
    if (!charted.includes(destination) || ((destination === "moon" || destination === "signal") && !previous[destination])) {
      save({ ...previous, moon: previous.moon || destination === "moon", signal: previous.signal || destination === "signal",
        visited: charted.includes(destination) ? charted : [...charted, destination] });
    }
  }

  function discoverMoon() {
    revealMoon(true);
    if (!live.current.moon) save({ ...live.current, moon: true });
  }

  function setEquipment(next: Equipment) {
    settings.current = next;
    updateEquipment(next);
    const { auto, day, quality, fx } = next;
    try { localStorage.setItem(settingsKey, JSON.stringify({ auto, day, quality, fx })); } catch {}
  }

  function project(id: Beacon | Body | `toy-${ToyId}`, x: number, y: number, visible: boolean, system = false) {
    const key = system ? `map-${id as Body}` as const : id as Beacon | `toy-${ToyId}`;
    const button = markers.current[key];
    if (!button) return;
    const next = visible ? "true" : "false";
    if (button.dataset.visible !== next) {
      button.dataset.visible = next;
      button.tabIndex = visible ? 0 : -1;
    }
    if (visible) {
      const left = `${x.toFixed(1)}px`;
      const top = `${y.toFixed(1)}px`;
      if (button.style.getPropertyValue("--atlas-marker-x") !== left) button.style.setProperty("--atlas-marker-x", left);
      if (button.style.getPropertyValue("--atlas-marker-y") !== top) button.style.setProperty("--atlas-marker-y", top);
    }
  }

  function init(scene: WorldController) {
    scene.setFinds(live.current.finds, live.current.moon || chartedMoon, live.current.signal);
    scene.setAuto(settings.current.auto);
    scene.setDay(settings.current.day);
    scene.setQuality(settings.current.quality);
    scene.setEffects(settings.current.fx);
  }

  function recordToy(id: ToyId) { setPlayed(previous => { const key = body + ":" + id; return previous.includes(key) ? previous : [...previous,key]; }); }
  return { body, transit, mode, tourActive, setTourActive, grabActive, setGrabActive, actionPrompt, setActionPrompt, driving,setDriving,spaceStatus,setSpaceStatus,explorerStatus,setExplorerStatus, played, recordToy, expedition, visited, equipment, notice, markers, notify, found, arrive, project, init, chartedMoon, discoverMoon, setTransit, setMode, setEquipment,
    atlasFocus, setAtlasFocus, flightTrack };
}
