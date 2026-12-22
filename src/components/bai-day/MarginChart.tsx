"use client"

import { campaigns, contribution } from './accounts'
import { EvilBarChart } from './vendor/bar'
import { useDay } from './shared'
import { number } from './model'

// Evil Charts' Recharts bar series. Amounts and the adjacent table share a fixture.
export default function MarginChart({metric}:{metric:'sales'|'net'}){
  const {t,en,still}=useDay()
  const color=metric==='sales'?['#bcb1ff','#7774df']:['#7debd4','#2fafa4']
  const label=metric==='sales'?t('Sprzedaż (zł)','Sales (PLN)'):t('Marża (zł)','Contribution (PLN)')
  const data=campaigns.map(c=>({name:c.ref,amount:metric==='sales'?c.sales:contribution(c)}))
  return <EvilBarChart key={metric} data={data} config={{amount:{label,colors:{light:color,dark:color}}}}
      className="day-evil" barRadius={9} animationType={still?'none':'left-to-right'}
      chartProps={{maxBarSize:98,accessibilityLayer:true,margin:{left:2,top:9,right:16,bottom:3},title:label}}>
    <EvilBarChart.Grid vertical={false} stroke="#ffffff20"/>
    <EvilBarChart.YAxis width={53} tick={{fontSize:12,fill:'#b9bdce'}} tickFormatter={v=>number(en,Number(v))}/>
    <EvilBarChart.XAxis dataKey="name" tick={{fontSize:13,fill:'#e5e6f4'}}/>
    <EvilBarChart.Tooltip/>
    <EvilBarChart.Bar dataKey="amount" variant="gradient" enableHoverHighlight/>
  </EvilBarChart>
}
