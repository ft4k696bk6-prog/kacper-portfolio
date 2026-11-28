"use client";

import {
  ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Camera, ChevronDown, Compass,
  Crosshair, Gamepad2, Gem, Hand, Minus, Moon, Move, Orbit, Plus, Radio, Rocket,
  SlidersHorizontal, Telescope, X,
} from "lucide-react";
import { useState, type CSSProperties, type RefObject } from "react";
import { toyIds } from "./playground";
import { PilotHud } from "./PilotHud";
import { awards, findCount, finds, localeIndex, type Body, type CameraMode } from "./discoveries";
import type { WorldLocale } from "./content";
import type { GameCopy } from "./gameCopy";
import { landmarkLabel, planets, projectBodies, publicBodies, visibleBodies } from "./planets";
import type { WorldController } from "./scene";
import type { useWorldGame } from "./useWorldGame";
import styles from "./game.module.css";

type Game = ReturnType<typeof useWorldGame>;
type Shared = { game: Game; copy: GameCopy; scene: RefObject<WorldController | null> };

function bodyLabel(id: Body, copy: GameCopy) {
  return id === "moon" ? copy.moon : planets[id].label;
}

function availableBodies(game: Game) {
  return visibleBodies(game.chartedMoon, game.expedition.signal, game.expedition.finds.includes("gold"));
}

export function GameBeacons({ game, copy, scene, locale, opening = false }: Shared & { locale: WorldLocale; opening?: boolean }) {
  const body = game.body;
  const markers = [
    ["moon", copy.moon, Moon, () => scene.current?.fly("moon")],
    ["ufo", copy.ufo, Radio, () => scene.current?.ufo()],
    ["nearby", game.actionPrompt ? copy.actions[game.actionPrompt] ?? copy.nearby : copy.nearby, Crosshair, () => scene.current?.interact()],
    ["landmark", body === "system" ? copy.inspect : landmarkLabel(body, locale), Compass, () => scene.current?.inspect()],
  ] as const;
  const map = availableBodies(game);
  return <div className={styles.beacons}>
    {markers.filter(([id]) => !opening || id !== "nearby").map(([id, label, Icon, action]) => <button type="button" key={id} className={styles.beacon} ref={node => { game.markers.current[id] = node; }}
      data-visible="false" data-beacon={id} tabIndex={-1} onClick={action}>
      <Icon size={15} strokeWidth={1.6} aria-hidden="true" /><span>{label}</span>
    </button>)}
    {toyIds.map(id => <button key={id} type="button" className={styles.toyTag}
      ref={node => { game.markers.current[`toy-${id}`] = node; }}
      data-visible="false" data-toy={id} tabIndex={-1} aria-label={copy.toyNames[id]} title={copy.toyNames[id]}
      onClick={() => scene.current?.tapToy(id)}><Hand size={14} aria-hidden="true" /></button>)}
    {map.map(id => <button key={id} type="button" className={styles.mapTag}
      ref={node => { game.markers.current[`map-${id}`] = node; }}
      data-map-body={id} data-atlas-focus={game.atlasFocus === id || undefined} data-visible="false" tabIndex={-1}
      aria-label={bodyLabel(id, copy)} aria-describedby={`atlas-note-${id}`}
      style={{ "--atlas-planet-accent": `#${planets[id].colors[2].toString(16).padStart(6, "0")}` } as CSSProperties}
      onPointerEnter={event => { if (event.pointerType === "mouse") scene.current?.highlightPlanet(id); }}
      onPointerLeave={event => { if (event.currentTarget !== document.activeElement) scene.current?.highlightPlanet(null, id); }}
      onFocus={() => scene.current?.highlightPlanet(id)} onBlur={() => scene.current?.highlightPlanet(null, id)}
      onClick={() => { if (game.driving) scene.current?.setSpaceTarget(id); else void scene.current?.fly(id); }}>
      <span className={styles.tagDot} aria-hidden="true" /><span>{bodyLabel(id, copy)}</span>
      <span id={`atlas-note-${id}`} className={styles.accessibleNote}>{copy.worldNotes[id]}</span>
    </button>)}
  </div>;
}

