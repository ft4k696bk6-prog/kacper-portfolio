/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EvilLineChart } from "@/components/bai-day/vendor/line"
import { ChartBackground } from "@/components/bai-day/vendor/background"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.line
  const chartConfig={desktop:config.desktop, mobile:config.mobile}
  switch(entry.key){
    case 'base': return (
    <EvilLineChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Brush formatLabel={(value) => String(value).substring(0, 3)} />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'animated-dashed-stroke': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.YAxis dataKey="desktop" />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line
            dataKey="desktop"
            strokeVariant="animated-dashed"
            isClickable
          >
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
          <EvilLineChart.Line
            dataKey="mobile"
            strokeVariant="animated-dashed"
            isClickable
          >
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'bg-4-pointed-star': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <ChartBackground
            variant="4-pointed-star"
          />
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'bg-bubbles': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <ChartBackground
            variant="bubbles"
          />
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'bg-cross-hatch': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <ChartBackground
            variant="cross-hatch"
          />
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'bg-diagonal-lines': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <ChartBackground
            variant="diagonal-lines"
          />
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'bg-dots': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <ChartBackground
            variant="dots"
          />
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'bg-falling-triangles': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <ChartBackground
            variant="falling-triangles"
          />
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'bg-grid': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <ChartBackground
            variant="grid"
          />
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'bg-overlapping-circles': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <ChartBackground
            variant="overlapping-circles"
          />
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'bg-plus': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <ChartBackground
            variant="plus"
          />
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'bg-tiny-checkers': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <ChartBackground
            variant="tiny-checkers"
          />
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'bg-wiggle-lines': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <ChartBackground
            variant="wiggle-lines"
          />
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'buffer': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live" xDataKey="month">
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Brush />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line
            dataKey="desktop"
            strokeVariant="solid"
            enableBufferLine
            isClickable
          >
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
          <EvilLineChart.Line
            dataKey="mobile"
            strokeVariant="solid"
            enableBufferLine
            isClickable
          >
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'bump-curve-type': return (
    <EvilLineChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          curveType="bump"
        >
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.YAxis dataKey="desktop" />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="default" />
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="default" />
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'dashed-stroke': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.YAxis dataKey="desktop" />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line
            dataKey="desktop"
            strokeVariant="dashed"
            isClickable
          >
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
          <EvilLineChart.Line
            dataKey="mobile"
            strokeVariant="dashed"
            isClickable
          >
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'dot-border': return (
    <EvilLineChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EvilLineChart.Grid />
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop">
            <EvilLineChart.Dot variant="border" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile">
            <EvilLineChart.Dot variant="border" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'dot-colored-border': return (
    <EvilLineChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EvilLineChart.Grid />
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop">
            <EvilLineChart.Dot variant="colored-border" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile">
            <EvilLineChart.Dot variant="colored-border" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'dot-default': return (
    <EvilLineChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EvilLineChart.Grid />
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop">
            <EvilLineChart.Dot variant="default" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile">
            <EvilLineChart.Dot variant="default" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'glowing-desktop': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line
            dataKey="desktop"
            strokeVariant="solid"
            glowing
            isClickable
          >
            <EvilLineChart.Dot variant="colored-border" />
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="colored-border" />
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'glowing-mobile': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
          <EvilLineChart.Line
            dataKey="mobile"
            strokeVariant="solid"
            glowing
            isClickable
          >
            <EvilLineChart.Dot variant="border" />
            <EvilLineChart.ActiveDot variant="colored-border" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'gradient-colors': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="colored-border" />
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="colored-border" />
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'gradient-colors-bump': return (
    <EvilLineChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          curveType="bump"
        >
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="colored-border" />
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="colored-border" />
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'legend-circle': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend
            variant="circle"
          />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" />
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" />
        </EvilLineChart>
    )
    case 'legend-circle-outline': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend
            variant="circle-outline"
          />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" />
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" />
        </EvilLineChart>
    )
    case 'legend-horizontal-bar': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend
            variant="horizontal-bar"
          />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" />
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" />
        </EvilLineChart>
    )
    case 'legend-rounded-square': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend
            variant="rounded-square"
          />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" />
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" />
        </EvilLineChart>
    )
    case 'legend-rounded-square-outline': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend
            variant="rounded-square-outline"
          />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" />
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" />
        </EvilLineChart>
    )
    case 'legend-square': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend
            variant="square"
          />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" />
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" />
        </EvilLineChart>
    )
    case 'legend-vertical-bar': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.Legend
            variant="vertical-bar"
          />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" />
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" />
        </EvilLineChart>
    )
    case 'monotoney-curve-type': return (
    <EvilLineChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          curveType="monotoneY"
        >
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.YAxis dataKey="desktop" />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="default" />
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="default" />
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'solid-stroke': return (
    <EvilLineChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.YAxis dataKey="desktop" />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line
            dataKey="desktop"
            strokeVariant="solid"
            isClickable
          >
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
          <EvilLineChart.Line
            dataKey="mobile"
            strokeVariant="solid"
            isClickable
          >
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'step-curve-type': return (
    <EvilLineChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          curveType="step"
        >
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.YAxis dataKey="desktop" />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="default" />
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.Dot variant="default" />
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    case 'loading-state': return (
    <EvilLineChart animationType={still?"none":undefined}
          data={[]} // if isLoading is true, pass empty array → i.e isLoading ? [] : data
          config={chartConfig}
          className="ba-live"
          isLoading
          curveType="bump"
        >
          <EvilLineChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilLineChart.YAxis dataKey="desktop" />
          <EvilLineChart.Legend isClickable />
          <EvilLineChart.Tooltip />
          <EvilLineChart.Line dataKey="desktop" strokeVariant="solid" isClickable>
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
          <EvilLineChart.Line dataKey="mobile" strokeVariant="solid" isClickable>
            <EvilLineChart.ActiveDot variant="default" />
          </EvilLineChart.Line>
        </EvilLineChart>
    )
    default:return null
  }
}
