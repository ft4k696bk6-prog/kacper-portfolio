/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EvilAreaChart } from "@/components/bai-day/vendor/area"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.line
  const chartConfig={desktop:config.desktop, mobile:config.mobile}
  switch(entry.key){
    case 'base': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
          xDataKey="month"
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.Brush formatLabel={(value) => String(value).substring(0, 3)} />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EvilAreaChart.Dot variant="border" />
            <EvilAreaChart.ActiveDot variant="colored-border" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EvilAreaChart.Dot variant="border" />
            <EvilAreaChart.ActiveDot variant="colored-border" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'animated-dashed-stroke': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.YAxis dataKey="desktop" />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area
            dataKey="desktop"
            variant="gradient"
            strokeVariant="animated-dashed"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area
            dataKey="mobile"
            variant="gradient"
            strokeVariant="animated-dashed"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'brush': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          curveType="monotone"
          xDataKey="date"
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="date" tickFormatter={(value) => value.split(" ")[1]} />
          <EvilAreaChart.Brush
            height={56}
            formatLabel={(value) => String(value)}
          />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area dataKey="desktop" variant="gradient" isClickable />
          <EvilAreaChart.Area dataKey="mobile" variant="gradient" isClickable />
        </EvilAreaChart>
    )
    case 'bump-curve-type': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
          curveType="bump"
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.YAxis dataKey="desktop" />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EvilAreaChart.Dot variant="default" />
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EvilAreaChart.Dot variant="default" />
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'dashed-stroke': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.YAxis dataKey="desktop" />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area
            dataKey="desktop"
            variant="gradient"
            strokeVariant="dashed"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area
            dataKey="mobile"
            variant="gradient"
            strokeVariant="dashed"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'default-type': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType="default"
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.YAxis dataKey="desktop" />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'dotted-area-variant': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.YAxis dataKey="desktop" />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area
            dataKey="desktop"
            variant="dotted"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area
            dataKey="mobile"
            variant="dotted"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'expanded-type': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("expanded")}
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.YAxis dataKey="desktop" />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'gradient-area-variant': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.YAxis dataKey="desktop" />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area
            dataKey="desktop"
            variant="gradient"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area
            dataKey="mobile"
            variant="gradient"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'gradient-colors': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EvilAreaChart.Dot variant="colored-border" />
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EvilAreaChart.Dot variant="colored-border" />
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'gradient-colors-bump': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
          curveType="bump"
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EvilAreaChart.Dot variant="colored-border" />
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EvilAreaChart.Dot variant="colored-border" />
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'gradient-reverse-area-variant': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.YAxis dataKey="desktop" />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area
            dataKey="desktop"
            variant="gradient-reverse"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area
            dataKey="mobile"
            variant="gradient-reverse"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'hatched-area-variant': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.YAxis dataKey="desktop" />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area
            dataKey="desktop"
            variant="hatched"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area
            dataKey="mobile"
            variant="hatched"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'lines-area-variant': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.YAxis dataKey="desktop" />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area
            dataKey="desktop"
            variant="lines"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area
            dataKey="mobile"
            variant="lines"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'monotoney-curve-type': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
          curveType="monotoneY"
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.YAxis dataKey="desktop" />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EvilAreaChart.Dot variant="default" />
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EvilAreaChart.Dot variant="default" />
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'solid-area-variant': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.YAxis dataKey="desktop" />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area
            dataKey="desktop"
            variant="solid"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area
            dataKey="mobile"
            variant="solid"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'solid-stroke': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.YAxis dataKey="desktop" />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area
            dataKey="desktop"
            variant="gradient"
            strokeVariant="solid"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area
            dataKey="mobile"
            variant="gradient"
            strokeVariant="solid"
            isClickable
          >
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'stacked-type': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.YAxis dataKey="desktop" />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'step-curve-type': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
          curveType="step"
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.YAxis dataKey="desktop" />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EvilAreaChart.Dot variant="default" />
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EvilAreaChart.Dot variant="default" />
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    case 'loading-state': return (
    <EvilAreaChart animationType={still?"none":undefined}
          data={[]} // if isLoading is true, pass empty array → i.e isLoading ? [] : data
          config={chartConfig}
          className="ba-live"
          isLoading
          stackType={model.stackMode("stacked")}
          curveType="bump"
        >
          <EvilAreaChart.Grid />
          <EvilAreaChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilAreaChart.YAxis dataKey="desktop" />
          <EvilAreaChart.Legend isClickable />
          <EvilAreaChart.Tooltip />
          <EvilAreaChart.Area dataKey="desktop" variant="gradient" isClickable>
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
          <EvilAreaChart.Area dataKey="mobile" variant="gradient" isClickable>
            <EvilAreaChart.ActiveDot variant="default" />
          </EvilAreaChart.Area>
        </EvilAreaChart>
    )
    default:return null
  }
}