type HudProps = Shared & {
  change: (mode: CameraMode) => void;
  openLog: () => void;
  openTravel: () => void;
  beginPlay: () => void;
  beginDrive: () => void;
  endDrive: () => void;
  beginOrbit: () => void;
  beginSurface: () => void;
  paused: boolean;
  inDetail?: boolean;
  opening?: boolean;
};

export function GameHud(props: HudProps) {
  const { game, copy, scene, change, openLog, openTravel, beginPlay, beginDrive, endDrive, beginOrbit, beginSurface, paused, inDetail, opening } = props;
  const { body, mode, transit, notice, expedition, atlasFocus } = game;
  const system = body === "system";
  const caption = system ? atlasFocus : body;
  const hasSurface = !system && body !== "moon" && body !== "garage" && body !== "signal";
  const hasProject = body === "ai" || projectBodies.some(id => id === body);

  if (mode === "photo") {
    return <button type="button" className={styles.exitPhoto} onClick={() => change("explore")}>
      <X size={16} aria-hidden="true" />{copy.photoExit} <kbd>Esc</kbd>
    </button>;
  }

  return <>
    {transit && <div className={styles.transit}>
      <span className={styles.flightTrack} aria-hidden="true"><span ref={game.flightTrack} /></span>
      <span className={styles.transitStatus} role="status">
        <Radio size={18} strokeWidth={1.55} aria-hidden="true" />
        <span><span className={styles.eyebrow}>{copy.traveling}</span><strong>{transit === "system" ? copy.map : transit === "signal" && !expedition.signal ? copy.faint : bodyLabel(transit, copy)}</strong></span>
      </span>
      <button type="button" onClick={() => scene.current?.stopFlight()} aria-label={copy.cancel} title={copy.cancel}><X size={18} aria-hidden="true" /></button>
    </div>}
    <div className={styles.notice} role="status" aria-live="polite">
      {notice && <><Radio size={17} strokeWidth={1.55} aria-hidden="true" /><span>{notice}</span></>}
    </div>
    {!transit && !inDetail && (game.driving
      ? <PilotHud game={game} copy={copy} scene={scene} exit={endDrive} travel={openTravel} play={beginPlay} paused={paused} />
      : <>
        {!opening && <div className={styles.location} data-location={system ? "atlas" : "world"}>
          {caption && <div className={styles.locationLabel}><Orbit size={14} strokeWidth={1.5} aria-hidden="true" />{system ? copy.map : copy.world}</div>}
          <strong>{caption ? bodyLabel(caption, copy) : copy.map}</strong>
          {caption && <p>{copy.worldNotes[caption]}</p>}
          {hasProject && <button type="button" className={styles.caseAction} onClick={() => scene.current?.inspect()} data-testid="world-project">
            {copy.projectDetails}<ArrowUpRight size={15} aria-hidden="true" />
          </button>}
        </div>}
        {!system && <div className={styles.context} data-opening={opening || undefined}>
          {game.grabActive ? <span className={styles.grabHint} role="status"><Hand size={17} aria-hidden="true" />{copy.grabHint}</span>
            : game.actionPrompt && !opening ? <button type="button" className={styles.interactAction} onClick={() => scene.current?.interact()}>
              <Crosshair size={18} strokeWidth={1.65} aria-hidden="true" />{copy.actions[game.actionPrompt] ?? copy.interactNow}<kbd>E</kbd>
            </button> : <div className={styles.orbitHelp} data-testid="world-orbit-help">
              <Move size={15} strokeWidth={1.65} aria-hidden="true" />
              <span className={styles.mouseHelp}>{copy.orbitMouse}</span><span className={styles.touchHelp}>{copy.orbitTouch}</span>
            </div>}
        </div>}
        <nav className={styles.hud} aria-label={copy.controls} data-hud-body={body} data-opening={opening || undefined}>
          <button type="button" className={styles.mapAction} onClick={openTravel} aria-label={copy.map} title={copy.map} aria-haspopup="dialog" data-testid="world-open-atlas">
            <Orbit size={19} strokeWidth={1.65} aria-hidden="true" /><span>{copy.quickMap}</span>
          </button>
          {!opening && <button type="button" onClick={beginDrive} aria-label={copy.spacePilot} title={copy.spacePilot} data-testid="world-space-flight">
            <Rocket size={18} strokeWidth={1.65} aria-hidden="true" /><span>{copy.spacePilot}</span>
          </button>}
          {hasSurface && !opening && <button type="button" onClick={beginSurface} aria-label={copy.surfacePilot} title={copy.surfacePilot} data-testid="world-surface">
            <ArrowDownRight size={19} strokeWidth={1.7} aria-hidden="true" /><span>{copy.surfaceArea}</span>
          </button>}
          <button type="button" className={styles.logAction} onClick={openLog} aria-label={copy.journal} title={copy.journal}>
            <BookOpen size={18} strokeWidth={1.65} aria-hidden="true" />
          </button>
        </nav>
        {!system && <div className={styles.orbitTools}>
          {!opening && <button type="button" onClick={beginOrbit} aria-label={copy.wholeOrbit} title={copy.wholeOrbit}><Orbit size={18} strokeWidth={1.65} aria-hidden="true" /></button>}
          {hasSurface && !opening && <button type="button" onClick={beginPlay} aria-label={copy.playZone} title={copy.playZone} data-testid="world-play"><Hand size={18} strokeWidth={1.65} aria-hidden="true" /></button>}
          <button type="button" className={styles.zoomAction} onClick={() => scene.current?.zoom(.82)} aria-label={copy.zoomIn} title={copy.zoomIn}><Plus size={17} aria-hidden="true" /></button>
          <button type="button" className={styles.zoomAction} onClick={() => scene.current?.zoom(1.22)} aria-label={copy.zoomOut} title={copy.zoomOut}><Minus size={17} aria-hidden="true" /></button>
        </div>}
      </>)}
  </>;
}

