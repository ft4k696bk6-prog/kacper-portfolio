/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EChartsRadarChart } from "@/components/bai-day/vendor/echarts-radar"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.radar
  const chartConfig=config
  switch(entry.key){
    case 'base': return (
    <EChartsRadarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsRadarChart.PolarGrid />
          <EChartsRadarChart.PolarAngleAxis dataKey="skill" />
          <EChartsRadarChart.Legend isClickable />
          <EChartsRadarChart.Tooltip />
          <EChartsRadarChart.Radar
            dataKey="desktop"
            variant="filled"
            isClickable
          >
            <EChartsRadarChart.Dot variant="colored-border" />
            <EChartsRadarChart.ActiveDot variant="default" />
          </EChartsRadarChart.Radar>
          <EChartsRadarChart.Radar dataKey="mobile" variant="filled" isClickable>
            <EChartsRadarChart.Dot variant="colored-border" />
            <EChartsRadarChart.ActiveDot variant="default" />
          </EChartsRadarChart.Radar>
        </EChartsRadarChart>
    )
    case 'circle-grid': return (
    <EChartsRadarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsRadarChart.PolarGrid
            gridType="circle"
          />
          <EChartsRadarChart.PolarAngleAxis dataKey="skill" />
          <EChartsRadarChart.Legend />
          <EChartsRadarChart.Tooltip />
          <EChartsRadarChart.Radar dataKey="desktop" variant="filled">
            <EChartsRadarChart.Dot variant="colored-border" />
            <EChartsRadarChart.ActiveDot variant="default" />
          </EChartsRadarChart.Radar>
          <EChartsRadarChart.Radar dataKey="mobile" variant="filled">
            <EChartsRadarChart.Dot variant="colored-border" />
            <EChartsRadarChart.ActiveDot variant="default" />
          </EChartsRadarChart.Radar>
        </EChartsRadarChart>
    )
    case 'gradient-colors': return (
    <EChartsRadarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsRadarChart.PolarGrid />
          <EChartsRadarChart.PolarAngleAxis dataKey="skill" />
          <EChartsRadarChart.Legend />
          <EChartsRadarChart.Tooltip />
          <EChartsRadarChart.Radar dataKey="desktop" variant="filled">
            <EChartsRadarChart.Dot variant="colored-border" />
            <EChartsRadarChart.ActiveDot variant="default" />
          </EChartsRadarChart.Radar>
          <EChartsRadarChart.Radar dataKey="mobile" variant="filled">
            <EChartsRadarChart.Dot variant="colored-border" />
            <EChartsRadarChart.ActiveDot variant="default" />
          </EChartsRadarChart.Radar>
        </EChartsRadarChart>
    )
    case 'lines-variant': return (
    <EChartsRadarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsRadarChart.PolarGrid />
          <EChartsRadarChart.PolarAngleAxis dataKey="skill" />
          <EChartsRadarChart.Legend />
          <EChartsRadarChart.Tooltip />
          <EChartsRadarChart.Radar
            dataKey="desktop"
            variant="lines"
          >
            <EChartsRadarChart.Dot variant="colored-border" />
            <EChartsRadarChart.ActiveDot variant="default" />
          </EChartsRadarChart.Radar>
          <EChartsRadarChart.Radar dataKey="mobile" variant="lines">
            <EChartsRadarChart.Dot variant="colored-border" />
            <EChartsRadarChart.ActiveDot variant="default" />
          </EChartsRadarChart.Radar>
        </EChartsRadarChart>
    )
    case 'svg-renderer': return (
    <EChartsRadarChart animation={!still}
          renderer="svg"
          data={data}
          config={chartConfig}
          className="ba-live"
        >
          <EChartsRadarChart.PolarGrid />
          <EChartsRadarChart.PolarAngleAxis dataKey="skill" />
          <EChartsRadarChart.Legend isClickable />
          <EChartsRadarChart.Tooltip />
          <EChartsRadarChart.Radar dataKey="desktop" variant="filled" isClickable>
            <EChartsRadarChart.Dot variant="colored-border" />
            <EChartsRadarChart.ActiveDot variant="default" />
          </EChartsRadarChart.Radar>
          <EChartsRadarChart.Radar dataKey="mobile" variant="filled" isClickable>
            <EChartsRadarChart.Dot variant="colored-border" />
            <EChartsRadarChart.ActiveDot variant="default" />
          </EChartsRadarChart.Radar>
        </EChartsRadarChart>
    )
    case 'loading-state': return (
    <EChartsRadarChart animation={!still}
          data={[]} // if isLoading is true, pass empty array → i.e isLoading ? [] : data
          config={chartConfig}
          className="ba-live"
          isLoading
        >
          <EChartsRadarChart.PolarGrid />
          <EChartsRadarChart.PolarAngleAxis dataKey="skill" />
          <EChartsRadarChart.Legend />
          <EChartsRadarChart.Tooltip />
          <EChartsRadarChart.Radar dataKey="desktop" variant="filled" />
          <EChartsRadarChart.Radar dataKey="mobile" variant="filled" />
        </EChartsRadarChart>
    )
    default:return null
  }
}
