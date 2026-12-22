/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EvilPieChart } from "@/components/bai-day/vendor/pie"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.sectors
  const chartConfig=config
  switch(entry.key){
    case 'base': return (
    <EvilPieChart
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
        >
          <EvilPieChart.Legend isClickable />
          <EvilPieChart.Tooltip />
          <EvilPieChart.Pie isClickable />
        </EvilPieChart>
    )
    case 'donut': return (
    <EvilPieChart
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
        >
          <EvilPieChart.Legend isClickable />
          <EvilPieChart.Tooltip />
          <EvilPieChart.Pie
            isClickable
            innerRadius={43}
          />
        </EvilPieChart>
    )
    case 'glowing': return (
    <EvilPieChart
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
        >
          <EvilPieChart.Legend isClickable />
          <EvilPieChart.Tooltip />
          <EvilPieChart.Pie
            isClickable
            glowingSectors={["part0", "part1"]}
          />
        </EvilPieChart>
    )
    case 'gradient-colors': return (
    <EvilPieChart
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
        >
          <EvilPieChart.Legend isClickable />
          <EvilPieChart.Tooltip />
          <EvilPieChart.Pie isClickable />
        </EvilPieChart>
    )
    case 'labels': return (
    <EvilPieChart
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
        >
          <EvilPieChart.Legend isClickable />
          <EvilPieChart.Tooltip />
          <EvilPieChart.Pie isClickable innerRadius={43} paddingAngle={4} cornerRadius={8}>
            <EvilPieChart.Label
            />
          </EvilPieChart.Pie>
        </EvilPieChart>
    )
    case 'overlapping-padded': return (
    <EvilPieChart
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
        >
          <EvilPieChart.Legend isClickable />
          <EvilPieChart.Tooltip />
          <EvilPieChart.Pie innerRadius={43} paddingAngle={-25} cornerRadius={99} />
        </EvilPieChart>
    )
    case 'padded': return (
    <EvilPieChart
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
        >
          <EvilPieChart.Legend isClickable />
          <EvilPieChart.Tooltip />
          <EvilPieChart.Pie
            isClickable
            innerRadius={43}
            paddingAngle={4}
            cornerRadius={8}
          />
        </EvilPieChart>
    )
    case 'loading-state': return (
    <EvilPieChart
          className="ba-live"
          data={data}
          dataKey="visitors"
          nameKey="browser"
          config={chartConfig}
          isLoading
        >
          <EvilPieChart.Legend isClickable />
          <EvilPieChart.Tooltip />
          <EvilPieChart.Pie isClickable />
        </EvilPieChart>
    )
    default:return null
  }
}
