/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EvilRadialChart } from "@/components/bai-day/vendor/radial"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.sectors
  const chartConfig=config
  switch(entry.key){
    case 'base': return (
    <EvilRadialChart
          className="ba-live"
          data={data}
          nameKey="browser"
          config={chartConfig}
          variant="full"
        >
          <EvilRadialChart.Legend isClickable />
          <EvilRadialChart.Tooltip />
          <EvilRadialChart.RadialBar dataKey="visitors" isClickable />
        </EvilRadialChart>
    )
    case 'gradient-colors': return (
    <EvilRadialChart className="ba-live" data={data} nameKey="browser" config={chartConfig}>
          <EvilRadialChart.Legend />
          <EvilRadialChart.Tooltip />
          <EvilRadialChart.RadialBar dataKey="visitors" />
        </EvilRadialChart>
    )
    case 'semi-variant': return (
    <EvilRadialChart
          className="ba-live"
          data={data}
          nameKey="browser"
          config={chartConfig}
          variant="semi"
        >
          <EvilRadialChart.Legend />
          <EvilRadialChart.Tooltip />
          <EvilRadialChart.RadialBar dataKey="visitors" />
        </EvilRadialChart>
    )
    case 'loading-state': return (
    <EvilRadialChart
          className="ba-live"
          data={data}
          nameKey="browser"
          config={chartConfig}
          isLoading
        >
          <EvilRadialChart.Legend />
          <EvilRadialChart.Tooltip />
          <EvilRadialChart.RadialBar dataKey="visitors" />
        </EvilRadialChart>
    )
    default:return null
  }
}
