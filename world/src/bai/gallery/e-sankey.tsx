/* Evil Charts examples · MIT © 2026 Gurbinder · registry 4c2dd7c.
 * Adapted to the same calendar, active metric and local legend keys.
 * See public/bai/notices.txt. */
import { EChartsSankeyChart } from "@/components/bai-day/vendor/echarts-sankey"
import type {PlotArgs} from "./data"

export default function Sample({entry,config,model,still,en}:PlotArgs){
  const data=model.flow
  const chartConfig=config
  switch(entry.key){
    case 'base': return (
    <EChartsSankeyChart animation={!still} className="ba-live" data={data} config={chartConfig}>
          <EChartsSankeyChart.Node isClickable>
            <EChartsSankeyChart.NodeLabel position="outside" showValues />
          </EChartsSankeyChart.Node>
          <EChartsSankeyChart.Link variant="source" />
          <EChartsSankeyChart.Tooltip />
        </EChartsSankeyChart>
    )
    case 'gradient-colors': return (
    <EChartsSankeyChart animation={!still} className="ba-live" data={data} config={chartConfig}>
          <EChartsSankeyChart.Node isClickable>
            <EChartsSankeyChart.NodeLabel position="outside" showValues />
          </EChartsSankeyChart.Node>
          <EChartsSankeyChart.Link variant="gradient" />
          <EChartsSankeyChart.Tooltip />
        </EChartsSankeyChart>
    )
    case 'labeled-nodes': return (
    <EChartsSankeyChart animation={!still}
          className="ba-live"
          data={data}
          config={chartConfig}
          nodeWidth={80}
          nodePadding={24}
        >
          <EChartsSankeyChart.Node isClickable radius={4}>
            <EChartsSankeyChart.NodeLabel
              position="inside"
              showValues
              valueFormatter={(value) => value.toLocaleString()}
            />
          </EChartsSankeyChart.Node>
          <EChartsSankeyChart.Link variant="gradient" verticalPadding={8} />
          <EChartsSankeyChart.Tooltip />
        </EChartsSankeyChart>
    )
    case 'outside-labels': return (
    <EChartsSankeyChart animation={!still}
          className="ba-live"
          data={data}
          config={chartConfig}
          nodeWidth={8}
          nodePadding={20}
        >
          <EChartsSankeyChart.Node isClickable radius={4}>
            <EChartsSankeyChart.NodeLabel
              position="outside"
              showValues
              valueFormatter={(value) => value.toLocaleString()}
            />
          </EChartsSankeyChart.Node>
          <EChartsSankeyChart.Link variant="source" />
          <EChartsSankeyChart.Tooltip />
        </EChartsSankeyChart>
    )
    case 'solid-labeled-nodes': return (
    <EChartsSankeyChart animation={!still}
          className="ba-live"
          data={data}
          config={chartConfig}
          nodeWidth={80}
          nodePadding={24}
        >
          <EChartsSankeyChart.Node isClickable radius={4}>
            <EChartsSankeyChart.NodeLabel
              position="inside"
              valueFormatter={(value) => value.toLocaleString()}
            />
          </EChartsSankeyChart.Node>
          <EChartsSankeyChart.Link variant="source" verticalPadding={8} />
          <EChartsSankeyChart.Tooltip />
        </EChartsSankeyChart>
    )
    case 'solid-link-variant': return (
    <EChartsSankeyChart animation={!still} className="ba-live" data={data} config={chartConfig}>
          <EChartsSankeyChart.Node isClickable />
          <EChartsSankeyChart.Link
            variant="solid"
          />
          <EChartsSankeyChart.Tooltip />
        </EChartsSankeyChart>
    )
    case 'source-link-variant': return (
    <EChartsSankeyChart animation={!still} className="ba-live" data={data} config={chartConfig}>
          <EChartsSankeyChart.Node isClickable />
          <EChartsSankeyChart.Link
            variant="source"
          />
          <EChartsSankeyChart.Tooltip />
        </EChartsSankeyChart>
    )
    case 'svg-renderer': return (
    <EChartsSankeyChart animation={!still}
          renderer="svg"
          className="ba-live"
          data={data}
          config={chartConfig}
        >
          <EChartsSankeyChart.Node isClickable>
            <EChartsSankeyChart.NodeLabel position="outside" showValues />
          </EChartsSankeyChart.Node>
          <EChartsSankeyChart.Link variant="source" />
          <EChartsSankeyChart.Tooltip />
        </EChartsSankeyChart>
    )
    case 'loading-state': return (
    <EChartsSankeyChart animation={!still}
          className="ba-live"
          data={data}
          config={chartConfig}
          isLoading
        >
          <EChartsSankeyChart.Node />
          <EChartsSankeyChart.Link variant="source" />
          <EChartsSankeyChart.Tooltip />
        </EChartsSankeyChart>
    )
    default:return null
  }
}
