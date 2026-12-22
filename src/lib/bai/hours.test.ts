import {describe,it,expect} from 'vitest'
import {hours} from './hours'
import {chartData} from './data'
import {metricKeys,metrics,newCard,periods,validBoard} from './board'
const today=new Date(2026,11,7,12).getTime()
const sum=(values:number[])=>values.reduce((a,b)=>a+b,0)
describe('hourly heatmap samples',()=>{
  it('is selectable as a local style',()=>{
    expect(validBoard({days:14,cards:[{...newCard('messages',2),style:'hours'}]})).toBe(true)
  })
  it.each(metricKeys)('preserves %s totals, filters and calendar across periods',metric=>{
    const card=newCard(metric,2)
    for(const n of periods)for(const total of [undefined,1,8921765]){
      const raw=chartData({...card,total},n,false)
      const grid=hours(raw,today,false)
      expect(grid.rows.length).toBe(7)
      expect(grid.names[0]).toBe('Pn')
      expect(grid.rows.every(v=>v.length===24&&v.every(s=>Number.isSafeInteger(s)&&s>=0))).toBe(true)
      expect(sum(grid.rows.flat())).toBe(raw.total)
      expect(grid.peak).toBe(Math.max(...grid.rows.flat()))
      expect(grid.rows.map(sum)).toEqual(Array.from({length:7},(_,i)=>sum(raw.values.filter((_,k)=>(k-n+1+35)%7===i))))
      if(!total){
        const selected=metrics[metric].parts.map((_,i)=>hours(chartData({...card,part:i+1},n,true),today,true))
        expect(grid.rows.flat().map((_,i)=>sum(selected.map(s=>s.rows[Math.floor(i/24)][i%24])))).toEqual(grid.rows.flat())
      }
    }
  })
})
