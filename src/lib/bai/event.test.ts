import {describe,it,expect} from 'vitest'
import {episodes,type Example} from './factory'
import {localEvent,routeEvent,emptyRun,rowDetail,inspection} from './event'
const scenes=Object.keys(episodes(false)) as Example[]
describe('inbox routing',()=>{
  it.each([false,true])('keeps invoice, HR, claim and ambiguous messages separate, English %s',en=>{
    const {inputs,rows}=episodes(en).mailroom
    expect(inputs.map(port=>port[5]?.destination)).toEqual(['bill','hiring','cases',undefined])
    for(const [i,port] of inputs.entries()){
      const rule=port[5]!
      expect(rule.rule).toContain(rows[i]?.[0]??'Q-15')
      expect(rule.check).toContain(rows[i]?.[0]??'Q-15')
      if(i!==1)expect(rule.rule+' '+rule.guard).not.toMatch(/HR-03|CV|recruit|kadr/i)
    }
  })
})
describe('canvas event inspector',()=>{
  it.each(scenes)('%s one task, one event key, repeat does not create another task',example=>{
    const seed=localEvent(example)
    const hold=routeEvent(emptyRun,{...seed,match:null})
    expect(hold.status).toBe('missing')
    expect(hold.seen).toEqual([])
    expect(hold.queued).toBe(0)
    const run=routeEvent(hold,seed)
    expect(run.status).toBe('routed')
    expect(run.queued).toBe(1)
    const dup=routeEvent(run,{...seed})
    expect(dup.status).toBe('duplicate')
    expect(dup.queued).toBe(1)
    expect(dup.round).toBe(3)
    const other=routeEvent(dup,{...seed,source:'backup'})
    expect(other.queued).toBe(2)
    expect(routeEvent(emptyRun,{...seed,match:'unrelated'}).status).toBe('mismatch')
    expect(routeEvent(emptyRun,{...seed,id:''}).queued).toBe(0)
    expect(routeEvent(emptyRun,{...seed,allowed:false}).status).toBe('blocked')
    expect(routeEvent(emptyRun,{...seed,allowed:false}).seen).toEqual([])
    expect(routeEvent(run,{...seed,allowed:false}).status).toBe('blocked')
  })
  it.each([false,true])('explains every record independently of input order, English %s',en=>{
    const data=episodes(en)
    scenes.forEach(id=>{
      const profile=inspection(id,en)
      expect(profile.missing.length).toBeGreaterThan(10)
      expect(profile.destination).toBeTruthy()
      data[id].rows.forEach((_,i)=>{
        const [why,expression]=rowDetail(id,i,en)
        expect(why.length).toBeGreaterThan(18)
        expect(expression.length).toBeGreaterThan(4)
      })
    })
    expect(rowDetail('bill',1,true)[1]).toContain('3.40')
    expect(rowDetail('payments',2,false)[1]).toContain('250')
  })
})
