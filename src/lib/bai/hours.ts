import {distribute,type ChartData} from './data'

// Synthetic hourly pattern, always allocated separately for each category so
// filtering or shortening a period cannot change the overlap. Noon avoids DST.
const shape=[1,1,1,1,1,2,7,18,31,42,51,48,37,29,39,45,33,19,21,24,17,14,9,4]
export function hours(d:ChartData,today:number,en:boolean){
  const names=en?['Mon','Tue','Wed','Thu','Fri','Sat','Sun']:['Pn','Wt','Śr','Cz','Pt','So','Nd']
  const rows=names.map(()=>shape.map(()=>0))
  const date=new Date(today||Date.UTC(2026,11,7,12))
  date.setHours(12,0,0,0)
  d.values.forEach((_,i)=>{
    const offset=i+1-d.values.length
    const weekday=(date.getDay()+6+offset+35)%7
    const batch=date.getDate()+offset
    const weights=shape.map((w,j)=>w*(1+.36*Math.sin(1.7*batch+2.35*j)+.22*Math.cos(batch*.59+j*1.6))*(weekday>=5&&j<12?.48:1))
    for(const s of d.series){
      distribute(s.values[i],weights).forEach((value,k)=>{rows[weekday][k]+=value})
    }
  })
  const values=rows.flat()
  const peak=Math.max(...values)
  return {rows,peak,values,names,highest:values.indexOf(peak)}
}
export type HourMap=ReturnType<typeof hours>
export const clockLabel=(i:number)=>String(i%24).padStart(2,'0')+':00'
