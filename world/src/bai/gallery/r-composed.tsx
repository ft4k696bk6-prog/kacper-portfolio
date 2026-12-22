/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EvilComposedChart } from "@/components/bai-day/vendor/composed"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.line
  const chartConfig={revenue:config.revenue, profit:config.profit}
  switch(entry.key){
    case 'base': return (
    <EvilComposedChart animationType={still?"none":undefined}
          className="ba-live"
          xDataKey="month"
          data={data}
          config={chartConfig}
        >
          <EvilComposedChart.Grid />
          <EvilComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilComposedChart.Brush formatLabel={(value) => String(value).substring(0, 3)} />
          <EvilComposedChart.Legend isClickable />
          <EvilComposedChart.Tooltip />
          <EvilComposedChart.Bar dataKey="revenue" isClickable />
          <EvilComposedChart.Line dataKey="profit" isClickable>
            <EvilComposedChart.ActiveDot variant="colored-border" />
            <EvilComposedChart.Dot variant="default" />
          </EvilComposedChart.Line>
        </EvilComposedChart>
    )
    case 'animated-dashed-stroke': return (
    <EvilComposedChart animationType={still?"none":undefined} className="ba-live" xDataKey="month" data={data} config={chartConfig}>
          <EvilComposedChart.Grid />
          <EvilComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilComposedChart.Legend isClickable />
          <EvilComposedChart.Tooltip />
          <EvilComposedChart.Bar dataKey="revenue" isClickable />
          <EvilComposedChart.Line
            dataKey="profit"
            strokeVariant="animated-dashed"
            isClickable
          />
        </EvilComposedChart>
    )
    case 'bump-curve': return (
    <EvilComposedChart animationType={still?"none":undefined} className="ba-live" xDataKey="month" data={data} config={chartConfig}>
          <EvilComposedChart.Grid />
          <EvilComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilComposedChart.Legend isClickable />
          <EvilComposedChart.Tooltip />
          <EvilComposedChart.Bar dataKey="revenue" isClickable />
          <EvilComposedChart.Line
            dataKey="profit"
            curveType="bump"
            isClickable
          />
        </EvilComposedChart>
    )
    case 'dashed-stroke': return (
    <EvilComposedChart animationType={still?"none":undefined} className="ba-live" xDataKey="month" data={data} config={chartConfig}>
          <EvilComposedChart.Grid />
          <EvilComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilComposedChart.Legend isClickable />
          <EvilComposedChart.Tooltip />
          <EvilComposedChart.Bar dataKey="revenue" isClickable />
          <EvilComposedChart.Line
            dataKey="profit"
            strokeVariant="dashed"
            isClickable
          />
        </EvilComposedChart>
    )
    case 'dots': return (
    <EvilComposedChart animationType={still?"none":undefined} className="ba-live" xDataKey="month" data={data} config={chartConfig}>
          <EvilComposedChart.Grid />
          <EvilComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilComposedChart.Legend isClickable />
          <EvilComposedChart.Tooltip />
          <EvilComposedChart.Bar dataKey="revenue" isClickable />
          <EvilComposedChart.Line dataKey="profit" isClickable>
            <EvilComposedChart.Dot variant="default" />
            <EvilComposedChart.ActiveDot variant="border" />
          </EvilComposedChart.Line>
        </EvilComposedChart>
    )
    case 'duotone-variant': return (
    <EvilComposedChart animationType={still?"none":undefined} className="ba-live" xDataKey="month" data={data} config={chartConfig}>
          <EvilComposedChart.Grid />
          <EvilComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilComposedChart.Legend isClickable />
          <EvilComposedChart.Tooltip />
          <EvilComposedChart.Bar
            dataKey="revenue"
            variant="duotone"
            isClickable
          />
          <EvilComposedChart.Line dataKey="profit" isClickable />
        </EvilComposedChart>
    )
    case 'glowing': return (
    <EvilComposedChart animationType={still?"none":undefined} className="ba-live" xDataKey="month" data={data} config={chartConfig}>
          <EvilComposedChart.Grid />
          <EvilComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilComposedChart.Legend isClickable />
          <EvilComposedChart.Tooltip />
          <EvilComposedChart.Bar
            dataKey="revenue"
            glow
            isClickable
          />
          <EvilComposedChart.Line
            dataKey="profit"
            glow
            isClickable
          />
        </EvilComposedChart>
    )
    case 'gradient-colors': return (
    <EvilComposedChart animationType={still?"none":undefined} className="ba-live" xDataKey="month" data={data} config={chartConfig}>
          <EvilComposedChart.Grid />
          <EvilComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilComposedChart.Legend isClickable />
          <EvilComposedChart.Tooltip />
          <EvilComposedChart.Bar dataKey="revenue" isClickable />
          <EvilComposedChart.Line dataKey="profit" isClickable />
        </EvilComposedChart>
    )
    case 'gradient-variant': return (
    <EvilComposedChart animationType={still?"none":undefined} className="ba-live" xDataKey="month" data={data} config={chartConfig}>
          <EvilComposedChart.Grid />
          <EvilComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilComposedChart.Legend isClickable />
          <EvilComposedChart.Tooltip />
          <EvilComposedChart.Bar
            dataKey="revenue"
            variant="gradient"
            isClickable
          />
          <EvilComposedChart.Line dataKey="profit" isClickable />
        </EvilComposedChart>
    )
    case 'hatched-variant': return (
    <EvilComposedChart animationType={still?"none":undefined} className="ba-live" xDataKey="month" data={data} config={chartConfig}>
          <EvilComposedChart.Grid />
          <EvilComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilComposedChart.Legend isClickable />
          <EvilComposedChart.Tooltip />
          <EvilComposedChart.Bar
            dataKey="revenue"
            variant="hatched"
            isClickable
          />
          <EvilComposedChart.Line dataKey="profit" isClickable />
        </EvilComposedChart>
    )
    case 'hover-highlight': return (
    <EvilComposedChart animationType={still?"none":undefined} className="ba-live" xDataKey="month" data={data} config={chartConfig}>
          <EvilComposedChart.Grid />
          <EvilComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilComposedChart.Legend isClickable />
          <EvilComposedChart.Tooltip />
          <EvilComposedChart.Bar
            dataKey="revenue"
            enableHoverHighlight
            isClickable
          />
          <EvilComposedChart.Line dataKey="profit" isClickable />
        </EvilComposedChart>
    )
    case 'stripped-variant': return (
    <EvilComposedChart animationType={still?"none":undefined} className="ba-live" xDataKey="month" data={data} config={chartConfig}>
          <EvilComposedChart.Grid />
          <EvilComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilComposedChart.Legend isClickable />
          <EvilComposedChart.Tooltip />
          <EvilComposedChart.Bar
            dataKey="revenue"
            variant="stripped"
            isClickable
          />
          <EvilComposedChart.Line dataKey="profit" isClickable />
        </EvilComposedChart>
    )
    case 'loading-state': return (
    <EvilComposedChart animationType={still?"none":undefined}
          isLoading
          className="ba-live"
          xDataKey="month"
          data={data}
          config={chartConfig}
        >
          <EvilComposedChart.Grid />
          <EvilComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilComposedChart.Legend />
          <EvilComposedChart.Tooltip />
          <EvilComposedChart.Bar dataKey="revenue" />
          <EvilComposedChart.Line dataKey="profit" />
        </EvilComposedChart>
    )
    default:return null
  }
}
