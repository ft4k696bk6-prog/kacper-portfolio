/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EChartsBarChart } from "@/components/bai-day/vendor/echarts-bar"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.line
  const chartConfig=config
  switch(entry.key){
    case 'base': return (
    <EChartsBarChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Brush formatLabel={(value) => String(value).substring(0, 3)} />
          <EChartsBarChart.Legend isClickable />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar dataKey="desktop" variant="default" isClickable />
          <EChartsBarChart.Bar dataKey="mobile" variant="default" isClickable />
        </EChartsBarChart>
    )
    case 'blocks-variant': return (
    <EChartsBarChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          barCategoryGap={32}
        >
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar
            dataKey="desktop"
            variant="blocks"
          />
        </EChartsBarChart>
    )
    case 'buffer': return (
    <EChartsBarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Legend isClickable />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar
            dataKey="desktop"
            variant="default"
            bufferBar
            isClickable
          />
          <EChartsBarChart.Bar
            dataKey="mobile"
            variant="default"
            bufferBar
            isClickable
          />
        </EChartsBarChart>
    )
    case 'chart-config-default': return (
    <EChartsBarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value: string) => value.substring(0, 3)} />
          <EChartsBarChart.Legend />
          <EChartsBarChart.Tooltip defaultIndex={4} />
          <EChartsBarChart.Bar dataKey="desktop" variant="default" />
          <EChartsBarChart.Bar dataKey="mobile" variant="default" />
        </EChartsBarChart>
    )
    case 'chart-config-icons': return (
    <EChartsBarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value: string) => value.substring(0, 3)} />
          <EChartsBarChart.Legend />
          <EChartsBarChart.Tooltip defaultIndex={4} />
          <EChartsBarChart.Bar dataKey="desktop" variant="default" />
          <EChartsBarChart.Bar dataKey="mobile" variant="default" />
        </EChartsBarChart>
    )
    case 'default-variant': return (
    <EChartsBarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Legend isClickable />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar
            dataKey="desktop"
            variant="default"
            isClickable
          />
          <EChartsBarChart.Bar
            dataKey="mobile"
            variant="default"
            isClickable
          />
        </EChartsBarChart>
    )
    case 'duotone-reverse-variant': return (
    <EChartsBarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Legend isClickable />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar
            dataKey="desktop"
            variant="duotone-reverse"
            isClickable
          />
          <EChartsBarChart.Bar
            dataKey="mobile"
            variant="duotone-reverse"
            isClickable
          />
        </EChartsBarChart>
    )
    case 'duotone-variant': return (
    <EChartsBarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Legend isClickable />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar
            dataKey="desktop"
            variant="duotone"
            isClickable
          />
          <EChartsBarChart.Bar
            dataKey="mobile"
            variant="duotone"
            isClickable
          />
        </EChartsBarChart>
    )
    case 'expandable-variant': return (
    <EChartsBarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar
            dataKey="desktop"
            variant="expandable"
          />
        </EChartsBarChart>
    )
    case 'glowing-desktop': return (
    <EChartsBarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Legend isClickable />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar
            dataKey="desktop"
            variant="default"
            glowing
            isClickable
          />
          <EChartsBarChart.Bar dataKey="mobile" variant="default" isClickable />
        </EChartsBarChart>
    )
    case 'glowing-mobile': return (
    <EChartsBarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Legend isClickable />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar dataKey="desktop" variant="default" isClickable />
          <EChartsBarChart.Bar
            dataKey="mobile"
            variant="default"
            glowing
            isClickable
          />
        </EChartsBarChart>
    )
    case 'gradient-colors': return (
    <EChartsBarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Legend isClickable />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar dataKey="desktop" variant="default" isClickable />
          <EChartsBarChart.Bar dataKey="mobile" variant="default" isClickable />
        </EChartsBarChart>
    )
    case 'gradient-variant': return (
    <EChartsBarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Legend isClickable />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar
            dataKey="desktop"
            variant="gradient"
            isClickable
          />
          <EChartsBarChart.Bar
            dataKey="mobile"
            variant="gradient"
            isClickable
          />
        </EChartsBarChart>
    )
    case 'hatched-variant': return (
    <EChartsBarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Legend isClickable />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar
            dataKey="desktop"
            variant="hatched"
            isClickable
          />
          <EChartsBarChart.Bar
            dataKey="mobile"
            variant="hatched"
            isClickable
          />
        </EChartsBarChart>
    )
    case 'horizontal-layout': return (
    <EChartsBarChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          layout="horizontal"
        >
          <EChartsBarChart.Grid />
          <EChartsBarChart.YAxis
            dataKey="month"
            tickFormatter={(value) => value.substring(0, 3)}
          />
          <EChartsBarChart.Legend />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar dataKey="desktop" variant="default" />
        </EChartsBarChart>
    )
    case 'hover-highlight': return (
    <EChartsBarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Legend />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar
            dataKey="desktop"
            variant="default"
            enableHoverHighlight
          />
          <EChartsBarChart.Bar
            dataKey="mobile"
            variant="default"
            enableHoverHighlight
          />
        </EChartsBarChart>
    )
    case 'max-highlight': return (
    <EChartsBarChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          enableMaxValueHighlight
        >
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Legend />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar dataKey="desktop" />
          <EChartsBarChart.Bar dataKey="mobile" />
        </EChartsBarChart>
    )
    case 'percent-type': return (
    <EChartsBarChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("percent")}
        >
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Legend isClickable />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar dataKey="desktop" variant="default" isClickable />
          <EChartsBarChart.Bar dataKey="mobile" variant="default" isClickable />
        </EChartsBarChart>
    )
    case 'stacked-type': return (
    <EChartsBarChart animation={!still}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Legend isClickable />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar dataKey="desktop" variant="default" isClickable />
          <EChartsBarChart.Bar dataKey="mobile" variant="default" isClickable />
        </EChartsBarChart>
    )
    case 'stripped-variant': return (
    <EChartsBarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Legend isClickable />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar
            dataKey="desktop"
            variant="stripped"
            isClickable
          />
          <EChartsBarChart.Bar
            dataKey="mobile"
            variant="stripped"
            isClickable
          />
        </EChartsBarChart>
    )
    case 'svg-renderer': return (
    <EChartsBarChart animation={!still}
          renderer="svg"
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Brush formatLabel={(value) => String(value).substring(0, 3)} />
          <EChartsBarChart.Legend isClickable />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar dataKey="desktop" variant="default" isClickable />
          <EChartsBarChart.Bar dataKey="mobile" variant="default" isClickable />
        </EChartsBarChart>
    )
    case 'tooltip-default': return (
    <EChartsBarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value: string) => value.substring(0, 3)} />
          <EChartsBarChart.Legend />
          <EChartsBarChart.Tooltip
            variant="default"
            defaultIndex={4}
          />
          <EChartsBarChart.Bar dataKey="desktop" variant="default" />
          <EChartsBarChart.Bar dataKey="mobile" variant="default" />
        </EChartsBarChart>
    )
    case 'tooltip-frosted-glass': return (
    <EChartsBarChart animation={!still} data={data} config={chartConfig} className="ba-live">
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value: string) => value.substring(0, 3)} />
          <EChartsBarChart.Legend />
          <EChartsBarChart.Tooltip
            variant="frosted-glass"
            defaultIndex={4}
          />
          <EChartsBarChart.Bar dataKey="desktop" variant="default" />
          <EChartsBarChart.Bar dataKey="mobile" variant="default" />
        </EChartsBarChart>
    )
    case 'loading-state': return (
    <EChartsBarChart animation={!still}
          data={data} // if isLoading is true, pass empty array → i.e isLoading ? [] : data
          config={chartConfig}
          className="ba-live"
          isLoading
        >
          <EChartsBarChart.Grid />
          <EChartsBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EChartsBarChart.Legend />
          <EChartsBarChart.Tooltip />
          <EChartsBarChart.Bar dataKey="desktop" variant="default" />
          <EChartsBarChart.Bar dataKey="mobile" variant="default" />
        </EChartsBarChart>
    )
    default:return null
  }
}
