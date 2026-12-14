import test from 'node:test'
import assert from 'node:assert/strict'
import { selectProfile, governor } from '../src/quality.ts'
import { probe } from '../src/final/probe.ts'
import { technologies } from '../src/museum/registry.ts'
import { handoff } from '../src/orch/experiment.ts'
import { compareRoof } from '../src/grid/experiment.ts'

test('auto quality uses the device, manual preferences win', () => {
  const desktop = { cores: 8, memory: 8, pixels: 1920 * 1080, mobile: false }
  assert.equal(selectProfile('Auto', desktop), 'Ultra')
  assert.equal(selectProfile('Auto', {...desktop, mobile:true}), 'Balanced')
  assert.equal(selectProfile('Auto', {...desktop, pixels:8e6}), 'Balanced')
  for (const hint of [{memory:2}, {cores:4}, {saveData:true}]) {
    assert.equal(selectProfile('Auto', {...desktop, ...hint}), 'Performance')
    assert.equal(selectProfile('Ultra', {...desktop, ...hint}), 'Ultra')
  }
})

test('the automatic renderer backs off on sustained frame cost and recovers conservatively', () => {
  const env = { matchMedia:()=>({matches:false}), innerWidth:1200, innerHeight:720, devicePixelRatio:1 }
  const descriptors = Object.getOwnPropertyDescriptors(globalThis)
  Object.assign(globalThis, env)
  try {
    const canvas = { dataset:{} }
    const renderer = governor(canvas,'Auto')
    let current = renderer.resize(1200,720,false)
    const cap = current
    const frames = (n,ms) => {for (let i=0; i<n; i++) renderer.sample(ms, v=>{current=v})}
    frames(45,500)
    frames(44,55)
    assert.equal(current,cap)
    frames(1,55)
    const lowered = current
    assert.ok(lowered < cap)
    frames(135,16.7)
    assert.equal(current,lowered)
    frames(45,16.7)
    assert.ok(current > lowered && current <= cap)
    frames(3600,16.7)
    assert.equal(current,cap)
  } finally {
    for(const key of Object.keys(env)) {
      if(descriptors[key]) Object.defineProperty(globalThis,key,descriptors[key])
      else delete globalThis[key]
    }
  }
})

test('all six station probes can rewind without carrying state across chapters', () => {
  for (const id of ['b-crm','cardevo','starcars','b-ai','energy','world']) {
    for (const en of [true,false]) {
      const first=probe(id,0,en)
      const last=probe(id,first.max,en)
      assert.notEqual(first.value,last.value)
      assert.equal(last.progress,1)
      for (let i=first.max; i>=0; i--) {
        const sample=probe(id,i,en)
        assert.doesNotMatch(sample.value+' '+sample.result,/undefined|NaN|~/)
        if(id==='world') assert.equal(sample.href,(en?'/en':'')+'/engineering/technical/?technology='+technologies[i].id)
      }
      assert.deepEqual(probe(id,0,en),first)
    }
  }
  assert.match(probe('b-crm',5,true).result,/approved/)
  assert.match(probe('b-ai',6,true).result,/Human decision/)
  assert.match(probe('starcars',26,true).result,/over budget/)
})
test('disconnect, reconnect and retry preserve the failure and stop before sending', () => {
  const fail=handoff(4,true,true)
  assert.equal(fail.j.reason,'link')
  assert.equal(fail.j.stage,'crm')
  const retry=handoff(4,false,true,true)
  assert.equal(retry.j.retry,1)
  assert.equal(retry.blocked,false)
  assert.deepEqual(retry.j.history.slice(0,fail.j.history.length),fail.j.history)
  const gate=handoff(6,false,true,true)
  assert.equal(gate.j.stage,'gate')
  assert.equal(gate.j.retry,1)
  assert.equal(gate.j.paid,handoff(6,false,true).j.paid)
})
test('PV comparison uses the same weather, real quarter-hour balance and a clean baseline', () => {
  const zero=compareRoof(0,false,48)
  const sun=compareRoof(18,false,48)
  const cloud=compareRoof(18,true,48)
  assert.equal(zero.daily,zero.base)
  assert.ok(sun.frame.pv>cloud.frame.pv)
  assert.ok(sun.daily < cloud.daily && cloud.daily < cloud.base)
  assert.equal(sun.base,zero.daily)
  assert.equal(compareRoof(18,false,0).frame.pv,0)
})
