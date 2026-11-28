"use client";

import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, ArrowUpRight, Camera, ChevronDown, Compass, Crosshair, Gem, House, Minus, Moon, Orbit, Plus, Radio, RotateCcw, SlidersHorizontal, Telescope, X, Hand, Gamepad2, Map } from "lucide-react";
import { useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { toyIds } from "./playground";
import { PilotHud } from "./PilotHud";
import { awards, findCount, type Body, type CameraMode } from "./discoveries";
import type { WorldLocale } from "./content";
import type { GameCopy } from "./gameCopy";
import { landmarkLabel, planets, projectBodies, publicBodies, visibleBodies } from "./planets";
import type { WorldController } from "./scene";
import type { useWorldGame } from "./useWorldGame";
import styles from "./game.module.css";

type Game = ReturnType<typeof useWorldGame>;
type Shared = { game: Game; copy: GameCopy; scene: RefObject<WorldController | null> };

function bodyLabel(id: Body, copy: GameCopy) { return id === "moon" ? copy.moon : planets[id].label; }

export function GameBeacons({ game, copy, scene, locale }: Shared & { locale: WorldLocale }) {
  const body = game.body;
  const markers = [
    ["moon", copy.moon, Moon, () => scene.current?.fly("moon")],
    ["ufo", copy.ufo, Radio, () => scene.current?.ufo()],
    ["nearby", game.actionPrompt ? copy.actions[game.actionPrompt] ?? copy.nearby : copy.nearby, Crosshair, () => scene.current?.interact()],
    ["landmark", body === "system" ? copy.inspect : landmarkLabel(body, locale), Compass, () => scene.current?.inspect()],
  ] as const;
  const map = visibleBodies(game.chartedMoon, game.expedition.signal, game.expedition.finds.includes("gold"));
  return <div className={styles.beacons}>
    {markers.map(([id, label, Icon, action]) => <button type="button" key={id} className={styles.beacon} ref={node => { game.markers.current[id] = node; }}
      data-visible="false" data-beacon={id} tabIndex={-1} onClick={action}>
      <Icon size={15} strokeWidth={1.6} aria-hidden="true" /><span>{label}</span>
    </button>)}
    {toyIds.map(id => <button key={id} type="button" className={styles.toyTag}
      ref={node => { game.markers.current[`toy-${id}`] = node; }}
      data-visible="false" tabIndex={-1} aria-label={copy.toyNames[id]} title={copy.toyNames[id]}
      onClick={() => scene.current?.tapToy(id)}><Hand size={14} aria-hidden="true" /></button>)}
    {map.map(id => <button key={id} type="button" className={styles.mapTag}
      ref={node => { game.markers.current[`map-${id}`] = node; }}
      data-map-body={id} data-atlas-focus={game.atlasFocus === id || undefined} data-visible="false" tabIndex={-1}
      aria-label={bodyLabel(id, copy)} aria-describedby={`atlas-note-${id}`}
      style={{ "--atlas-planet-accent": `#${planets[id].colors[2].toString(16).padStart(6, "0")}` } as CSSProperties}
      onPointerEnter={event => { if (event.pointerType === "mouse") scene.current?.highlightPlanet(id); }}
      onPointerLeave={event => { if (event.currentTarget !== document.activeElement) scene.current?.highlightPlanet(null, id); }}
      onFocus={() => scene.current?.highlightPlanet(id)} onBlur={() => scene.current?.highlightPlanet(null, id)}
      onClick={() => void scene.current?.fly(id)}>
      <span className={styles.tagDot} aria-hidden="true" /><span>{bodyLabel(id, copy)}</span>
      <span id={`atlas-note-${id}`} className={styles.accessibleNote}>{copy.worldNotes[id]}</span>
    </button>)}
  </div>;
}

function DirectionPad({scene,copy}: Pick<Shared,"scene"|"copy">) {
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const stop = () => { if (timer.current !== null) clearInterval(timer.current); timer.current = null; };
  useEffect(() => stop, []);
  const directions = [[ArrowUp,copy.up,0,-.085,"up"],[ArrowLeft,copy.left,-.11,0,"left"],[ArrowRight,copy.right,.11,0,"right"],[ArrowDown,copy.down,0,.085,"down"]] as const;
  return <div className={styles.directionPad} role="group" aria-label={copy.controls}>
    {directions.map(([Icon,label,x,y,slot]) => <button key={slot} type="button" data-direction={slot} title={label} aria-label={label}
      onPointerDown={event => { if(event.button !== 0) return; stop(); event.currentTarget.setPointerCapture(event.pointerId); scene.current?.nudge(x,y); timer.current=setInterval(()=>scene.current?.nudge(x,y),70); }}
      onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop} onBlur={stop}
      onClick={event => { if(event.detail===0) scene.current?.nudge(x,y); }}><Icon size={20} aria-hidden="true" /></button>)}
    <span className={styles.padCenter}><Gamepad2 size={17} aria-hidden="true" /></span>
  </div>;
}
export function GameHud({ game, copy, scene, change, openLog, openTravel, beginPlay,beginDrive,endDrive,beginOrbit,beginSurface,paused }: Shared & { change: (mode: CameraMode) => void; openLog: () => void; openTravel: () => void; beginPlay: () => void; beginDrive:()=>void;endDrive:()=>void;beginOrbit:()=>void;beginSurface:()=>void;paused:boolean; }) {
  const { body, mode, transit, notice, expedition, atlasFocus } = game;
  const destination = transit === "system" ? copy.map : transit === "signal" && !expedition.signal ? copy.faint : transit ? planets[transit].label : "";
  const system = body === "system";
  const caption = system ? atlasFocus : body;
  const hasProject = body === "ai" || projectBodies.some(id => id === body);
  const destinationLabel = system ? copy.home : copy.map;
  const MapIcon = system ? House : Orbit;
  const position = publicBodies.findIndex(id => id === body);
  const traverse = (direction: number) => {
    const index = position === -1 ? direction < 0 ? publicBodies.length - 1 : 0 : (position + direction + publicBodies.length) % publicBodies.length;
    void scene.current?.fly(publicBodies[index]);
  };
  if(game.driving&&!transit)return <><PilotHud game={game} copy={copy} scene={scene} exit={endDrive} travel={openTravel} play={beginPlay} paused={paused}/><div className={styles.notice} role="status" aria-live="polite">{notice&&<><Gem size={16}/><span>{notice}</span></>}</div></>;
  if (mode === "photo") return <button type="button" className={styles.exitPhoto} onClick={() => change("explore")}><X size={16} strokeWidth={1.55} aria-hidden="true" />{copy.photoExit} <kbd>Esc</kbd></button>;
  return <>
    {transit && <div className={styles.transit}>
      <span className={styles.flightTrack} aria-hidden="true"><span ref={game.flightTrack} /></span>
      <span className={styles.transitStatus} role="status">
        <Radio size={18} strokeWidth={1.55} aria-hidden="true" />
        <span><span className={styles.eyebrow}>{copy.traveling}</span><strong>{destination}</strong></span>
      </span>
      <button type="button" onClick={() => scene.current?.stopFlight()} aria-label={copy.cancel} title={copy.cancel}><X size={17} strokeWidth={1.55} aria-hidden="true" /></button>
    </div>}
    <div className={styles.notice} role="status" aria-live="polite">{notice && <><Gem size={16} strokeWidth={1.55} aria-hidden="true" /><span>{notice}</span></>}</div>
    {!transit && (body !== "home" || mode === "explore") && <div className={styles.location} data-location={system ? "atlas" : "world"}>
      <div className={styles.locationCopy}>
        <strong>{caption ? bodyLabel(caption, copy) : copy.map}</strong>
        <p>{system ? caption ? copy.worldNotes[caption] : copy.mapHint : body === "moon" ? copy.moonNote : body === "signal" ? copy.signalNote : copy.worldNotes[body]}</p>
      </div>
      <div className={styles.locationActions}>
        {hasProject && <button type="button" className={styles.caseAction} onClick={() => scene.current?.inspect()}>
          {copy.projectDetails}<ArrowUpRight size={17} strokeWidth={1.55} aria-hidden="true" />
        </button>}
        <button type="button" className={styles.resetView} onClick={() => body === "home" && mode === "explore" ? change("planet") : scene.current?.resetCamera()} aria-label={copy.reset} title={copy.reset}>
          <RotateCcw size={16} strokeWidth={1.55} aria-hidden="true" />
        </button>
      </div>
    </div>}
    {!transit && !system && <div className={styles.playControls}>
      <div className={styles.legacyDirection}><DirectionPad scene={scene} copy={copy} /></div>
      {!(["moon","garage","signal"] as string[]).includes(body) && <div className={styles.playActions}>
        <button type="button" className={styles.playPrimary} onClick={beginOrbit}><Orbit size={20} aria-hidden="true"/><span>{copy.wholeOrbit}</span></button>
        <button type="button" className={styles.interactAction} onClick={beginPlay}><Hand size={17}/><span>{copy.playZone}</span></button>
        <button type="button" className={styles.interactAction} onClick={beginSurface}><Compass size={17}/><span>{copy.surfacePilot}</span></button>
        <span className={styles.toyCount}>{copy.played} {game.played.filter(key=>key.startsWith(body+":")).length}/3</span>
      </div>}
      {game.actionPrompt && <button type="button" className={styles.interactAction} aria-label={copy.actions[game.actionPrompt] ?? copy.nearby} onClick={() => scene.current?.interact()}><Crosshair size={18} aria-hidden="true"/><span>{copy.actions[game.actionPrompt] ?? copy.interactNow}</span><kbd>E</kbd></button>}
    </div>}
    {!transit && game.grabActive && <div className={styles.grabHint} role="status"><Hand size={18} aria-hidden="true"/>{copy.grabHint}</div>}
    {!transit && <div className={styles.hud} role="group" aria-label={copy.controls} data-hud-body={body}>
      <button type="button" className={styles.travelAction} onClick={beginDrive} aria-label={copy.spacePilot} title={copy.spacePilot}><Compass size={19} aria-hidden="true"/><span>{copy.spacePilot}</span></button>
      <button type="button" onClick={openTravel} aria-label={copy.travel} title={copy.travel}><Map size={19} aria-hidden="true"/></button>
      <div className={styles.dockPair} data-traverse="true">
        <button type="button" onClick={() => traverse(-1)} aria-label={copy.previous} title={copy.previous}><ArrowLeft size={17} strokeWidth={1.55} aria-hidden="true" /></button>
        <button type="button" onClick={() => traverse(1)} aria-label={copy.next} title={copy.next}><ArrowRight size={17} strokeWidth={1.55} aria-hidden="true" /></button>
      </div>
      <button type="button" className={styles.mapAction} onClick={() => void scene.current?.fly(system ? "home" : "system")}
        aria-label={destinationLabel} title={destinationLabel} aria-keyshortcuts="G">
        <MapIcon size={18} strokeWidth={1.65} aria-hidden="true" />
        <span className={styles.mapLabel}>{destinationLabel}</span>
        <span className={styles.mapLabelShort}>{system ? copy.quickHome : copy.quickMap}</span>
      </button>
      <div className={styles.dockPair}>
        <button type="button" onClick={() => scene.current?.zoom(.82)} aria-label={copy.zoomIn} title={copy.zoomIn}><Plus size={17} strokeWidth={1.55} aria-hidden="true" /></button>
        <button type="button" onClick={() => scene.current?.zoom(1.22)} aria-label={copy.zoomOut} title={copy.zoomOut}><Minus size={17} strokeWidth={1.55} aria-hidden="true" /></button>
      </div>
      <button type="button" className={styles.count} onClick={openLog} aria-label={`${copy.discovery} ${expedition.finds.length}/${findCount}`} title={copy.discovery}>
        <Gem size={16} strokeWidth={1.55} aria-hidden="true" /><span>{expedition.finds.length}/{findCount}</span>
      </button>
    </div>}
  </>;
}

