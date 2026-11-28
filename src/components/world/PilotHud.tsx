"use client";
import { useEffect,useRef,useState,type PointerEvent } from "react";
import { ArrowUp,Compass,Diamond,Map,Orbit,Settings,Zap,Hand } from "lucide-react";
import type { RefObject } from "react";
import type { WorldController } from "./scene";
import type { useWorldGame } from "./useWorldGame";
import type { GameCopy } from "./gameCopy";
import { planets } from "./planets";
import styles from "./pilot.module.css";
type Props={game:ReturnType<typeof useWorldGame>;copy:GameCopy;scene:RefObject<WorldController|null>;exit:()=>void;travel:()=>void;play:()=>void;paused:boolean};
const keysToMove=new Set(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"," "]);
export function PilotHud({game,copy,scene,exit,travel,play,paused}:Props){
  const keys=useRef(new Set<string>()),stick=useRef({x:0,y:0}),boost=useRef(false),pad=useRef<number|null>(null);
  const [knob,setKnob]=useState({x:0,y:0});
  useEffect(()=>{
    const controller=scene.current;
    const k=keys.current;
    const send=()=>{
      const x=Number(k.has("d")||k.has("arrowright"))-Number(k.has("a")||k.has("arrowleft"));
      const y=Number(k.has("w")||k.has("arrowup"))-Number(k.has("s")||k.has("arrowdown"));
      const gamepad=Array.from(navigator.getGamepads?.()??[]).find(p=>p?.connected);
      const dead=(n:number)=>Math.abs(n)>.16?n:0;
      const gx=dead(gamepad?.axes[0]??0),gy=-dead(gamepad?.axes[1]??0);
      controller?.setExplorerInput(paused?0:Math.max(-1,Math.min(1,x+stick.current.x+gx)),paused?0:Math.max(-1,Math.min(1,y+stick.current.y+gy)),!paused&&(boost.current||k.has(" ")||!!gamepad?.buttons[0]?.pressed));
    };
    const reset=()=>{keys.current.clear();stick.current={x:0,y:0};boost.current=false;setKnob({x:0,y:0});send();};
    const down=(e:KeyboardEvent)=>{if(paused||!keysToMove.has(e.key.toLowerCase())||e.ctrlKey||e.metaKey||e.altKey||e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement||e.target instanceof HTMLTextAreaElement||e.key===" "&&e.target instanceof HTMLButtonElement)return;e.preventDefault();keys.current.add(e.key.toLowerCase());send();};
    const up=(e:KeyboardEvent)=>{keys.current.delete(e.key.toLowerCase());send();};
    window.addEventListener("keydown",down);window.addEventListener("keyup",up);window.addEventListener("blur",reset);
    const interval=window.setInterval(send,40);
    if(paused)reset();
    return()=>{clearInterval(interval);window.removeEventListener("keydown",down);window.removeEventListener("keyup",up);window.removeEventListener("blur",reset);k.clear();stick.current={x:0,y:0};boost.current=false;controller?.setExplorerInput(0,0);};
  },[paused,scene]);
  function move(e:PointerEvent<HTMLDivElement>){
    if(pad.current!==e.pointerId)return;const rect=e.currentTarget.getBoundingClientRect();
    let x=(e.clientX-rect.left-rect.width/2)/(rect.width*.36),y=(e.clientY-rect.top-rect.height/2)/(rect.height*.36);
    const length=Math.max(1,Math.hypot(x,y));x/=length;y/=length;stick.current={x,y:-y};setKnob({x,y});
  }
  function release(){pad.current=null;stick.current={x:0,y:0};setKnob({x:0,y:0});}
  const {found,total,bearing,distance}=game.explorerStatus;
  const inSpace=game.body==="system";
  const {target,distance:spaceDistance,canDock}=game.spaceStatus;
  return <div className={styles.overlay}>
    <div className={styles.mission}>
      <div className={styles.planet}><span className={styles.planetOrb}/>{inSpace?copy.spacePilot:planets[game.body==="system"?"home":game.body].label}</div>
      {inSpace?<><div className={styles.objective}><Compass size={17}/><span>{target?planets[target].label:copy.travel}</span></div><p className={styles.spaceDistance}>{canDock?copy.dockReady:copy.approachPlanet+" · "+spaceDistance}</p></>:<>
      <div className={styles.objective}><Diamond size={17} aria-hidden="true"/><span>{copy.mission}</span><strong>{found}/{total}</strong></div>
      <div className={styles.progress}>{Array.from({length:total},(_,i)=><span key={i} data-collected={i<found}/>)}</div></>}
    </div>
    {!inSpace&&found<total&&<div className={styles.radar}><div className={styles.compass}><Compass size={48} strokeWidth={.85}/><ArrowUp className={styles.needle} style={{transform:`rotate(${bearing}rad)`}} size={32}/></div><strong>{distance} m</strong></div>}
    <div className={styles.joystick} aria-label={copy.moveShip} onPointerDown={e=>{if(pad.current!==null)return;pad.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);move(e);}} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
      <span className={styles.stick} style={{transform:`translate(${knob.x*33}px,${knob.y*33}px)`}}/>
    </div>
    <div className={styles.actions}>
      <button type="button" className={styles.boost} aria-label={copy.boost} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);boost.current=true;}} onPointerUp={()=>{boost.current=false;}} onPointerCancel={()=>{boost.current=false;}} onLostPointerCapture={()=>{boost.current=false;}}><Zap size={24}/></button>
      {inSpace&&canDock&&<button type="button" className={styles.dock} onClick={()=>scene.current?.dockSpace()}><Orbit size={21}/><span>{copy.enterOrbit}</span></button>}
      {!inSpace&&game.actionPrompt&&<button type="button" onClick={()=>scene.current?.interact()}><Hand size={21}/><span>{copy.actions[game.actionPrompt]??copy.interactNow}</span></button>}
    </div>
    <div className={styles.nav}>
      {inSpace?<button type="button" onClick={exit}><Map size={19}/><span>{copy.map}</span></button>:<>
      <button type="button" onClick={()=>scene.current?.startSpaceFlight()}><Map size={19}/><span>{copy.spacePilot}</span></button>
      <button type="button" onClick={exit}><Orbit size={19}/><span>{copy.orbitView}</span></button>
      <button type="button" onClick={play}><Hand size={19}/><span>{copy.playZone}</span></button></>}
      <button type="button" onClick={travel} aria-label={copy.settings}><Settings size={19}/></button>
    </div>
    <p className={styles.keyboard}>{copy.pilotHelp}</p>
  </div>;
}
