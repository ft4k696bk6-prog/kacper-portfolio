// Derived from the two Evil Charts registries (4c2dd7c). No arbitrary
// module paths or executable settings cross the storage or chat boundary.
export const familyStyle={area:'area',bar:'bars',line:'line',composed:'duo',pie:'pie',radial:'radial',heatmap:'heatmap',radar:'radar',sankey:'sankey'} as const
export type Family=keyof typeof familyStyle
export const families=Object.keys(familyStyle) as Family[]
export type Engine='e'|'r'
export type Design={id:string;folder:string;family:Family;style:typeof familyStyle[Family];engine:Engine;key:string;loading:boolean}
export const templates:Record<string,string[]>={
  'r-area':'base animated-dashed-stroke brush bump-curve-type dashed-stroke default-type dotted-area-variant expanded-type gradient-area-variant gradient-colors gradient-colors-bump gradient-reverse-area-variant hatched-area-variant lines-area-variant monotoney-curve-type solid-area-variant solid-stroke stacked-type step-curve-type loading-state'.split(' '),
  'r-bar':'base buffer chart-config-default chart-config-icons default-variant duotone-reverse-variant duotone-variant glowing-desktop glowing-mobile gradient-colors gradient-variant hatched-variant horizontal-layout hover-highlight percent-type stacked-type stripped-variant tooltip-default tooltip-frosted-glass loading-state'.split(' '),
  'r-line':'base animated-dashed-stroke bg-4-pointed-star bg-bubbles bg-cross-hatch bg-diagonal-lines bg-dots bg-falling-triangles bg-grid bg-overlapping-circles bg-plus bg-tiny-checkers bg-wiggle-lines buffer bump-curve-type dashed-stroke dot-border dot-colored-border dot-default glowing-desktop glowing-mobile gradient-colors gradient-colors-bump legend-circle legend-circle-outline legend-horizontal-bar legend-rounded-square legend-rounded-square-outline legend-square legend-vertical-bar monotoney-curve-type solid-stroke step-curve-type loading-state'.split(' '),
  'r-composed':'base animated-dashed-stroke bump-curve dashed-stroke dots duotone-variant glowing gradient-colors gradient-variant hatched-variant hover-highlight stripped-variant loading-state'.split(' '),
  'r-pie':'base donut glowing gradient-colors labels overlapping-padded padded loading-state'.split(' '),
  'r-radial':'base gradient-colors semi-variant loading-state'.split(' '),
  'r-heatmap':'base clickable monday-start rounded-cells thresholds year-range loading-state'.split(' '),
  'r-radar':'base circle-grid glowing gradient-colors lines-variant loading-state'.split(' '),
  'r-sankey':'base gradient-colors labeled-nodes outside-labels solid-labeled-nodes solid-link-variant source-link-variant loading-state'.split(' '),
  'e-area':'base animated-dashed-stroke brush buffer bump-curve-type dashed-stroke default-type dotted-area-variant expanded-type gradient-area-variant gradient-colors gradient-colors-bump gradient-reverse-area-variant hatched-area-variant hover-highlight hover-reveal lines-area-variant monotoney-curve-type solid-area-variant solid-stroke stacked-type step-curve-type svg-renderer loading-state'.split(' '),
  'e-bar':'base blocks-variant buffer chart-config-default chart-config-icons default-variant duotone-reverse-variant duotone-variant expandable-variant glowing-desktop glowing-mobile gradient-colors gradient-variant hatched-variant horizontal-layout hover-highlight max-highlight percent-type stacked-type stripped-variant svg-renderer tooltip-default tooltip-frosted-glass loading-state'.split(' '),
  'e-line':'base animated-dashed-stroke buffer bump-curve-type dashed-stroke dot-border dot-colored-border dot-default dot-ping glowing-desktop glowing-mobile gradient-colors gradient-colors-bump hover-reveal legend-circle legend-circle-outline legend-horizontal-bar legend-rounded-square legend-rounded-square-outline legend-square legend-vertical-bar monotoney-curve-type solid-stroke step-curve-type svg-renderer loading-state'.split(' '),
  'e-composed':'base animated-dashed-stroke bump-curve dashed-stroke dots duotone-variant glowing gradient-colors gradient-variant hatched-variant hover-highlight stripped-variant svg-renderer loading-state'.split(' '),
  'e-pie':'base donut gradient-colors labels outside-labels overlapping-padded padded svg-renderer loading-state'.split(' '),
  'e-radial':'base gradient-colors semi-variant svg-renderer loading-state'.split(' '),
  'e-heatmap':'base clickable monday-start rounded-cells svg-renderer thresholds year-range loading-state'.split(' '),
  'e-radar':'base circle-grid gradient-colors lines-variant svg-renderer loading-state'.split(' '),
  'e-sankey':'base gradient-colors labeled-nodes outside-labels solid-labeled-nodes solid-link-variant source-link-variant svg-renderer loading-state'.split(' '),
}
export const gallery:Design[]=Object.entries(templates).flatMap(([folder,keys])=>{
  const [engine,family]=folder.split('-') as [Engine,Family]
  return keys.map(key=>({id:folder+'-'+key,key,folder,engine,family,style:familyStyle[family],loading:key==='loading-state'}))
})
const lookup=new Map(gallery.map(v=>[v.id,v]))
export const design=(token?:string)=>token?lookup.get(token):undefined
export const canSave=(style:string,token:string)=>{
  const d=design(token)
  return d?.style===style&&!d.loading
}
