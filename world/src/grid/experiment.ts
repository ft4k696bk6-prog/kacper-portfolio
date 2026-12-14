import { day, defaults, dt } from './engine.ts'

export function compareRoof(panels:number,overcast:boolean,slot:number) {
  const base=defaults()
  const c={...base,panels:Array.from({length:panels},(_,i)=>i)}
  const weather=overcast?'overcast':'sun'
  const frames=day(c,weather)
  const imported=(rows:typeof frames)=>rows.reduce((v,row)=>v+Math.max(0,row.grid)*dt,0)
  return {c,weather,frame:frames[slot],daily:imported(frames),base:imported(day({...base,panels:[]},weather))}
}
