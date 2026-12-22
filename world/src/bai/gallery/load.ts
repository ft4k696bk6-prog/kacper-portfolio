// A closed import table enables per-engine and per-family code splitting.
import type {ComponentType} from 'react'
import type {PlotArgs} from './data'
export const modules:Record<string,()=>Promise<{default:ComponentType<PlotArgs>}>>={
  "e-area":()=>import("./e-area"),
  "e-bar":()=>import("./e-bar"),
  "e-composed":()=>import("./e-composed"),
  "e-heatmap":()=>import("./e-heatmap"),
  "e-line":()=>import("./e-line"),
  "e-pie":()=>import("./e-pie"),
  "e-radar":()=>import("./e-radar"),
  "e-radial":()=>import("./e-radial"),
  "e-sankey":()=>import("./e-sankey"),
  "r-area":()=>import("./r-area"),
  "r-bar":()=>import("./r-bar"),
  "r-composed":()=>import("./r-composed"),
  "r-heatmap":()=>import("./r-heatmap"),
  "r-line":()=>import("./r-line"),
  "r-pie":()=>import("./r-pie"),
  "r-radar":()=>import("./r-radar"),
  "r-radial":()=>import("./r-radial"),
  "r-sankey":()=>import("./r-sankey"),
}
