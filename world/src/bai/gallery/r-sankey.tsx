/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EvilSankeyChart } from "@/components/bai-day/vendor/sankey"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.flow
  const chartConfig=config
  switch(entry.key){
    case 'base': return (
    <EvilSankeyChart className="ba-live" data={data} config={chartConfig}>
          <EvilSankeyChart.Node isClickable>
            <EvilSankeyChart.NodeLabel position="outside" showValues />
          </EvilSankeyChart.Node>
          <EvilSankeyChart.Link variant="source" />
          <EvilSankeyChart.Tooltip />
        </EvilSankeyChart>
    )
    case 'gradient-colors': return (
    <EvilSankeyChart className="ba-live" data={data} config={chartConfig}>
          <EvilSankeyChart.Node isClickable>
            <EvilSankeyChart.NodeLabel position="outside" showValues />
          </EvilSankeyChart.Node>
          <EvilSankeyChart.Link variant="gradient" />
          <EvilSankeyChart.Tooltip />
        </EvilSankeyChart>
    )
    case 'labeled-nodes': return (
    <EvilSankeyChart
          className="ba-live"
          data={data}
          config={chartConfig}
          nodeWidth={80}
          nodePadding={24}
        >
          <EvilSankeyChart.Node isClickable radius={4}>
            <EvilSankeyChart.NodeLabel
              position="inside"
              showValues
              valueFormatter={(value) => value.toLocaleString()}
            />
          </EvilSankeyChart.Node>
          <EvilSankeyChart.Link variant="gradient" verticalPadding={8} />
          <EvilSankeyChart.Tooltip />
        </EvilSankeyChart>
    )
    case 'outside-labels': return (
    <EvilSankeyChart
          className="ba-live"
          data={data}
          config={chartConfig}
          nodeWidth={8}
          nodePadding={20}
        >
          <EvilSankeyChart.Node isClickable radius={4}>
            <EvilSankeyChart.NodeLabel
              position="outside"
              showValues
              valueFormatter={(value) => value.toLocaleString()}
            />
          </EvilSankeyChart.Node>
          <EvilSankeyChart.Link variant="source" />
          <EvilSankeyChart.Tooltip />
        </EvilSankeyChart>
    )
    case 'solid-labeled-nodes': return (
    <EvilSankeyChart
          className="ba-live"
          data={data}
          config={chartConfig}
          nodeWidth={80}
          nodePadding={24}
        >
          <EvilSankeyChart.Node isClickable radius={4}>
            <EvilSankeyChart.NodeLabel
              position="inside"
              valueFormatter={(value) => value.toLocaleString()}
            />
          </EvilSankeyChart.Node>
          <EvilSankeyChart.Link variant="source" verticalPadding={8} />
          <EvilSankeyChart.Tooltip />
        </EvilSankeyChart>
    )
    case 'solid-link-variant': return (
    <EvilSankeyChart className="ba-live" data={data} config={chartConfig}>
          <EvilSankeyChart.Node isClickable />
          <EvilSankeyChart.Link
            variant="solid"
          />
          <EvilSankeyChart.Tooltip />
        </EvilSankeyChart>
    )
    case 'source-link-variant': return (
    <EvilSankeyChart className="ba-live" data={data} config={chartConfig}>
          <EvilSankeyChart.Node isClickable />
          <EvilSankeyChart.Link
            variant="source"
          />
          <EvilSankeyChart.Tooltip />
        </EvilSankeyChart>
    )
    case 'loading-state': return (
    <EvilSankeyChart
          className="ba-live"
          data={data}
          config={chartConfig}
          isLoading
        >
          <EvilSankeyChart.Node />
          <EvilSankeyChart.Link variant="source" />
          <EvilSankeyChart.Tooltip />
        </EvilSankeyChart>
    )
    default:return null
  }
}
