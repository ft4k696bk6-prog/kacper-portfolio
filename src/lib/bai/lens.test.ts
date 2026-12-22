import {describe,it,expect} from 'vitest'
import {newCard} from './board'
import {gallery} from './gallery'
import {lens} from './lens'

const samples=[{...newCard('messages',1),part:2},{...newCard('custom',1),total:210},newCard('messages',1),newCard('margin',1)]
const date=Date.UTC(2026,11,7,12)
const stacked=gallery.filter(d=>!d.loading&&((d.family==='area'&&d.key!=='default-type')||['stacked-type','expanded-type','percent-type'].includes(d.key)))
describe('conservation for stacked and percentage templates',()=>{
  it('covers both chart engines and all three stack modes',()=>{
    for(const engine of ['r','e'])for(const kind of ['base','percent-type','expanded-type','stacked-type']){
      expect(stacked.some(d=>d.engine===engine&&d.key===kind)).toBe(true)
    }
  })
  for(const entry of stacked)it(entry.id,()=>{
    const mode=entry.key==='percent-type'?'percent':entry.key==='expanded-type'?'expanded':'stacked'
    for(const card of samples){
      const m=lens(card,14,true,date,entry)
      const single=m.d.series.length<=1
      expect(m.split).toBe(!single)
      expect(m.stackMode(mode)).toBe(single?'default':mode)
      const displayed=m.line.map(v=>m.stackMode(mode)==='default'?v.desktop:v.desktop+v.mobile)
      expect(displayed).toEqual(m.d.values)
      expect(displayed.reduce((n,x)=>n+x,0)).toEqual(m.d.total)
      if(single){
        expect(m.labels).toEqual(['Current','Previous'])
        expect(m.line.map(v=>v.mobile)).toEqual(m.d.previous)
      }else expect(m.labels[1]).toBe('Other')
    }
  })
})
