/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EvilHeatmapChart } from "@/components/bai-day/vendor/heatmap"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.heat
  const chartConfig=config
  switch(entry.key){
    case 'base': return (
    <EvilHeatmapChart animation={!still} className="ba-live" range={model.interval} cellSize={21} data={data} config={chartConfig}>
          <EvilHeatmapChart.Cell dataKey="contributions" />
          <EvilHeatmapChart.MonthLabel labels={en?undefined:["Sty","Lut","Mar","Kwi","Maj","Cze","Lip","Sie","Wrz","Paź","Lis","Gru"]} />
          <EvilHeatmapChart.DayLabel labels={model.daysShort} />
          <EvilHeatmapChart.Tooltip />
          <EvilHeatmapChart.Legend lessLabel={en?"Low":"Mało"} moreLabel={en?"High":"Dużo"} />
        </EvilHeatmapChart>
    )
    case 'clickable': return (
    <EvilHeatmapChart animation={!still}
            className="ba-live" range={model.interval} cellSize={21}
            data={data}
            config={chartConfig}
          >
            <EvilHeatmapChart.Cell dataKey="contributions" isClickable />
            <EvilHeatmapChart.MonthLabel labels={en?undefined:["Sty","Lut","Mar","Kwi","Maj","Cze","Lip","Sie","Wrz","Paź","Lis","Gru"]} />
            <EvilHeatmapChart.DayLabel labels={model.daysShort} />
            <EvilHeatmapChart.Tooltip />
          </EvilHeatmapChart>
    )
    case 'monday-start': return (
    <EvilHeatmapChart animation={!still}
          className="ba-live" range={model.interval} cellSize={21}
          data={data}
          config={chartConfig}
          weekStart="monday"
        >
          <EvilHeatmapChart.Cell dataKey="contributions" />
          <EvilHeatmapChart.MonthLabel labels={en?undefined:["Sty","Lut","Mar","Kwi","Maj","Cze","Lip","Sie","Wrz","Paź","Lis","Gru"]} />
          <EvilHeatmapChart.DayLabel labels={model.daysShort}  />
          <EvilHeatmapChart.Tooltip valueFormatter={v=>model.total(v)}  />
          <EvilHeatmapChart.Legend lessLabel={en?"Low":"Mało"} moreLabel={en?"High":"Dużo"} />
        </EvilHeatmapChart>
    )
    case 'rounded-cells': return (
    <EvilHeatmapChart animation={!still}
          className="ba-live" range={model.interval} cellSize={21}
          data={data}
          config={chartConfig}
        >
          <EvilHeatmapChart.Cell dataKey="contributions" radius={6} gap={5} />
          <EvilHeatmapChart.MonthLabel labels={en?undefined:["Sty","Lut","Mar","Kwi","Maj","Cze","Lip","Sie","Wrz","Paź","Lis","Gru"]} />
          <EvilHeatmapChart.DayLabel labels={model.daysShort} />
          <EvilHeatmapChart.Tooltip valueFormatter={v=>model.total(v)}  />
          <EvilHeatmapChart.Legend lessLabel={en?"Low":"Mało"} moreLabel={en?"High":"Dużo"} />
        </EvilHeatmapChart>
    )
    case 'thresholds': return (
    <EvilHeatmapChart animation={!still}
          className="ba-live" range={model.interval} cellSize={21}
          data={data}
          config={chartConfig}
          thresholds={model.tiers}
        >
          <EvilHeatmapChart.Cell dataKey="contributions" />
          <EvilHeatmapChart.MonthLabel labels={en?undefined:["Sty","Lut","Mar","Kwi","Maj","Cze","Lip","Sie","Wrz","Paź","Lis","Gru"]} />
          <EvilHeatmapChart.DayLabel labels={model.daysShort} />
          <EvilHeatmapChart.Tooltip />
          <EvilHeatmapChart.Legend lessLabel={en?"Low":"Mało"} moreLabel={en?"High":"Dużo"}  />
        </EvilHeatmapChart>
    )
    case 'year-range': return (
    <EvilHeatmapChart animation={!still}
          className="ba-live" range={model.interval} cellSize={21}
          data={data}
          config={chartConfig}
          scale="linear"
        >
          <EvilHeatmapChart.Cell dataKey="contributions" />
          <EvilHeatmapChart.MonthLabel labels={en?undefined:["Sty","Lut","Mar","Kwi","Maj","Cze","Lip","Sie","Wrz","Paź","Lis","Gru"]} />
          <EvilHeatmapChart.DayLabel labels={model.daysShort} />
          <EvilHeatmapChart.Tooltip />
          <EvilHeatmapChart.Legend lessLabel={en?"Low":"Mało"} moreLabel={en?"High":"Dużo"} align="left" />
        </EvilHeatmapChart>
    )
    case 'loading-state': return (
    <EvilHeatmapChart animation={!still}
          className="ba-live" range={model.interval} cellSize={21}
          data={[]}
          config={chartConfig}
          isLoading
        >
          <EvilHeatmapChart.Cell dataKey="contributions" />
          <EvilHeatmapChart.MonthLabel labels={en?undefined:["Sty","Lut","Mar","Kwi","Maj","Cze","Lip","Sie","Wrz","Paź","Lis","Gru"]} />
          <EvilHeatmapChart.DayLabel labels={model.daysShort} />
          <EvilHeatmapChart.Tooltip />
          <EvilHeatmapChart.Legend lessLabel={en?"Low":"Mało"} moreLabel={en?"High":"Dużo"} />
        </EvilHeatmapChart>
    )
    default:return null
  }
}
