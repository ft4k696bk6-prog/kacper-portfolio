"use client";

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, CircleStop, Crosshair, Diamond, Gauge, Hand, Orbit, Rocket, Zap } from "lucide-react";
import type { WorldController } from "./scene";
import type { useWorldGame } from "./useWorldGame";
import type { GameCopy } from "./gameCopy";
import { planets } from "./planets";
import styles from "./pilot.module.css";

type Props = {
  game: ReturnType<typeof useWorldGame>;
  copy: GameCopy;
  scene: RefObject<WorldController | null>;
  exit: () => void;
  travel: () => void;
  play: () => void;
  paused: boolean;
};
type Hold = "boost" | "brake" | "closer" | "farther";
const moveKeys = new Set(["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift", " "]);
const spaceKeys = new Set(["q", "r", "b"]);
const rest = { x: 0, y: 0 };
const unit = (value: number) => Math.max(-1, Math.min(1, value));
const dead = (value: number) => Math.abs(value) > .16 ? value : 0;

export function PilotHud({ game, copy, scene, exit, travel, play, paused }: Props) {
  const keys = useRef(new Set<string>());
  const held = useRef(new Set<Hold>());
  const stick = useRef(rest);
  const pad = useRef<number | null>(null);
  const [knob, setKnob] = useState(rest);
  const body = game.body;
  const inSpace = body === "system";
  const { target, distance: spaceDistance, canDock, speed, bearing: targetBearing, depth } = game.spaceStatus;
  const { found, total, bearing, distance, vehicle, speed: testSpeed } = game.explorerStatus;
  const inCar = !inSpace && vehicle === "test-drive";

  useEffect(() => {
    const controller = scene.current;
    const pressed = keys.current;
    const holds = held.current;
    const send = () => {
      if (!controller || paused) return;
      const x = Number(pressed.has("d") || pressed.has("arrowright")) - Number(pressed.has("a") || pressed.has("arrowleft"));
      const y = Number(pressed.has("w") || pressed.has("arrowup")) - Number(pressed.has("s") || pressed.has("arrowdown"));
      const gamepad = Array.from(navigator.getGamepads?.() ?? []).find(device => device?.connected);
      const far = pressed.has("q") || holds.has("farther") || !!gamepad?.buttons[4]?.pressed;
      const near = pressed.has("r") || holds.has("closer") || !!gamepad?.buttons[5]?.pressed;
      const boost = pressed.has("shift") || pressed.has(" ") || holds.has("boost") || !!gamepad?.buttons[0]?.pressed;
      const brake = pressed.has("b") || holds.has("brake") || !!gamepad?.buttons[1]?.pressed;
      controller.setExplorerInput(
        unit(x + stick.current.x + dead(gamepad?.axes[0] ?? 0)),
        unit(y + stick.current.y - dead(gamepad?.axes[1] ?? 0)),
        boost,
        inSpace ? Number(near) - Number(far) : 0,
        inSpace && brake,
      );
    };
    const reset = () => {
      pressed.clear();
      holds.clear();
      pad.current = null;
      stick.current = rest;
      setKnob(rest);
      controller?.setExplorerInput(0, 0);
    };
    const down = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (paused || event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented
        || (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.matches("input, select, textarea") || key === " " && event.target.matches("button, summary")))) return;
      if (key === "e" && !event.repeat) {
        event.preventDefault();
        if (inSpace) controller?.dockSpace();
        else controller?.interact();
        return;
      }
      if (!moveKeys.has(key) && (!inSpace || !spaceKeys.has(key))) return;
      event.preventDefault();
      pressed.add(key);
      send();
    };
    const up = (event: KeyboardEvent) => {
      if (pressed.delete(event.key.toLowerCase())) send();
    };

    if (paused) reset();
    const interval = window.setInterval(send, 30);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", reset);
    return () => {
      clearInterval(interval);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", reset);
      pressed.clear();
      holds.clear();
      pad.current = null;
      stick.current = rest;
      controller?.setExplorerInput(0, 0);
    };
  }, [inSpace, paused, scene]);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (paused || pad.current !== event.pointerId) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) / (rect.width * .33);
    const y = (event.clientY - rect.top - rect.height / 2) / (rect.height * .33);
    const magnitude = Math.max(1, Math.hypot(x, y));
    const position = { x: x / magnitude, y: y / magnitude };
    stick.current = { x: position.x, y: -position.y };
    setKnob(position);
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    if (pad.current !== event.pointerId) return;
    pad.current = null;
    stick.current = rest;
    setKnob(rest);
  }

  const hold = (name: Hold) => ({
    onPointerDown(event: PointerEvent<HTMLButtonElement>) {
      if (paused || event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      held.current.add(name);
    },
    onPointerUp: () => { held.current.delete(name); },
    onPointerCancel: () => { held.current.delete(name); },
    onLostPointerCapture: () => { held.current.delete(name); },
  });

  return <div className={styles.overlay} data-mode={inSpace ? "flight" : "surface"}
    data-flight-speed={inSpace ? speed : undefined} data-flight-distance={inSpace ? spaceDistance : undefined} data-flight-target={inSpace ? target : undefined}
    data-test-drive={inCar || undefined} data-drive-speed={inCar ? testSpeed : undefined}>
    <div className={styles.telemetry}>
      <div className={styles.mode}>{inSpace ? <Rocket size={14} strokeWidth={1.65} aria-hidden="true" /> : <Orbit size={14} strokeWidth={1.65} aria-hidden="true" />}
        {inSpace ? copy.spacePilot : copy.surfaceArea}
      </div>
      <strong>{inSpace ? target ? planets[target].label : copy.noTarget : planets[body].label}</strong>
      {inSpace
        ? <div className={styles.measurements}>
          <span aria-label={copy.speed}>{speed} m/s</span>
          {target && <span aria-label={copy.target}>{spaceDistance} m</span>}
        </div>
        : inCar
          ? <div className={styles.measurements}><span><Gauge size={13} strokeWidth={1.5} aria-hidden="true" />{copy.testDrive}</span><span aria-label={copy.speed}>{testSpeed ?? 0} km/h</span></div>
          : <div className={styles.measurements}><span><Diamond size={13} strokeWidth={1.5} aria-hidden="true" />{copy.mission}</span><span>{found}/{total}</span></div>}
    </div>
    {(inSpace ? target && !canDock : !inCar && found < total) && <div className={styles.radar} aria-hidden="true">
      <span className={styles.compass}><ArrowUp className={styles.needle} style={{ transform: `rotate(${inSpace ? targetBearing : bearing}rad)` }} size={25} strokeWidth={1.7} /></span>
      <span>{inSpace ? (Math.abs(depth) > 3 ? `Z ${depth > 0 ? "+" : ""}${depth}` : "") : `${distance} m`}</span>
    </div>}
    <div className={styles.joystick} role="group" aria-label={copy.moveShip}
      onPointerDown={event => {
        if (paused || event.button !== 0 || pad.current !== null) return;
        pad.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        move(event);
      }}
      onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
      <span className={styles.stick} style={{ transform: `translate(${knob.x * 31}px,${knob.y * 31}px)` }} />
    </div>
    <div className={styles.actions}>
      {inSpace && canDock && <button type="button" className={styles.dock} onClick={() => scene.current?.dockSpace()} data-testid="world-dock">
        <Orbit size={20} strokeWidth={1.65} aria-hidden="true" />{copy.enterOrbit}<kbd>E</kbd>
      </button>}
      {!inSpace && game.actionPrompt && <button type="button" className={styles.dock} onClick={() => scene.current?.interact()}>
        <Crosshair size={18} strokeWidth={1.65} aria-hidden="true" />{copy.actions[game.actionPrompt] ?? copy.interactNow}<kbd>E</kbd>
      </button>}
      <div className={styles.touchActions} role="group" aria-label={copy.controls}>
        {inSpace && <>
          <button type="button" aria-label={copy.flightFarther} title={copy.flightFarther} {...hold("farther")} data-testid="world-flight-farther"><ArrowUp size={22} aria-hidden="true" /></button>
          <button type="button" aria-label={copy.flightCloser} title={copy.flightCloser} {...hold("closer")} data-testid="world-flight-closer"><ArrowDown size={22} aria-hidden="true" /></button>
          <button type="button" aria-label={copy.brake} title={copy.brake} {...hold("brake")} data-testid="world-flight-brake"><CircleStop size={20} aria-hidden="true" /></button>
        </>}
        <button type="button" className={styles.boost} aria-label={copy.boost} title={copy.boost} {...hold("boost")} data-testid="world-flight-boost"><Zap size={21} aria-hidden="true" /></button>
      </div>
    </div>
    <nav className={styles.nav} aria-label={copy.controls}>
      <button type="button" onClick={travel} aria-label={copy.map} title={copy.map} aria-haspopup="dialog" data-testid="world-open-atlas">
        <Orbit size={18} strokeWidth={1.65} aria-hidden="true" /><span>{copy.quickMap}</span>
      </button>
      <button type="button" onClick={exit}>
        <ArrowLeft size={18} strokeWidth={1.65} aria-hidden="true" /><span>{inSpace ? copy.endFlight : copy.orbitView}</span>
      </button>
      {!inSpace && <>
        <button type="button" onClick={() => scene.current?.startSpaceFlight()} aria-label={copy.spacePilot} title={copy.spacePilot} data-testid="world-space-flight">
          <Rocket size={18} strokeWidth={1.65} aria-hidden="true" /><span>{copy.spacePilot}</span>
        </button>
        <button type="button" onClick={play} aria-label={copy.playZone} title={copy.playZone} data-testid="world-play"><Hand size={18} strokeWidth={1.65} aria-hidden="true" /></button>
      </>}
    </nav>
    <p className={styles.keyboard}>{inSpace ? copy.spaceHelp : inCar ? copy.testDriveHelp : copy.pilotHelp}</p>
  </div>;
}
