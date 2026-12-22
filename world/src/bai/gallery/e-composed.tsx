/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EChartsComposedChart } from "@/components/bai-day/vendor/echarts-composed"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.line
  const chartConfig=config
  switch(entry.key){
    case 'base': return (
    <EChartsComposedChart animation={!still}
          className="ba-live"
          xDataKey="month"
          data={data}
          config={chartConfig}
        >
          <EChartsComposedChart.Grid />
          <EChartsComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsComposedChart.Brush formatLabel={(value) => String(value).substring(0, 3)} />
          <EChartsComposedChart.Legend isClickable />
          <EChartsComposedChart.Tooltip />
          <EChartsComposedChart.Bar dataKey="revenue" isClickable />
          <EChartsComposedChart.Line dataKey="profit" isClickable>
            <EChartsComposedChart.ActiveDot variant="colored-border" />
            <EChartsComposedChart.Dot variant="default" />
          </EChartsComposedChart.Line>
        </EChartsComposedChart>
    )
    case 'animated-dashed-stroke': return (
    <EChartsComposedChart animation={!still}
          className="ba-live"
          xDataKey="month"
          data={data}
          config={chartConfig}
        >
          <EChartsComposedChart.Grid />
          <EChartsComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsComposedChart.Legend isClickable />
          <EChartsComposedChart.Tooltip />
          <EChartsComposedChart.Bar dataKey="revenue" isClickable />
          <EChartsComposedChart.Line
            dataKey="profit"
            strokeVariant="animated-dashed"
            isClickable
          />
        </EChartsComposedChart>
    )
    case 'bump-curve': return (
    <EChartsComposedChart animation={!still}
          className="ba-live"
          xDataKey="month"
          data={data}
          config={chartConfig}
        >
          <EChartsComposedChart.Grid />
          <EChartsComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsComposedChart.Legend isClickable />
          <EChartsComposedChart.Tooltip />
          <EChartsComposedChart.Bar dataKey="revenue" isClickable />
          <EChartsComposedChart.Line
            dataKey="profit"
            curveType="bump"
            isClickable
          />
        </EChartsComposedChart>
    )
    case 'dashed-stroke': return (
    <EChartsComposedChart animation={!still}
          className="ba-live"
          xDataKey="month"
          data={data}
          config={chartConfig}
        >
          <EChartsComposedChart.Grid />
          <EChartsComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsComposedChart.Legend isClickable />
          <EChartsComposedChart.Tooltip />
          <EChartsComposedChart.Bar dataKey="revenue" isClickable />
          <EChartsComposedChart.Line
            dataKey="profit"
            strokeVariant="dashed"
            isClickable
          />
        </EChartsComposedChart>
    )
    case 'dots': return (
    <EChartsComposedChart animation={!still}
          className="ba-live"
          xDataKey="month"
          data={data}
          config={chartConfig}
        >
          <EChartsComposedChart.Grid />
          <EChartsComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsComposedChart.Legend isClickable />
          <EChartsComposedChart.Tooltip />
          <EChartsComposedChart.Bar dataKey="revenue" isClickable />
          <EChartsComposedChart.Line dataKey="profit" isClickable>
            <EChartsComposedChart.Dot variant="default" />
            <EChartsComposedChart.ActiveDot variant="border" />
          </EChartsComposedChart.Line>
        </EChartsComposedChart>
    )
    case 'duotone-variant': return (
    <EChartsComposedChart animation={!still}
          className="ba-live"
          xDataKey="month"
          data={data}
          config={chartConfig}
        >
          <EChartsComposedChart.Grid />
          <EChartsComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsComposedChart.Legend isClickable />
          <EChartsComposedChart.Tooltip />
          <EChartsComposedChart.Bar
            dataKey="revenue"
            variant="duotone"
            isClickable
          />
          <EChartsComposedChart.Line dataKey="profit" isClickable />
        </EChartsComposedChart>
    )
    case 'glowing': return (
    <EChartsComposedChart animation={!still}
          className="ba-live"
          xDataKey="month"
          data={data}
          config={chartConfig}
        >
          <EChartsComposedChart.Grid />
          <EChartsComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsComposedChart.Legend isClickable />
          <EChartsComposedChart.Tooltip />
          <EChartsComposedChart.Bar
            dataKey="revenue"
            glow
            isClickable
          />
          <EChartsComposedChart.Line
            dataKey="profit"
            glow
            isClickable
          />
        </EChartsComposedChart>
    )
    case 'gradient-colors': return (
    <EChartsComposedChart animation={!still}
          className="ba-live"
          xDataKey="month"
          data={data}
          config={chartConfig}
        >
          <EChartsComposedChart.Grid />
          <EChartsComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsComposedChart.Legend isClickable />
          <EChartsComposedChart.Tooltip />
          <EChartsComposedChart.Bar dataKey="revenue" isClickable />
          <EChartsComposedChart.Line dataKey="profit" isClickable />
        </EChartsComposedChart>
    )
    case 'gradient-variant': return (
    <EChartsComposedChart animation={!still}
          className="ba-live"
          xDataKey="month"
          data={data}
          config={chartConfig}
        >
          <EChartsComposedChart.Grid />
          <EChartsComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsComposedChart.Legend isClickable />
          <EChartsComposedChart.Tooltip />
          <EChartsComposedChart.Bar
            dataKey="revenue"
            variant="gradient"
            isClickable
          />
          <EChartsComposedChart.Line dataKey="profit" isClickable />
        </EChartsComposedChart>
    )
    case 'hatched-variant': return (
    <EChartsComposedChart animation={!still}
          className="ba-live"
          xDataKey="month"
          data={data}
          config={chartConfig}
        >
          <EChartsComposedChart.Grid />
          <EChartsComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsComposedChart.Legend isClickable />
          <EChartsComposedChart.Tooltip />
          <EChartsComposedChart.Bar
            dataKey="revenue"
            variant="hatched"
            isClickable
          />
          <EChartsComposedChart.Line dataKey="profit" isClickable />
        </EChartsComposedChart>
    )
    case 'hover-highlight': return (
    <EChartsComposedChart animation={!still}
          className="ba-live"
          xDataKey="month"
          data={data}
          config={chartConfig}
        >
          <EChartsComposedChart.Grid />
          <EChartsComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsComposedChart.Legend isClickable />
          <EChartsComposedChart.Tooltip />
          <EChartsComposedChart.Bar
            dataKey="revenue"
            enableHoverHighlight
            isClickable
          />
          <EChartsComposedChart.Line dataKey="profit" isClickable />
        </EChartsComposedChart>
    )
    case 'stripped-variant': return (
    <EChartsComposedChart animation={!still}
          className="ba-live"
          xDataKey="month"
          data={data}
          config={chartConfig}
        >
          <EChartsComposedChart.Grid />
          <EChartsComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsComposedChart.Legend isClickable />
          <EChartsComposedChart.Tooltip />
          <EChartsComposedChart.Bar
            dataKey="revenue"
            variant="stripped"
            isClickable
          />
          <EChartsComposedChart.Line dataKey="profit" isClickable />
        </EChartsComposedChart>
    )
    case 'svg-renderer': return (
    <EChartsComposedChart animation={!still}
          renderer="svg"
          className="ba-live"
          xDataKey="month"
          data={data}
          config={chartConfig}
        >
          <EChartsComposedChart.Grid />
          <EChartsComposedChart.XAxis
            dataKey="month"
            tickFormatter={(value) => value.substring(0, 3)}
          />
          <EChartsComposedChart.Brush formatLabel={(value) => String(value).substring(0, 3)} />
          <EChartsComposedChart.Legend isClickable />
          <EChartsComposedChart.Tooltip />
          <EChartsComposedChart.Bar dataKey="revenue" isClickable />
          <EChartsComposedChart.Line dataKey="profit" isClickable>
            <EChartsComposedChart.ActiveDot variant="colored-border" />
            <EChartsComposedChart.Dot variant="default" />
          </EChartsComposedChart.Line>
        </EChartsComposedChart>
    )
    case 'loading-state': return (
    <EChartsComposedChart animation={!still}
          isLoading
          className="ba-live"
          xDataKey="month"
          data={data}
          config={chartConfig}
        >
          <EChartsComposedChart.Grid />
          <EChartsComposedChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsComposedChart.Legend />
          <EChartsComposedChart.Tooltip />
          <EChartsComposedChart.Bar dataKey="revenue" />
          <EChartsComposedChart.Line dataKey="profit" />
        </EChartsComposedChart>
    )
    default:return null
  }
}
