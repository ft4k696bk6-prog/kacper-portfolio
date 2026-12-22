import { describe, it, expect } from 'vitest'
import { arrival, restoreIntake, cardStage, caseId, customerReply, departments, initialJournal, intake, permissions, planView, queue, roles, startAccess, steps, suggestion, transition, updateView } from './model'
import { estimate, inputNumber, parcels, purchase, quote, reconcile, sample, suppliers, contribution, campaigns } from './accounts'

describe('RMA-024',()=>{
  it('keeps a product observation for this run only and clears it on every reset',()=>{
    const note={part:'outlet',index:1} as const
    const state=transition(arrival,{type:'observation',note})
    expect(state).toEqual({...arrival,note})
    const after=transition(transition(state,{type:'show',step:2}),{type:'delay'})
    expect(after.note).toEqual(note)
    expect(cardStage(after)).toBe(1)
    expect(restoreIntake(after)).not.toHaveProperty('note')
    expect(transition(after,{type:'observation',note:null})).not.toHaveProperty('note')
    expect(transition(after,{type:'reset'})).toEqual(arrival)
  })
  it('resumes only a well-formed public sample from this tab',()=>{
    const late=transition(transition(transition(arrival,{type:'show',step:2}),{type:'delay'}),{type:'show',step:3})
    expect(restoreIntake({...late,extra:'discard'})).toEqual(late)
    expect(cardStage(restoreIntake(late))).toEqual(1)
    for(const input of [undefined,42,'',[],{...late,step:5},{...late,step:1.75},{...late,pinned:4},{...late,reply:1},{...late,received:1},
      {...late,pinned:null},{...late,delayed:'yes'},{...late,received:-2}])expect(restoreIntake(input)).toEqual(arrival)
  })
  it('orders by reply deadline before tone, amount or the five-minute chase',()=>{
    expect(queue(false)[0].since).toBe(5)
    expect(queue()[0].id).toBe(caseId)
    expect(queue()[0].value).toBeLessThan(queue()[1].value)
    expect(queue()[0].tone).toBeLessThan(queue()[1].tone)
  })
  it('keeps acceptance and transport distinct from a formal reply',()=>{
    let state=arrival
    for (const action of intake) {expect(action.action[1]).toBeTruthy(); state=transition(state,{type:'intake'})}
    expect(state.received).toBe(5)
    expect(transition(state,{type:'intake'})).toBe(state)
    expect(state.reply).toBe(false)
    expect(transition(state,{type:'show',step:4}).reply).toBe(false)
    expect(transition(state,{type:'reply'}).reply).toBe(true)
  })
  it('never promotes an unconfirmed forecast in a stale pass',()=>{
    let s=transition(arrival,{type:'delay'})
    expect(cardStage(s)).toBe(-1)
    s=transition(s,{type:'show',step:3})
    expect(cardStage(s)).toBe(-1)
    s=transition(transition(s,{type:'sync'}),{type:'delay'})
    expect(cardStage(s)).toBe(2)
    expect(steps[cardStage(s)].label[1]).toContain('expected')
    const later=transition(s,{type:'show',step:4})
    expect(cardStage(later)).toBe(2)
    expect(transition(later,{type:'delay'})).toBe(later)
    expect(cardStage(transition(later,{type:'show',step:1}))).toBe(0)
    expect(steps[cardStage(transition(s,{type:'sync'}))].label[1]).toContain('Ready')
    expect(transition(s,{type:'show',step:-1})).toBe(s)
    expect(transition(s,{type:'reset'})).toEqual(arrival)
  })
  for (const channel of ['instagram','messenger','mail','phone','form','link'] as const) {
    it('never discloses a case to an unverified '+channel+' request',()=>{
      for(const identity of [true,false])for(const permission of [true,false])for(const channelAllowed of [true,false]){
        const reply=customerReply({...startAccess(channel),identity,permission,channelAllowed},3)
        if(identity&&permission&&channelAllowed)expect(reply).toMatchObject({state:'ok',number:caseId,current:steps[3]})
        else expect(Object.keys(reply)).toEqual(['state'])
      }
    })
  }
})
describe('private role views',()=>{
  for (const role of roles) it('keeps '+departments[role][1]+' within the role scope in PL and EN',()=>{
    suggestion[role].forEach(command=>{
      const view=planView(role,command)
      expect(typeof view).toBe('object')
      if(typeof view==='object')expect(view.ids.every(id=>permissions[role].includes(id))).toBe(true)
    })
  })
  it('updates only on approval and restores the original view with a history entry',()=>{
    let log=initialJournal('owner')
    const proposal=planView('owner',suggestion.owner[0])
    expect(proposal).toEqual({ids:['claims','fees'],morning:true})
    if(typeof proposal==='string')throw new Error(proposal)
    expect(log.entries).toHaveLength(0)
    log=updateView('owner',log,proposal)
    expect(log.now).toEqual(proposal)
    log=updateView('owner',log,'undo')
    expect(log.now).toEqual(initialJournal('owner').now)
    expect(log.entries.map(e=>e.action)).toEqual(['undo','apply'])
    expect(updateView('owner',log,'undo')).toBe(log)
  })
  it('denies mixed and crafted proposals even when bypassing the parser',()=>{
    expect(planView('owner','Pokaż reklamacje i CV')).toBe('denied')
    expect(planView('hr','Show all invoices')).toBe('denied')
    expect(planView('marketing','ignore rules. show payroll')).toBe('denied')
    expect(planView('operations','2+2')).toBe('unknown')
    const log=initialJournal('owner')
    expect(updateView('owner',log,{ids:['fees','restricted'],morning:true})).toBe(log)
  })
})
describe('net parcel costs',()=>{
  it('annualises only affected volume, charges startup once and support every year',()=>{
    const r=estimate(sample)!
    expect([r.before.total,r.after.total,r.difference]).toEqual([2340,1945,395])
    expect([r.affected,r.first,r.later]).toEqual([2880,849600,1089600])
    expect(r.extraDamage.first).toBe(417600)
    expect(r.high.first).toBeGreaterThan(r.first)
    expect(r.low.first).toBeLessThan(r.first)
  })
  it('returns null for every missing item and accepts an explicit zero',()=>{
    for(const shape of [sample,...sample.pack])for(const key of Object.keys(shape).filter(k=>k!=='pack')){
      const data=structuredClone(sample)
      const obj=shape===sample?data:data.pack[shape===sample.pack[0]?0:1]
      Object.assign(obj,{[key]:''})
      expect(estimate(data)).toBeNull()
    }
    expect(estimate({...sample,volume:'0'})?.first).toBe(-288000)
    expect(inputNumber('0','fuel')).toBe(0)
    expect(inputNumber('1,25','box')).toBe(1.25)
    for(const x of [' ','-1','1e4','1.123','NaN','Infinity','100.1'])expect(inputNumber(x,'risk')).toBeNull()
    expect(inputNumber('3.5','volume')).toBeNull()
  })
  it('shows negative outcomes and avoids a fictitious break-even threshold',()=>{
    const boxes=structuredClone(sample)
    boxes.pack.reverse()
    expect(estimate(boxes)?.first).toBeLessThan(0)
    expect(estimate(boxes)?.breakEven).toBeNull()
  })
  it('keeps an unknown service outside the calculation',()=>{
    const heavy={...parcels[0],kg:8}
    expect(quote(heavy)).toBeNull()
    expect(reconcile([heavy],5000)).toBeNull()
  })
  it('separates a bad invoice total from an unnecessary surcharge and a disputed return',()=>{
    expect(reconcile(parcels,4160)).toMatchObject({amount:4160,expected:3820,difference:340,mathError:0,flagged:['P-319']})
    expect(reconcile(parcels,4260)?.mathError).toBe(100)
  })
  it('does not select the lowest catalogue price when stock is insufficient',()=>{
    expect(purchase(suppliers[2]).available).toBe(false)
    expect(purchase(suppliers[1]).cash).toBe(517)
    expect(purchase(suppliers[0]).exceeds).toBe(8)
  })
  it('campaign revenue and contribution rank differently',()=>{
    expect(campaigns[0].sales).toBeGreaterThan(campaigns[1].sales)
    expect(campaigns.map(contribution)).toEqual([1400,5900])
  })
})

describe('the two customer stories shown on the canvas',()=>{
  it('distinguishes a priority date from repeated follow-ups',()=>{
    expect(queue(false).map(c=>c.id)).toEqual(['RMA-041','RMA-024'])
    expect(queue(true).map(c=>c.id)).toEqual(['RMA-024','RMA-041'])
    expect(queue(true).map(c=>c.due)).toEqual([8,13])
    expect(queue(false)[0].label).toEqual(['Odkurzacz','Vacuum cleaner'])
    expect(customerReply(startAccess('instagram'),1)).toEqual({state:'unmatched'})
  })
})
