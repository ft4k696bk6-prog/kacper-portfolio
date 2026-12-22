/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EChartsLineChart } from "@/components/bai-day/vendor/echarts-line"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.line
  const chartConfig=config
  switch(entry.key){
    case 'base': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Brush formatLabel={(value) => String(value).substring(0, 3)} />
          <EChartsLineChart.Legend isClickable />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EChartsLineChart.Dot variant="border" />
            <EChartsLineChart.ActiveDot variant="colored-border" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EChartsLineChart.Dot variant="border" />
            <EChartsLineChart.ActiveDot variant="colored-border" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'animated-dashed-stroke': return (
    <EChartsLineChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.YAxis dataKey="desktop" />
          <EChartsLineChart.Legend isClickable />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line
            dataKey="desktop"
            strokeVariant="animated-dashed"
            isClickable
          >
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line
            dataKey="mobile"
            strokeVariant="animated-dashed"
            isClickable
          >
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'buffer': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Brush />
          <EChartsLineChart.Legend isClickable />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line
            dataKey="desktop"
            strokeVariant="solid"
            enableBufferLine
            isClickable
          >
            <EChartsLineChart.Dot variant="border" />
            <EChartsLineChart.ActiveDot variant="colored-border" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line
            dataKey="mobile"
            strokeVariant="solid"
            enableBufferLine
            isClickable
          >
            <EChartsLineChart.Dot variant="border" />
            <EChartsLineChart.ActiveDot variant="colored-border" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'bump-curve-type': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          curveType="bump"
        >
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.YAxis dataKey="desktop" />
          <EChartsLineChart.Legend isClickable />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EChartsLineChart.Dot variant="default" />
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EChartsLineChart.Dot variant="default" />
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'dashed-stroke': return (
    <EChartsLineChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.YAxis dataKey="desktop" />
          <EChartsLineChart.Legend isClickable />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line
            dataKey="desktop"
            strokeVariant="dashed"
            isClickable
          >
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line
            dataKey="mobile"
            strokeVariant="dashed"
            isClickable
          >
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'dot-border': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsLineChart.Grid />
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop">
            <EChartsLineChart.Dot variant="border" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line dataKey="mobile">
            <EChartsLineChart.Dot variant="border" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'dot-colored-border': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsLineChart.Grid />
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop">
            <EChartsLineChart.Dot variant="colored-border" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line dataKey="mobile">
            <EChartsLineChart.Dot variant="colored-border" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'dot-default': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsLineChart.Grid />
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop">
            <EChartsLineChart.Dot variant="default" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line dataKey="mobile">
            <EChartsLineChart.Dot variant="default" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'dot-ping': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsLineChart.Grid />
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop">
            <EChartsLineChart.Dot variant="ping" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line dataKey="mobile">
            <EChartsLineChart.Dot variant="ping" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'glowing-desktop': return (
    <EChartsLineChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Legend isClickable />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line
            dataKey="desktop"
            strokeVariant="solid"
            glowing
            isClickable
          >
            <EChartsLineChart.Dot variant="colored-border" />
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EChartsLineChart.Dot variant="colored-border" />
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'glowing-mobile': return (
    <EChartsLineChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Legend isClickable />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EChartsLineChart.Dot variant="border" />
            <EChartsLineChart.ActiveDot variant="colored-border" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line
            dataKey="mobile"
            strokeVariant="solid"
            glowing
            isClickable
          >
            <EChartsLineChart.Dot variant="border" />
            <EChartsLineChart.ActiveDot variant="colored-border" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'gradient-colors': return (
    <EChartsLineChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Legend isClickable />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EChartsLineChart.Dot variant="colored-border" />
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EChartsLineChart.Dot variant="colored-border" />
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'gradient-colors-bump': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          curveType="bump"
        >
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Legend isClickable />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EChartsLineChart.Dot variant="colored-border" />
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EChartsLineChart.Dot variant="colored-border" />
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'hover-reveal': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          enableHoverReveal
        >
          <EChartsLineChart.Grid />
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Legend />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" strokeVariant="solid">
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line dataKey="mobile" strokeVariant="solid">
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'legend-circle': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsLineChart.Grid />
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Legend variant="circle" />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" />
          <EChartsLineChart.Line dataKey="mobile" />
        </EChartsLineChart>
    )
    case 'legend-circle-outline': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsLineChart.Grid />
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Legend variant="circle-outline" />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" />
          <EChartsLineChart.Line dataKey="mobile" />
        </EChartsLineChart>
    )
    case 'legend-horizontal-bar': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsLineChart.Grid />
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Legend variant="horizontal-bar" />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" />
          <EChartsLineChart.Line dataKey="mobile" />
        </EChartsLineChart>
    )
    case 'legend-rounded-square': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsLineChart.Grid />
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Legend variant="rounded-square" />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" />
          <EChartsLineChart.Line dataKey="mobile" />
        </EChartsLineChart>
    )
    case 'legend-rounded-square-outline': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsLineChart.Grid />
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Legend variant="rounded-square-outline" />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" />
          <EChartsLineChart.Line dataKey="mobile" />
        </EChartsLineChart>
    )
    case 'legend-square': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsLineChart.Grid />
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Legend variant="square" />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" />
          <EChartsLineChart.Line dataKey="mobile" />
        </EChartsLineChart>
    )
    case 'legend-vertical-bar': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsLineChart.Grid />
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Legend variant="vertical-bar" />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" />
          <EChartsLineChart.Line dataKey="mobile" />
        </EChartsLineChart>
    )
    case 'monotoney-curve-type': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          curveType="monotoneY"
        >
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.YAxis dataKey="desktop" />
          <EChartsLineChart.Legend isClickable />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EChartsLineChart.Dot variant="default" />
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EChartsLineChart.Dot variant="default" />
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'solid-stroke': return (
    <EChartsLineChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.YAxis dataKey="desktop" />
          <EChartsLineChart.Legend isClickable />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line
            dataKey="desktop"
            strokeVariant="solid"
            isClickable
          >
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line
            dataKey="mobile"
            strokeVariant="solid"
            isClickable
          >
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'step-curve-type': return (
    <EChartsLineChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          curveType="step"
        >
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.YAxis dataKey="desktop" />
          <EChartsLineChart.Legend isClickable />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EChartsLineChart.Dot variant="default" />
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EChartsLineChart.Dot variant="default" />
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'svg-renderer': return (
    <EChartsLineChart animation={!still}
          renderer="svg"
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.Brush formatLabel={(value) => String(value).substring(0, 3)} />
          <EChartsLineChart.Legend isClickable />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EChartsLineChart.Dot variant="border" />
            <EChartsLineChart.ActiveDot variant="colored-border" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EChartsLineChart.Dot variant="border" />
            <EChartsLineChart.ActiveDot variant="colored-border" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    case 'loading-state': return (
    <EChartsLineChart animation={!still}
          data={data} // if isLoading is true, pass empty array → i.e isLoading ? [] : data
          config={chartConfig}
          className="ba-live"
          isLoading
          curveType="bump"
        >
          <EChartsLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsLineChart.YAxis dataKey="desktop" />
          <EChartsLineChart.Legend isClickable />
          <EChartsLineChart.Tooltip />
          <EChartsLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
          <EChartsLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EChartsLineChart.ActiveDot variant="default" />
          </EChartsLineChart.Line>
        </EChartsLineChart>
    )
    default:return null
  }
}
