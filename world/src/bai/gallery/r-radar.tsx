/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EvilRadarChart } from "@/components/bai-day/vendor/radar"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.radar
  const chartConfig={desktop:config.desktop, mobile:config.mobile}
  switch(entry.key){
    case 'base': return (
    <EvilRadarChart data={data} config={chartConfig} className="ba-live">
          <EvilRadarChart.PolarGrid />
          <EvilRadarChart.PolarAngleAxis dataKey="skill" />
          <EvilRadarChart.Legend isClickable />
          <EvilRadarChart.Tooltip />
          <EvilRadarChart.Radar
            dataKey="desktop"
            variant="filled"
            isClickable
          >
            <EvilRadarChart.Dot variant="colored-border" />
            <EvilRadarChart.ActiveDot variant="default" />
          </EvilRadarChart.Radar>
          <EvilRadarChart.Radar dataKey="mobile" variant="filled" isClickable>
            <EvilRadarChart.Dot variant="colored-border" />
            <EvilRadarChart.ActiveDot variant="default" />
          </EvilRadarChart.Radar>
        </EvilRadarChart>
    )
    case 'circle-grid': return (
    <EvilRadarChart data={data} config={chartConfig} className="ba-live">
          <EvilRadarChart.PolarGrid
            gridType="circle"
          />
          <EvilRadarChart.PolarAngleAxis dataKey="skill" />
          <EvilRadarChart.Legend />
          <EvilRadarChart.Tooltip />
          <EvilRadarChart.Radar dataKey="desktop" variant="filled">
            <EvilRadarChart.Dot variant="colored-border" />
            <EvilRadarChart.ActiveDot variant="default" />
          </EvilRadarChart.Radar>
          <EvilRadarChart.Radar dataKey="mobile" variant="filled">
            <EvilRadarChart.Dot variant="colored-border" />
            <EvilRadarChart.ActiveDot variant="default" />
          </EvilRadarChart.Radar>
        </EvilRadarChart>
    )
    case 'glowing': return (
    <EvilRadarChart data={data} config={chartConfig} className="ba-live">
          <EvilRadarChart.PolarGrid />
          <EvilRadarChart.PolarAngleAxis dataKey="skill" />
          <EvilRadarChart.Legend />
          <EvilRadarChart.Tooltip />
          <EvilRadarChart.Radar
            dataKey="desktop"
            variant="filled"
            isGlowing
          >
            <EvilRadarChart.Dot variant="colored-border" />
            <EvilRadarChart.ActiveDot variant="default" />
          </EvilRadarChart.Radar>
          <EvilRadarChart.Radar dataKey="mobile" variant="filled">
            <EvilRadarChart.Dot variant="colored-border" />
            <EvilRadarChart.ActiveDot variant="default" />
          </EvilRadarChart.Radar>
        </EvilRadarChart>
    )
    case 'gradient-colors': return (
    <EvilRadarChart data={data} config={chartConfig} className="ba-live">
          <EvilRadarChart.PolarGrid />
          <EvilRadarChart.PolarAngleAxis dataKey="skill" />
          <EvilRadarChart.Legend />
          <EvilRadarChart.Tooltip />
          <EvilRadarChart.Radar dataKey="desktop" variant="filled">
            <EvilRadarChart.Dot variant="colored-border" />
            <EvilRadarChart.ActiveDot variant="default" />
          </EvilRadarChart.Radar>
          <EvilRadarChart.Radar dataKey="mobile" variant="filled">
            <EvilRadarChart.Dot variant="colored-border" />
            <EvilRadarChart.ActiveDot variant="default" />
          </EvilRadarChart.Radar>
        </EvilRadarChart>
    )
    case 'lines-variant': return (
    <EvilRadarChart data={data} config={chartConfig} className="ba-live">
          <EvilRadarChart.PolarGrid />
          <EvilRadarChart.PolarAngleAxis dataKey="skill" />
          <EvilRadarChart.Legend />
          <EvilRadarChart.Tooltip />
          <EvilRadarChart.Radar
            dataKey="desktop"
            variant="lines"
          >
            <EvilRadarChart.Dot variant="colored-border" />
            <EvilRadarChart.ActiveDot variant="default" />
          </EvilRadarChart.Radar>
          <EvilRadarChart.Radar dataKey="mobile" variant="lines">
            <EvilRadarChart.Dot variant="colored-border" />
            <EvilRadarChart.ActiveDot variant="default" />
          </EvilRadarChart.Radar>
        </EvilRadarChart>
    )
    case 'loading-state': return (
    <EvilRadarChart
          data={[]} // if isLoading is true, pass empty array → i.e isLoading ? [] : data
          config={chartConfig}
          className="ba-live"
          isLoading
        >
          <EvilRadarChart.PolarGrid />
          <EvilRadarChart.PolarAngleAxis dataKey="skill" />
          <EvilRadarChart.Legend />
          <EvilRadarChart.Tooltip />
          <EvilRadarChart.Radar dataKey="desktop" variant="filled" />
          <EvilRadarChart.Radar dataKey="mobile" variant="filled" />
        </EvilRadarChart>
    )
    default:return null
  }
}
