/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EChartsAreaChart } from "@/components/bai-day/vendor/echarts-area"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.line
  const chartConfig=config
  switch(entry.key){
    case 'base': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
          xDataKey="month"
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.Brush formatLabel={(value) => String(value).substring(0, 3)} />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EChartsAreaChart.Dot variant="border" />
            <EChartsAreaChart.ActiveDot variant="colored-border" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EChartsAreaChart.Dot variant="border" />
            <EChartsAreaChart.ActiveDot variant="colored-border" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'animated-dashed-stroke': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area
            dataKey="desktop"
            variant="gradient"
            strokeVariant="animated-dashed"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area
            dataKey="mobile"
            variant="gradient"
            strokeVariant="animated-dashed"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'brush': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          curveType="monotone"
          xDataKey="date"
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="date" tickFormatter={(value) => value.split(" ")[1]} />
          <EChartsAreaChart.Brush
            height={56}
            formatLabel={(value) => String(value)}
          />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area dataKey="desktop" variant="gradient" isClickable />
          <EChartsAreaChart.Area dataKey="mobile" variant="gradient" isClickable />
        </EChartsAreaChart>
    )
    case 'buffer': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
          stackType={model.stackMode("stacked")}
        >
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.Brush />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area
            dataKey="desktop"
            variant="gradient"
            strokeVariant="solid"
            enableBufferLine
            isClickable
          >
            <EChartsAreaChart.Dot variant="border" />
            <EChartsAreaChart.ActiveDot variant="colored-border" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area
            dataKey="mobile"
            variant="gradient"
            strokeVariant="solid"
            enableBufferLine
            isClickable
          >
            <EChartsAreaChart.Dot variant="border" />
            <EChartsAreaChart.ActiveDot variant="colored-border" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'bump-curve-type': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
          curveType="bump"
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EChartsAreaChart.Dot variant="default" />
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EChartsAreaChart.Dot variant="default" />
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'dashed-stroke': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area
            dataKey="desktop"
            variant="gradient"
            strokeVariant="dashed"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area
            dataKey="mobile"
            variant="gradient"
            strokeVariant="dashed"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'default-type': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType="default"
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'dotted-area-variant': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area
            dataKey="desktop"
            variant="dotted"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area
            dataKey="mobile"
            variant="dotted"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'expanded-type': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("expanded")}
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'gradient-area-variant': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area
            dataKey="desktop"
            variant="gradient"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area
            dataKey="mobile"
            variant="gradient"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'gradient-colors': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EChartsAreaChart.Dot variant="colored-border" />
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EChartsAreaChart.Dot variant="colored-border" />
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'gradient-colors-bump': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
          curveType="bump"
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EChartsAreaChart.Dot variant="colored-border" />
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EChartsAreaChart.Dot variant="colored-border" />
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'gradient-reverse-area-variant': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area
            dataKey="desktop"
            variant="gradient-reverse"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area
            dataKey="mobile"
            variant="gradient-reverse"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'hatched-area-variant': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area
            dataKey="desktop"
            variant="hatched"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area
            dataKey="mobile"
            variant="hatched"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'hover-highlight': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
          enableHoverHighlight
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'hover-reveal': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          enableHoverReveal
          stackType={model.stackMode("stacked")}
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.Legend />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area dataKey="desktop" variant="gradient">
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area dataKey="mobile" variant="gradient">
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'lines-area-variant': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area
            dataKey="desktop"
            variant="lines"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area
            dataKey="mobile"
            variant="lines"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'monotoney-curve-type': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
          curveType="monotoneY"
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EChartsAreaChart.Dot variant="default" />
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EChartsAreaChart.Dot variant="default" />
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'solid-area-variant': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area
            dataKey="desktop"
            variant="solid"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area
            dataKey="mobile"
            variant="solid"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'solid-stroke': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area
            dataKey="desktop"
            variant="gradient"
            strokeVariant="solid"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area
            dataKey="mobile"
            variant="gradient"
            strokeVariant="solid"
            isClickable
          >
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'stacked-type': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'step-curve-type': return (
    <EChartsAreaChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
          curveType="step"
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EChartsAreaChart.Dot variant="default" />
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EChartsAreaChart.Dot variant="default" />
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    case 'svg-renderer': return (
    <EChartsAreaChart animation={!still}
          renderer="svg"
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area dataKey="visitors" variant="gradient">
            <EChartsAreaChart.ActiveDot variant="colored-border" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Brush />
        </EChartsAreaChart>
    )
    case 'loading-state': return (
    <EChartsAreaChart animation={!still}
          data={data} // if isLoading is true, pass empty array → i.e isLoading ? [] : data
          config={chartConfig}
          className="ba-live"
          isLoading
          stackType={model.stackMode("stacked")}
          curveType="bump"
        >
          <EChartsAreaChart.Grid />
          <EChartsAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsAreaChart.YAxis dataKey="desktop" />
          <EChartsAreaChart.Legend isClickable />
          <EChartsAreaChart.Tooltip />
          <EChartsAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
          <EChartsAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EChartsAreaChart.ActiveDot variant="default" />
          </EChartsAreaChart.Area>
        </EChartsAreaChart>
    )
    default:return null
  }
}
