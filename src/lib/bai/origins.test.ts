import { describe, expect, it } from 'vitest'
import { metricKeys, metrics, newCard, periods, validBoard } from './board'
import { sourcesOf } from './origins'
import { chartData } from './data'
import { desk, suitsDesk } from './desks'
import { roles } from '@/components/bai-day/model'

describe('sample sources and role layouts',()=>{
  it.each(metricKeys)('reconciles all source columns and rows for %s',metric=>{
    for(const days of periods) for(const total of [undefined,1,7,4506,9999999]){
      for(let part=0;part<=metrics[metric].parts.length;part++){
        const card={...newCard(metric,1),part,total}
        const d=chartData(card,days,false), sources=sourcesOf(card,days,false,d)
        expect(sources.map(s=>s.key)).toEqual(sourcesOf(card,days,true).map(s=>s.key))
        expect(sources.every(s=>s.label&&s.total>=0)).toBe(true)
        expect(new Set(sources.map(s=>s.key)).size).toBe(sources.length)
        expect(sources.reduce((sum,s)=>sum+s.total,0)).toBe(d.total)
        d.series.forEach((v,i)=>expect(sources.reduce((sum,s)=>sum+s.parts[i],0)).toBe(v.total))
      }
    }
  })
  it.each(roles)('uses a fresh layout for %s',role=>{
    const a=desk(role)
    expect(validBoard(a) && suitsDesk(role,a)).toBe(true)
    const b=desk(role)
    a.cards.pop()
    expect(b.cards).toHaveLength(a.cards.length+1)
    expect(suitsDesk(role,desk('hr'))).toBe(role==='hr')
  })
})

import {styles} from './board'
import {directReply} from './intent'

describe('chart families are editable and based on reconciled figures',()=>{
  it('represents all nine chart families with a shared board format',()=>{
    for(const style of ['layers','stacked','duo','heatmap','line','pie','radar','radial','sankey']) expect(styles).toContain(style)
    expect(metricKeys.filter(key=>key!=='custom')).toHaveLength(21)
  })
  it.each(metricKeys)('prior, current, and all categories agree for %s',metric=>{
    for(const days of periods)for(const total of [undefined,1,7,4506,9999999]){
      const d=chartData({...newCard(metric,1),total},days,false)
      const sum=(list:number[])=>list.reduce((v,n)=>v+n,0)
      expect(sum(d.previous)).toEqual(d.prior)
      expect(sum(d.values)).toEqual(d.total)
      expect(d.previous).toHaveLength(days)
      for(const row of d.series)expect(sum(row.previous)).toEqual(row.prior)
    }
  })
  it.each([
    ['Zmień wykres wiadomości na mapę ciepła','heatmap'],['Zmień wiadomości na wykres Sankeya','sankey'],
    ['Change messages to a radar chart','radar'], ['Change messages to a radial chart','radial'],
    ['Zmień wiadomości na słupki z linią','duo'], ['Change messages to stacked bars','stacked'],
    ['Zmień wiadomości na wykres warstwowy','layers'],['Change messages to stacked area','layers']
  ])('understands %s',(q,style)=>{
    const edit=directReply(q,desk('owner'),q.startsWith('Change'))?.edits?.[0]
    expect(edit).toMatchObject({op:'update',id:1,style})
  })
})

import {changeBoard} from './board'
import {gallery} from './gallery'
it('rejects invalid variants, stale pairings, and loading animations on saved boards',()=>{
  const base=desk('owner')
  expect(gallery).toHaveLength(245)
  expect(new Set(gallery.map(d=>d.id)).size).toBe(gallery.length)
  for(const entry of gallery){
    const changed=changeBoard(base,[{op:'update',id:1,style:entry.style,variant:entry.id}])
    if(entry.loading)expect(changed).toBeNull()
    else {
      expect(changed?.cards[0].variant).toBe(entry.id)
      expect(changeBoard(changed!,[{op:'update',id:1,colour:'blue'}])?.cards[0].variant).toBe(entry.id)
      expect(changeBoard(changed!,[{op:'update',id:1,style:'ring'}])?.cards[0].variant).toBeUndefined()
    }
  }
  expect(changeBoard(base,[{op:'update',id:1,variant:'../../unknown'}])).toBeNull()
  expect(changeBoard(base,[{op:'update',id:1,variant:'r-pie-base',style:'line'}])).toBeNull()
})