export function GameMenu({ game, copy, scene, change, leave, log }: Shared & {
  change: (mode: CameraMode) => void; leave: () => void; log: RefObject<HTMLDetailsElement | null>;
}) {
  const { body, expedition, equipment, setEquipment, mode } = game;
  const unlocked = awards(expedition);
  return <div className={styles.options}>
    <details ref={log}>
      <summary><Gem size={16} strokeWidth={1.55} aria-hidden="true" /> <span>{copy.discovery}</span>
        <span className={styles.optionCount}>{expedition.finds.length}/{findCount}</span><ChevronDown size={15} strokeWidth={1.55} aria-hidden="true" /></summary>
      <div className={styles.optionContent}>
        {unlocked.length ? <ul aria-label={copy.award}>{unlocked.map(id => <li key={id}>{copy.awards[id]}</li>)}</ul> : <p>{copy.none}</p>}
      </div>
    </details>
    {(game.chartedMoon || expedition.signal || expedition.finds.includes("gold")) && <details>
      <summary><Moon size={16} strokeWidth={1.55} aria-hidden="true" /> <span>{copy.logged}</span><ChevronDown size={15} strokeWidth={1.55} aria-hidden="true" /></summary>
      <div className={styles.optionContent}>
        <div className={styles.menuRow}>
          {game.chartedMoon && body !== "moon" && <button type="button" onClick={() => { leave(); void scene.current?.fly("moon"); }}>{copy.moon}<ArrowUpRight size={13} aria-hidden="true" /></button>}
          {expedition.finds.includes("gold") && body !== "garage" && <button type="button" onClick={() => { leave(); void scene.current?.fly("garage"); }}>{planets.garage.label}<ArrowUpRight size={13} aria-hidden="true" /></button>}
          {expedition.signal && body !== "signal" && <button type="button" onClick={() => { leave(); void scene.current?.fly("signal"); }}>{copy.signal}<ArrowUpRight size={13} aria-hidden="true" /></button>}
        </div>
      </div>
    </details>}
    <details>
      <summary><Camera size={16} strokeWidth={1.55} aria-hidden="true" /> <span>{copy.camera}</span><ChevronDown size={15} strokeWidth={1.55} aria-hidden="true" /></summary>
      <div className={styles.optionContent}>
        <div className={styles.menuRow}>
          <button type="button" onClick={() => change("planet")}>{copy.reset}</button>
          <button type="button" onClick={() => change(mode === "photo" ? "explore" : "photo")}>{copy.photo}</button>
          {body === "home" && <button type="button" onClick={() => { leave(); scene.current?.revealMoon(); void scene.current?.fly("system"); }}><Telescope size={16} strokeWidth={1.55} aria-hidden="true" />{copy.launchMap}</button>}
        </div>
        <label className={styles.setting}><span>{copy.rotation}</span><input type="checkbox" checked={equipment.auto} onChange={event => {
          const auto = event.target.checked; setEquipment({ ...equipment, auto }); scene.current?.setAuto(auto);
        }} /></label>
        <label className={styles.setting}><span>{copy.time}</span><select value={equipment.day} onChange={event => {
          const day = event.target.value as typeof equipment.day; setEquipment({ ...equipment, day }); scene.current?.setDay(day);
        }}><option value="cycle">{copy.cycle}</option><option value="day">{copy.day}</option><option value="night">{copy.night}</option></select></label>
      </div>
    </details>
    <details>
      <summary><SlidersHorizontal size={16} strokeWidth={1.55} aria-hidden="true" /> <span>{copy.graphics} &amp; {copy.sound}</span><ChevronDown size={15} strokeWidth={1.55} aria-hidden="true" /></summary>
      <div className={styles.optionContent}>
        <label className={styles.setting}><span>{copy.graphics}</span><select value={equipment.quality} onChange={event => {
          const quality = event.target.value as typeof equipment.quality; setEquipment({ ...equipment, quality }); scene.current?.setQuality(quality);
        }}><option value="auto">{copy.auto}</option><option value="economy">{copy.economy}</option><option value="high">{copy.high}</option></select></label>
        <label className={styles.setting}><span>{copy.effects}</span><input type="checkbox" checked={equipment.fx} onChange={event => {
          const fx = event.target.checked; setEquipment({ ...equipment, fx }); scene.current?.setEffects(fx);
        }} /></label>
        <label className={styles.setting}><span>{copy.sound}</span><input type="checkbox" checked={equipment.sound} onChange={event => {
          const sound = event.target.checked; setEquipment({ ...equipment, sound }); scene.current?.setSound(sound);
        }} /></label>
      </div>
    </details>
  </div>;
}
