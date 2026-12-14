import { initial, add, configure, next, labels, roles } from './engine.ts'
import type { Display } from './Scene.tsx'

export function handoff(step:number,offline:boolean,en:boolean,repaired=false) {
  const s=initial()
  s.wired=true
  for (const role of ['inbox','crm','qa'] as const) {
    configure(s,role,{online:true,linked:!(role==='crm' && (offline || repaired)),grant:true,allow:['cardevo']})
  }
  const j=add(s,1,1)
  for(let i=0;i<step;i++) {
    next(s,j,en)
    if (repaired && j.stage==='crm' && j.reason==='link') {
      // Preserve the blocked entry and retry the same ticket in this isolated run.
      configure(s,'crm',{linked:true})
      next(s,j,en)
    }
    if(j.reason) break
  }
  const role = j.stage==='crm'?'crm':j.stage==='qa'||j.stage==='gate'?'qa':'inbox'
  const display:Partial<Display>={
    flow:[{id:j.id,agent:role,source:j.source,status:j.reason?'failed':j.stage}],
    focus:role, dispatch:true, sync:false, wide:false, gate:j.stage==='gate',
    team:roles.map(id=>({role:id,active:s.team[id].online,ok:s.team[id].linked})),
    load:j.paid/12,alarm:!!j.reason,hit:()=>{},
  }
  return {j,display,title:labels[j.stage][+en],blocked:!!j.reason}
}