function planetAppearance(id: Body): CSSProperties {
  const { colors, radius, center } = planets[id];
  const hex = (value: number) => `#${value.toString(16).padStart(6, "0")}`;
  return {
    "--planet-shadow": hex(colors[0]),
    "--planet-midtone": hex(colors[1]),
    "--planet-surface": hex(colors[2]),
    "--planet-highlight": hex(colors[3]),
    "--planet-diameter": `${radius * 1.36 + 8}px`,
    "--planet-x": `${50 + center[0] * .287}%`,
    "--planet-y": `${50 - center[1] * .488}%`,
  } as CSSProperties;
}

type TravelAtlasProps = Shared & {
  leave: () => void;
  ready: boolean;
  onStaticDestination?: (id: Body) => void;
  onChooseTarget?: (id: Body) => void;
};

export function TravelAtlas({ game, copy, scene, leave, ready, onStaticDestination, onChooseTarget }: TravelAtlasProps) {
  const unlocked = ready ? availableBodies(game) : publicBodies;
  const [selection, select] = useState<Body | null>(null);
  const id = selection && unlocked.includes(selection) ? selection : game.body === "system" ? game.spaceStatus.target ?? "home" : game.body;
  const index = unlocked.indexOf(id);
  const current = ready && id === game.body;
  const selectAdjacent = (direction: number) => select(unlocked[(index + direction + unlocked.length) % unlocked.length]);
  const depart = () => {
    leave();
    if (ready) void scene.current?.fly(id);
    else onStaticDestination?.(id);
  };
  return <div className={styles.atlas}>
    <div className={styles.starChart} role="group" aria-label={copy.map}>
      <div className={styles.chartReticle} aria-hidden="true"><span /><span /><span /></div>
      {unlocked.map(world => <button
        key={world}
        type="button"
        className={styles.chartMarker}
        data-testid={`atlas-${world}`}
        data-current={world === game.body || undefined}
        aria-pressed={world === id}
        aria-label={bodyLabel(world, copy)}
        style={planetAppearance(world)}
        onClick={() => select(world)}
      >
        <span className={styles.planetDisc} aria-hidden="true" />
        <span className={styles.chartLabel}>{bodyLabel(world, copy)}</span>
      </button>)}
    </div>
    <div className={styles.chartInfo} style={planetAppearance(id)}>
      <div className={styles.chartSelection}>
        <span className={styles.planetDisc} aria-hidden="true" />
        <div className={styles.chartDetails} aria-live="polite">
          <strong>{bodyLabel(id, copy)}</strong>
          <p>{copy.worldNotes[id]}</p>
          {current && <span>{copy.currentLocation}</span>}
        </div>
        <div className={styles.chartPager}>
          <button type="button" aria-label={copy.previous} onClick={() => selectAdjacent(-1)}><ArrowLeft size={17} aria-hidden="true" /></button>
          <button type="button" aria-label={copy.next} onClick={() => selectAdjacent(1)}><ArrowRight size={17} aria-hidden="true" /></button>
        </div>
      </div>
      <div className={styles.chartActions}>
        {ready && <button type="button" onClick={depart} disabled={current} data-testid="world-fast-travel">
          <Orbit size={18} strokeWidth={1.65} aria-hidden="true" />{copy.fast}
        </button>}
        {ready && onChooseTarget && <button type="button" onClick={() => { leave(); onChooseTarget(id); }} data-testid="world-manual-target">
          <Compass size={18} strokeWidth={1.65} aria-hidden="true" />{copy.plotCourse}
        </button>}
        {ready && game.body !== "system" && <button type="button" onClick={() => { leave(); void scene.current?.fly("system"); }} data-testid="world-system-view">
          <Telescope size={18} strokeWidth={1.65} aria-hidden="true" />{copy.systemView}
        </button>}
        {!ready && onStaticDestination && <button type="button" onClick={depart} data-testid="world-fast-travel">
          <ArrowUpRight size={18} aria-hidden="true" />{id === "home" ? copy.home : id === "ai" ? copy.inspect : copy.browseProject}
        </button>}
      </div>
    </div>
  </div>;
}

