/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EChartsHeatmapChart } from "@/components/bai-day/vendor/echarts-heatmap"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.heat
  const chartConfig=config
  switch(entry.key){
    case 'base': return (
    <EChartsHeatmapChart animation={!still} className="ba-live" range={model.interval} cellSize={21} data={data} config={chartConfig}>
          <EChartsHeatmapChart.Cell dataKey="contributions" />
          <EChartsHeatmapChart.MonthLabel labels={en?undefined:["Sty","Lut","Mar","Kwi","Maj","Cze","Lip","Sie","Wrz","Paź","Lis","Gru"]} />
          <EChartsHeatmapChart.DayLabel labels={model.daysShort} />
          <EChartsHeatmapChart.Tooltip />
          <EChartsHeatmapChart.Legend lessLabel={en?"Low":"Mało"} moreLabel={en?"High":"Dużo"} />
        </EChartsHeatmapChart>
    )
    case 'clickable': return (
    <EChartsHeatmapChart animation={!still}
            className="ba-live" range={model.interval} cellSize={21}
            data={data}
            config={chartConfig}
          >
            <EChartsHeatmapChart.Cell dataKey="contributions" isClickable />
            <EChartsHeatmapChart.MonthLabel labels={en?undefined:["Sty","Lut","Mar","Kwi","Maj","Cze","Lip","Sie","Wrz","Paź","Lis","Gru"]} />
            <EChartsHeatmapChart.DayLabel labels={model.daysShort} />
            <EChartsHeatmapChart.Tooltip />
          </EChartsHeatmapChart>
    )
    case 'monday-start': return (
    <EChartsHeatmapChart animation={!still}
          className="ba-live" range={model.interval} cellSize={21}
          data={data}
          config={chartConfig}
          weekStart="monday"
        >
          <EChartsHeatmapChart.Cell dataKey="contributions" />
          <EChartsHeatmapChart.MonthLabel labels={en?undefined:["Sty","Lut","Mar","Kwi","Maj","Cze","Lip","Sie","Wrz","Paź","Lis","Gru"]} />
          <EChartsHeatmapChart.DayLabel labels={model.daysShort}  />
          <EChartsHeatmapChart.Tooltip valueFormatter={v=>model.total(v)}  />
          <EChartsHeatmapChart.Legend lessLabel={en?"Low":"Mało"} moreLabel={en?"High":"Dużo"} />
        </EChartsHeatmapChart>
    )
    case 'rounded-cells': return (
    <EChartsHeatmapChart animation={!still}
          className="ba-live" range={model.interval} cellSize={21}
          data={data}
          config={chartConfig}
        >
          <EChartsHeatmapChart.Cell dataKey="contributions" radius={6} gap={5} />
          <EChartsHeatmapChart.MonthLabel labels={en?undefined:["Sty","Lut","Mar","Kwi","Maj","Cze","Lip","Sie","Wrz","Paź","Lis","Gru"]} />
          <EChartsHeatmapChart.DayLabel labels={model.daysShort} />
          <EChartsHeatmapChart.Tooltip valueFormatter={v=>model.total(v)}  />
          <EChartsHeatmapChart.Legend lessLabel={en?"Low":"Mało"} moreLabel={en?"High":"Dużo"} />
        </EChartsHeatmapChart>
    )
    case 'svg-renderer': return (
    <EChartsHeatmapChart animation={!still}
          className="ba-live" range={model.interval} cellSize={21}
          data={data}
          config={chartConfig}
          renderer="svg"
        >
          <EChartsHeatmapChart.Cell dataKey="contributions" />
          <EChartsHeatmapChart.MonthLabel labels={en?undefined:["Sty","Lut","Mar","Kwi","Maj","Cze","Lip","Sie","Wrz","Paź","Lis","Gru"]} />
          <EChartsHeatmapChart.DayLabel labels={model.daysShort} />
          <EChartsHeatmapChart.Tooltip />
          <EChartsHeatmapChart.Legend lessLabel={en?"Low":"Mało"} moreLabel={en?"High":"Dużo"} />
        </EChartsHeatmapChart>
    )
    case 'thresholds': return (
    <EChartsHeatmapChart animation={!still}
          className="ba-live" range={model.interval} cellSize={21}
          data={data}
          config={chartConfig}
          thresholds={model.tiers}
        >
          <EChartsHeatmapChart.Cell dataKey="contributions" />
          <EChartsHeatmapChart.MonthLabel labels={en?undefined:["Sty","Lut","Mar","Kwi","Maj","Cze","Lip","Sie","Wrz","Paź","Lis","Gru"]} />
          <EChartsHeatmapChart.DayLabel labels={model.daysShort} />
          <EChartsHeatmapChart.Tooltip />
          <EChartsHeatmapChart.Legend lessLabel={en?"Low":"Mało"} moreLabel={en?"High":"Dużo"}  />
        </EChartsHeatmapChart>
    )
    case 'year-range': return (
    <EChartsHeatmapChart animation={!still}
          className="ba-live" range={model.interval} cellSize={21}
          data={data}
          config={chartConfig}
          scale="linear"
        >
          <EChartsHeatmapChart.Cell dataKey="contributions" />
          <EChartsHeatmapChart.MonthLabel labels={en?undefined:["Sty","Lut","Mar","Kwi","Maj","Cze","Lip","Sie","Wrz","Paź","Lis","Gru"]} />
          <EChartsHeatmapChart.DayLabel labels={model.daysShort} />
          <EChartsHeatmapChart.Tooltip />
          <EChartsHeatmapChart.Legend lessLabel={en?"Low":"Mało"} moreLabel={en?"High":"Dużo"} align="left" />
        </EChartsHeatmapChart>
    )
    case 'loading-state': return (
    <EChartsHeatmapChart animation={!still}
          className="ba-live" range={model.interval} cellSize={21}
          data={[]}
          config={chartConfig}
          isLoading
        >
          <EChartsHeatmapChart.Cell dataKey="contributions" />
          <EChartsHeatmapChart.MonthLabel labels={en?undefined:["Sty","Lut","Mar","Kwi","Maj","Cze","Lip","Sie","Wrz","Paź","Lis","Gru"]} />
          <EChartsHeatmapChart.DayLabel labels={model.daysShort} />
          <EChartsHeatmapChart.Tooltip />
          <EChartsHeatmapChart.Legend lessLabel={en?"Low":"Mało"} moreLabel={en?"High":"Dużo"} />
        </EChartsHeatmapChart>
    )
    default:return null
  }
}
