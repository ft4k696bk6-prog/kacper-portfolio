/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EChartsRadialChart } from "@/components/bai-day/vendor/echarts-radial"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.sectors
  const chartConfig=config
  switch(entry.key){
    case 'base': return (
    <EChartsRadialChart
          className="ba-live"
          data={data}
          nameKey="browser"
          config={chartConfig}
          variant="full"
        >
          <EChartsRadialChart.Legend isClickable />
          <EChartsRadialChart.Tooltip />
          <EChartsRadialChart.RadialBar dataKey="visitors" isClickable />
        </EChartsRadialChart>
    )
    case 'gradient-colors': return (
    <EChartsRadialChart
          className="ba-live"
          data={data}
          nameKey="browser"
          config={chartConfig}
        >
          <EChartsRadialChart.Legend />
          <EChartsRadialChart.Tooltip />
          <EChartsRadialChart.RadialBar dataKey="visitors" />
        </EChartsRadialChart>
    )
    case 'semi-variant': return (
    <EChartsRadialChart
          className="ba-live"
          data={data}
          nameKey="browser"
          config={chartConfig}
          variant="semi"
        >
          <EChartsRadialChart.Legend />
          <EChartsRadialChart.Tooltip />
          <EChartsRadialChart.RadialBar dataKey="visitors" />
        </EChartsRadialChart>
    )
    case 'svg-renderer': return (
    <EChartsRadialChart
          renderer="svg"
          className="ba-live"
          data={data}
          nameKey="browser"
          config={chartConfig}
          variant="full"
        >
          <EChartsRadialChart.Legend isClickable />
          <EChartsRadialChart.Tooltip />
          <EChartsRadialChart.RadialBar dataKey="visitors" isClickable />
        </EChartsRadialChart>
    )
    case 'loading-state': return (
    <EChartsRadialChart
          className="ba-live"
          data={data}
          nameKey="browser"
          config={chartConfig}
          isLoading
        >
          <EChartsRadialChart.Legend />
          <EChartsRadialChart.Tooltip />
          <EChartsRadialChart.RadialBar dataKey="visitors" />
        </EChartsRadialChart>
    )
    default:return null
  }
}