export function GameMenu({ game, copy, scene, change, leave, log, locale = "pl" }: Shared & {
  change: (mode: CameraMode) => void; leave: () => void; log: RefObject<HTMLDetailsElement | null>; locale?: WorldLocale;
}) {
  const { body, expedition, equipment, setEquipment, mode } = game;
  const unlocked = awards(expedition);
  return <div className={styles.options}>
    <details ref={log}>
      <summary><Gem size={16} strokeWidth={1.55} aria-hidden="true" /> <span>{copy.journal}</span>
        <span className={styles.optionCount}>{expedition.finds.length}/{findCount}</span><ChevronDown size={15} strokeWidth={1.55} aria-hidden="true" /></summary>
      <div className={styles.optionContent}>
        {expedition.finds.length ? <ul aria-label={copy.discovery}>{expedition.finds.map(id => <li key={id}>{finds[id][localeIndex[locale]]}</li>)}</ul> : <p>{copy.none}</p>}
        {game.visited.length > 1 && <ul aria-label={copy.logged}>{game.visited.map(id => <li key={id}>{bodyLabel(id, copy)}</li>)}</ul>}
        {!!unlocked.length && <ul className={styles.awards} aria-label={copy.award}>{unlocked.map(id => <li key={id}>{copy.awards[id]}</li>)}</ul>}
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
          <button type="button" onClick={() => { change("planet"); scene.current?.resetCamera(); }}>{copy.reset}</button>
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
    <details>
      <summary><Gamepad2 size={16} strokeWidth={1.55} aria-hidden="true" /><span>{copy.controls}</span><ChevronDown size={15} strokeWidth={1.55} aria-hidden="true" /></summary>
      <div className={styles.optionContent}>
        <p>{copy.controlsOrbit}</p>
        <p>{copy.orbitKeys}</p>
        <p>{copy.spaceHelp}</p>
      </div>
    </details>
  </div>;
}
