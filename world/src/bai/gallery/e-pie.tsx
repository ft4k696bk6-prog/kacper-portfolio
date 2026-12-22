/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EChartsPieChart } from "@/components/bai-day/vendor/echarts-pie"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.sectors
  const chartConfig=config
  switch(entry.key){
    case 'base': return (
    <EChartsPieChart animation={!still}
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
        >
          <EChartsPieChart.Legend isClickable />
          <EChartsPieChart.Tooltip />
          <EChartsPieChart.Pie isClickable />
        </EChartsPieChart>
    )
    case 'donut': return (
    <EChartsPieChart animation={!still}
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
        >
          <EChartsPieChart.Legend isClickable />
          <EChartsPieChart.Tooltip />
          <EChartsPieChart.Pie
            isClickable
            innerRadius={43}
          />
        </EChartsPieChart>
    )
    case 'gradient-colors': return (
    <EChartsPieChart animation={!still}
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
        >
          <EChartsPieChart.Legend isClickable />
          <EChartsPieChart.Tooltip />
          <EChartsPieChart.Pie isClickable />
        </EChartsPieChart>
    )
    case 'labels': return (
    <EChartsPieChart animation={!still}
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
        >
          <EChartsPieChart.Legend isClickable />
          <EChartsPieChart.Tooltip />
          <EChartsPieChart.Pie isClickable innerRadius={43} paddingAngle={4} cornerRadius={8}>
            <EChartsPieChart.Label
            />
          </EChartsPieChart.Pie>
        </EChartsPieChart>
    )
    case 'outside-labels': return (
    <EChartsPieChart animation={!still}
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
        >
          <EChartsPieChart.Tooltip />
          <EChartsPieChart.Pie outerRadius="65%" paddingAngle={2} cornerRadius={4}>
            <EChartsPieChart.Label
              position="outside"
            />
          </EChartsPieChart.Pie>
        </EChartsPieChart>
    )
    case 'overlapping-padded': return (
    <EChartsPieChart animation={!still}
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
        >
          <EChartsPieChart.Legend isClickable />
          <EChartsPieChart.Tooltip />
          <EChartsPieChart.Pie innerRadius={43} paddingAngle={-25} cornerRadius={99} />
        </EChartsPieChart>
    )
    case 'padded': return (
    <EChartsPieChart animation={!still}
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
        >
          <EChartsPieChart.Legend isClickable />
          <EChartsPieChart.Tooltip />
          <EChartsPieChart.Pie
            isClickable
            innerRadius={43}
            paddingAngle={4}
            cornerRadius={8}
          />
        </EChartsPieChart>
    )
    case 'svg-renderer': return (
    <EChartsPieChart animation={!still}
          renderer="svg"
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
        >
          <EChartsPieChart.Legend isClickable />
          <EChartsPieChart.Tooltip />
          <EChartsPieChart.Pie isClickable />
        </EChartsPieChart>
    )
    case 'loading-state': return (
    <EChartsPieChart animation={!still}
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
          isLoading
        >
          <EChartsPieChart.Legend isClickable />
          <EChartsPieChart.Tooltip />
          <EChartsPieChart.Pie isClickable />
        </EChartsPieChart>
    )
    default:return null
  }
}
