/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EvilBarChart } from "@/components/bai-day/vendor/bar"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.line
  const chartConfig={desktop:config.desktop, mobile:config.mobile}
  switch(entry.key){
    case 'base': return (
    <EvilBarChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          xDataKey="month"
        >
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilBarChart.Brush formatLabel={(value) => String(value).substring(0, 3)} />
          <EvilBarChart.Legend isClickable />
          <EvilBarChart.Tooltip />
          <EvilBarChart.Bar dataKey="desktop" variant="default" isClickable />
          <EvilBarChart.Bar dataKey="mobile" variant="default" isClickable />
        </EvilBarChart>
    )
    case 'buffer': return (
    <EvilBarChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilBarChart.Legend isClickable />
          <EvilBarChart.Tooltip />
          <EvilBarChart.Bar
            dataKey="desktop"
            variant="default"
            bufferBar
            isClickable
          />
          <EvilBarChart.Bar
            dataKey="mobile"
            variant="default"
            bufferBar
            isClickable
          />
        </EvilBarChart>
    )
    case 'chart-config-default': return (
    <EvilBarChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value: string) => value.substring(0, 3)} />
          <EvilBarChart.Legend />
          <EvilBarChart.Tooltip defaultIndex={4} />
          <EvilBarChart.Bar dataKey="desktop" variant="default" />
          <EvilBarChart.Bar dataKey="mobile" variant="default" />
        </EvilBarChart>
    )
    case 'chart-config-icons': return (
    <EvilBarChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value: string) => value.substring(0, 3)} />
          <EvilBarChart.Legend />
          <EvilBarChart.Tooltip defaultIndex={4} />
          <EvilBarChart.Bar dataKey="desktop" variant="default" />
          <EvilBarChart.Bar dataKey="mobile" variant="default" />
        </EvilBarChart>
    )
    case 'default-variant': return (
    <EvilBarChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilBarChart.Legend isClickable />
          <EvilBarChart.Tooltip />
          <EvilBarChart.Bar
            dataKey="desktop"
            variant="default"
            isClickable
          />
          <EvilBarChart.Bar
            dataKey="mobile"
            variant="default"
            isClickable
          />
        </EvilBarChart>
    )
    case 'duotone-reverse-variant': return (
    <EvilBarChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilBarChart.Legend isClickable />
          <EvilBarChart.Tooltip />
          <EvilBarChart.Bar
            dataKey="desktop"
            variant="duotone-reverse"
            isClickable
          />
          <EvilBarChart.Bar
            dataKey="mobile"
            variant="duotone-reverse"
            isClickable
          />
        </EvilBarChart>
    )
    case 'duotone-variant': return (
    <EvilBarChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilBarChart.Legend isClickable />
          <EvilBarChart.Tooltip />
          <EvilBarChart.Bar
            dataKey="desktop"
            variant="duotone"
            isClickable
          />
          <EvilBarChart.Bar
            dataKey="mobile"
            variant="duotone"
            isClickable
          />
        </EvilBarChart>
    )
    case 'glowing-desktop': return (
    <EvilBarChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilBarChart.Legend isClickable />
          <EvilBarChart.Tooltip />
          <EvilBarChart.Bar
            dataKey="desktop"
            variant="default"
            glowing
            isClickable
          />
          <EvilBarChart.Bar dataKey="mobile" variant="default" isClickable />
        </EvilBarChart>
    )
    case 'glowing-mobile': return (
    <EvilBarChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilBarChart.Legend isClickable />
          <EvilBarChart.Tooltip />
          <EvilBarChart.Bar dataKey="desktop" variant="default" isClickable />
          <EvilBarChart.Bar
            dataKey="mobile"
            variant="default"
            glowing
            isClickable
          />
        </EvilBarChart>
    )
    case 'gradient-colors': return (
    <EvilBarChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilBarChart.Legend isClickable />
          <EvilBarChart.Tooltip />
          <EvilBarChart.Bar dataKey="desktop" variant="default" isClickable />
          <EvilBarChart.Bar dataKey="mobile" variant="default" isClickable />
        </EvilBarChart>
    )
    case 'gradient-variant': return (
    <EvilBarChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilBarChart.Legend isClickable />
          <EvilBarChart.Tooltip />
          <EvilBarChart.Bar
            dataKey="desktop"
            variant="gradient"
            isClickable
          />
          <EvilBarChart.Bar
            dataKey="mobile"
            variant="gradient"
            isClickable
          />
        </EvilBarChart>
    )
    case 'hatched-variant': return (
    <EvilBarChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilBarChart.Legend isClickable />
          <EvilBarChart.Tooltip />
          <EvilBarChart.Bar
            dataKey="desktop"
            variant="hatched"
            isClickable
          />
          <EvilBarChart.Bar
            dataKey="mobile"
            variant="hatched"
            isClickable
          />
        </EvilBarChart>
    )
    case 'horizontal-layout': return (
    <EvilBarChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          layout="horizontal"
        >
          <EvilBarChart.Grid />
          <EvilBarChart.YAxis
            dataKey="month"
            tickFormatter={(value) => value.substring(0, 3)}
          />
          <EvilBarChart.Legend />
          <EvilBarChart.Tooltip />
          <EvilBarChart.Bar dataKey="desktop" variant="default" />
        </EvilBarChart>
    )
    case 'hover-highlight': return (
    <EvilBarChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilBarChart.Legend />
          <EvilBarChart.Tooltip />
          <EvilBarChart.Bar
            dataKey="desktop"
            variant="default"
            enableHoverHighlight
          />
          <EvilBarChart.Bar
            dataKey="mobile"
            variant="default"
            enableHoverHighlight
          />
        </EvilBarChart>
    )
    case 'percent-type': return (
    <EvilBarChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("percent")}
        >
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilBarChart.Legend isClickable />
          <EvilBarChart.Tooltip />
          <EvilBarChart.Bar dataKey="desktop" variant="default" isClickable />
          <EvilBarChart.Bar dataKey="mobile" variant="default" isClickable />
        </EvilBarChart>
    )
    case 'stacked-type': return (
    <EvilBarChart animationType={still?"none":undefined}
          data={data}
          config={chartConfig}
          className="ba-live"
          stackType={model.stackMode("stacked")}
        >
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilBarChart.Legend isClickable />
          <EvilBarChart.Tooltip />
          <EvilBarChart.Bar dataKey="desktop" variant="default" isClickable />
          <EvilBarChart.Bar dataKey="mobile" variant="default" isClickable />
        </EvilBarChart>
    )
    case 'stripped-variant': return (
    <EvilBarChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilBarChart.Legend isClickable />
          <EvilBarChart.Tooltip />
          <EvilBarChart.Bar
            dataKey="desktop"
            variant="stripped"
            isClickable
          />
          <EvilBarChart.Bar
            dataKey="mobile"
            variant="stripped"
            isClickable
          />
        </EvilBarChart>
    )
    case 'tooltip-default': return (
    <EvilBarChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value: string) => value.substring(0, 3)} />
          <EvilBarChart.Legend />
          <EvilBarChart.Tooltip
            variant="default"
            defaultIndex={4}
          />
          <EvilBarChart.Bar dataKey="desktop" variant="default" />
          <EvilBarChart.Bar dataKey="mobile" variant="default" />
        </EvilBarChart>
    )
    case 'tooltip-frosted-glass': return (
    <EvilBarChart animationType={still?"none":undefined} data={data} config={chartConfig} className="ba-live">
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value: string) => value.substring(0, 3)} />
          <EvilBarChart.Legend />
          <EvilBarChart.Tooltip
            variant="frosted-glass"
            defaultIndex={4}
          />
          <EvilBarChart.Bar dataKey="desktop" variant="default" />
          <EvilBarChart.Bar dataKey="mobile" variant="default" />
        </EvilBarChart>
    )
    case 'loading-state': return (
    <EvilBarChart animationType={still?"none":undefined}
          data={[]} // if isLoading is true, pass empty array → i.e isLoading ? [] : data
          config={chartConfig}
          className="ba-live"
          isLoading
        >
          <EvilBarChart.Grid />
          <EvilBarChart.XAxis dataKey="month" tickFormatter={(value) => value.substring(0, 3)} />
          <EvilBarChart.Legend />
          <EvilBarChart.Tooltip />
          <EvilBarChart.Bar dataKey="desktop" variant="default" />
          <EvilBarChart.Bar dataKey="mobile" variant="default" />
        </EvilBarChart>
    )
    default:return null
  }
}
