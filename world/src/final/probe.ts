import { engineeringPath } from '../engineering/bridge.ts'
import type { District } from './contract.ts'
import * as crm from '../ops/engine.ts'
import * as ai from '../orch/engine.ts'
import * as cars from '../star/engine.ts'
import * as solar from '../grid/engine.ts'
import * as wallet from '../card/engine.ts'
import { technologies, tx } from '../museum/registry.ts'

// These are disposable runs of the chapter engines. A scrub backwards must
// never replay an operation on a player's saved queue.
export function probe(id:District, step:number, en:boolean) {
  const t = (v:string) => tx(v,en)
  const n = (v:number) => v.toLocaleString(en?'en-US':'pl-PL',{maximumFractionDigits:2})
  const sample = (max:number, label:string, value:string, result:string, href?:string) =>
    ({max,label:t(label),value,result,href,progress:step/max})
  switch(id) {
    case 'b-crm': {
      const flow:crm.Action[] = [
        {type:'channel',channel:'email',on:true},
        {type:'link',from:'crm',to:'assign'},
        {type:'retry',id:1},
        {type:'contact',id:1},
        {type:'approve',id:1},
      ]
      const g = flow.slice(0,step).reduce(crm.reduce,crm.createGame(0))
      const lead=g.messages[0]
      const text = [
        'Połącz pocztę z CRM~Connect the inbox to the CRM',
        'Lead w CRM · brak reguły przydziału~Lead in CRM · assignment rule missing',
        'Przydzielono zadanie~Task assigned',
        'Ponowienie · bez duplikatu~Retry · no duplicate',
        'Oferta do akceptacji~Quote pending review',
        'Oferta zatwierdzona~Quote approved',
      ]
      return sample(flow.length,'Automatyzacja~Automation',step+' / '+flow.length,t(text[step])+
        (lead.quote?' · '+n(crm.total(lead.quote.lines))+' PLN':lead.owner?' · '+g.team.find(u=>u.id===lead.owner)?.name:''))
    }
    case 'b-ai': {
      const s=ai.initial()
      s.wired=true
      for(const role of ['inbox','crm','qa'] as const)
        ai.configure(s,role,{online:true,linked:true,grant:true,allow:['cardevo']})
      const ticket=ai.add(s,1,1)
      for(let i=0;i<step;i++) ai.next(s,ticket,en)
      const who=ticket.history.at(-1)?.who || 'Gmail'
      const next = ticket.stage === 'gate' ? t('Decyzja człowieka~Human decision') : ai.labels[ticket.stage][+en]
      return sample(6,'Przebieg zadania~Task trace',step+' / 6',who.toUpperCase()+' → '+next+' · '+ticket.paid+' u')
    }
    case 'energy': {
      const c=solar.defaults()
      c.panels=Array.from({length:18},(_,i)=>i)
      const hour=6+step
      const f=solar.day(c)[hour*4]
      return sample(14,'Godzina~Time',hour+':00','PV '+n(f.pv)+' kW · '+
        (f.grid>=0?t('pobór~import'):t('eksport~export'))+' '+n(Math.abs(f.grid))+' kW')
    }
    case 'cardevo': {
      const goal=step+2
      const g=wallet.reduce(wallet.createGame(),{type:'design',patch:{goal}})
      const {stats}=wallet.simulate(g.rules,[]).trial
      return sample(10,'Próg nagrody~Stamps per reward',String(goal),'14 '+t('dni~days')+' · '+t('wizyty~visits')+' '+stats.visits+' · '+t('nagrody~rewards')+' '+stats.rewards)
    }
    case 'starcars': {
      const car=cars.createGame()
      car.costs.price=9000+step*500
      car.costs.repairs=cars.repairs(car,true)
      const {ready,remaining}=cars.total(car)
      return sample(26,'Cena na aukcji~Auction price',n(car.costs.price)+' USD',n(ready)+' PLN · '+
        (remaining<0?t('ponad budżet~over budget'):t('w budżecie~within budget')))
    }
    case 'world': {
      const tech=technologies[step]
      return sample(technologies.length-1,'Technologia~Technology',t(tech.label),
        t('Projekty~Projects')+' · '+tech.projects.length+'  ↗',engineeringPath(en,'technical')+'?technology='+tech.id)
    }
  }
}
