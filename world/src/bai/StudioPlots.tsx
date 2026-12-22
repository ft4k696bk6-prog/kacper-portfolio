import { EvilBarChart } from '@/components/bai-day/vendor/bar'
import { EvilAreaChart } from '@/components/bai-day/vendor/area'
import { EvilComposedChart } from '@/components/bai-day/vendor/composed'
import type { Style } from '@/lib/bai/board'
import type { ChartData } from '@/lib/bai/data'

// The portfolio editor provides keyboard/cursor readouts and drag handling.
// Recharts owns the plot. A single scale and dataset drive both representations.
export default function StudioPlots({style,data,shades,still}:{style:Style;data:ChartData;shades:string[];still:boolean}){
  const comparison=style==='duo'||style==='compare'
  const columns=comparison?[data.values,data.previous]:data.series.map(v=>v.values)
  const rows=data.values.map((_,i)=>({day:i+1,v0:columns[0][i],v1:columns[1]?.[i]??0,v2:columns[2]?.[i]??0,v3:columns[3]?.[i]??0}))
  const keys=(['v0','v1','v2','v3'] as const).slice(0,columns.length)
  const colour=(i:number)=>{
    const colors=[shades[i]]
    return {label:'',colors:{light:colors,dark:colors}}
  }
  const config={v0:colour(0),v1:colour(1),v2:colour(2),v3:colour(3)}
  const opts={data:rows,className:'ba-studio-plot',config,chartProps:{accessibilityLayer:false,margin:{left:1,top:7,right:1,bottom:3}}}
  const animationType=still?'none':'left-to-right'
  if(style==='duo'){
    return <EvilComposedChart {...opts} animationType={animationType} xDataKey="day" curveType="monotone">
      <EvilComposedChart.Grid vertical={false} stroke="#ffffff19"/>
      <EvilComposedChart.Bar dataKey="v0" variant="gradient"/>
      <EvilComposedChart.Line dataKey="v1" glow/>
    </EvilComposedChart>
  }
  if(style==='stacked'){
    return <EvilBarChart {...opts} stackType="stacked" animationType={animationType} barRadius={4}>
      <EvilBarChart.Grid vertical={false} stroke="#ffffff19"/>
      {keys.map((key,i)=><EvilBarChart.Bar key={key} dataKey={key} variant={i%2?'hatched':'gradient'}/>)}
    </EvilBarChart>
  }
  return <EvilAreaChart {...opts} animationType={animationType} curveType="monotone" stackType={comparison?'default':'stacked'}>
    <EvilAreaChart.Grid vertical={false} stroke="#ffffff19"/>
    {keys.map((key,i)=><EvilAreaChart.Area key={key} dataKey={key} variant={i%2?'dotted':'gradient'}
      strokeVariant={comparison&&i===1?'dashed':'solid'} strokeWidth={comparison&&i===1?1.7:2.4}/>)}
  </EvilAreaChart>
}
