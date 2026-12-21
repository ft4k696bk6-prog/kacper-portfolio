import { readPosition, resolvePosition, type ReadingPosition } from './position'
import { matchPage, resolvePage } from '../../business/registry'
import { caseSlugs, caseMeta } from '../engineering/projects'
import { portfolioMeta, route as sceneRoute } from '../routes'
import type { Route } from '../routes'
import type { ReactNode } from 'react'
import type { Metadata } from 'next'

export const pathOf = (url:URL) => url.pathname.replace(/\/$/,'') || '/'
const caseOf = (path:string) => {
  const match=path.match(/^\/(?:en\/)?engineering\/([^/]+)$/)
  return match && caseSlugs.includes(match[1]) ? match[1] : undefined
}
export const isContact = (path:string) => ['/kontakt','/en/contact'].includes(path)
export function route(path:string): Route | undefined {
  const standard=sceneRoute(path)
  if(standard) return standard
  const key=path.replace(/\/$/,'')
  const engineering=!!caseOf(key)
  if(engineering || matchPage(key)) return {scene:'portfolio',key:key.slice(1),en:key.startsWith('/en/'),engineering}
}
const absolute = (value:unknown) => new URL(String(value),'https://bernecki.dev/').href
export type Meta = {
  title:string; description:string; canonical:string; image:string;
  languages: Record<string,string>; noindex?: boolean; robots?: string;
  ogTitle?:string; ogDescription?:string; ogType?:string; twitter?:string
}
export type PageData = {
  path:string; search:string; en:boolean; engineering:boolean; meta:Meta;
  content?:ReactNode; caseId?:string; redirect?:string; notFound?:boolean
}
export type Panel = {kind:'contact'|'booking'|'menu'; url:string}
export type View = { page:PageData; panel?:Panel; parent?:boolean }
export const origin='https://bernecki.dev'
export function panelAt(url:URL):Panel|undefined{
  const path=pathOf(url), address=url.pathname+url.search+url.hash
  if(url.searchParams.get('menu')==='1') return {kind:'menu',url:address}
  if(isContact(path)) return {kind:/^#(booking|kalendarz|calendar)$/.test(url.hash)?'booking':'contact',url:address}
}
export function homeMeta(en:boolean, engineering:boolean, caseId?:string):Meta{
  const base=portfolioMeta({en,engineering})
  const tail=caseId ? caseId+'/' : ''
  const pl=base.plURL+tail,eng=base.enURL+tail
  return {...base,...(caseId?caseMeta(caseId,en):{}),canonical:en?eng:pl,
    languages:{'pl-PL':pl,en:eng,...(!engineering ? {'uk-UA':origin+'/uk'}:{})}}
}
function normalize(path:string, metadata:Metadata):Meta{
  const label=metadata.title
  const title=(typeof label==='string'?label:label && ('absolute' in label ? label.absolute : 'default' in label ? label.default : '')) || 'Kacper Bernecki'
  const og=metadata.openGraph
  const picture=Array.isArray(og?.images) ? og.images[0] : og?.images
  const canonical=metadata.alternates?.canonical
  const languages:Record<string,string>={}
  for(const [lang,value] of Object.entries(metadata.alternates?.languages||{})){
    if(value && !Array.isArray(value))languages[lang]=absolute(value)
  }
  const robots=metadata.robots
  return {
    title,description:metadata.description||String(og?.description||title),
    canonical:absolute(canonical && typeof canonical==='object' && 'url' in canonical?canonical.url:canonical||path),
    languages, image:absolute((picture && typeof picture==='object' && 'url' in picture?picture.url:picture) || '/opengraph-image?hero=20261108-01'),
    noindex:typeof robots==='string'?robots.includes('noindex'):robots?.index===false,
    robots:typeof robots==='string'?robots:robots?[robots.index===false?'noindex':'index',robots.follow===false?'nofollow':'follow'].join(', '):undefined,
    ogTitle:typeof og?.title==='string'?og.title:title, ogDescription:og?.description||undefined,ogType:og && 'type' in og ? og.type:'website',
    twitter:metadata.twitter && 'card' in metadata.twitter?metadata.twitter.card:'summary_large_image',
  }
}
export async function pageAt(url:URL):Promise<PageData>{
  const path=pathOf(url)
  const {en,engineering}=route(path)!
  const caseId=caseOf(path)
  const base={path,search:url.search,en,engineering,caseId}
  if(!caseId && matchPage(path)){
    const result=await resolvePage(path,url.search)
    return {...base,content:result.element,meta:normalize(path,result.metadata),redirect:result.redirect,notFound:result.notFound}
  }
  return {...base,meta:homeMeta(en,engineering,caseId)}
}

type Entry = { id:string; back?:string; under?:string; fromCore?:boolean; source?:string }
const pages = new Map<string, View>()
type Position = { x: number; y: number; reading?: ReadingPosition }
const positions = new Map<string, Position>()
const lastRead = new Map<boolean, ReadingPosition>()
let departure: ReadingPosition | undefined
const key = () => Math.random().toString(36).slice(2)
let current:Entry
export function startHistory(view?:View) {
  history.scrollRestoration='manual'
  current={id:key(),fromCore:history.state?.bw?.fromCore}
  history.replaceState({...history.state,bw:current},'')
  if(view) pages.set(current.id,view)
  const save = () => { if(current)positions.set(current.id,{x:scrollX,y:scrollY}) }
  window.addEventListener('scroll',save,{passive:true})
  window.addEventListener('pagehide',save)
}
export function beginVisit(url:URL,push:boolean,isPanel:boolean){
  // Measure on departure, while the old section tree is still visible. No
  // section geometry is measured by the passive scroll listener.
  const source = pages.get(current.id)?.page
  departure = source && !source.caseId && !source.content ? readPosition(source.engineering) : undefined
  positions.set(current.id, {x:scrollX, y:scrollY, reading:departure})
  if(departure) lastRead.set(departure.engineering,departure)
  if(push) {
    const previous = route(location.pathname)
    const destination = route(url.pathname)
    const crossWorld = previous?.engineering !== destination?.engineering &&
      (previous?.scene !== 'portfolio' || destination?.scene !== 'portfolio')
    const sourcePath = crossWorld ? location.pathname + location.search + location.hash : undefined
    const replace=!!current.under
    const back=replace?current.under:current.id
    const fromCore=previous?.scene==='final'
    current={id:key(),back,under:isPanel?back:undefined,fromCore,source:sourcePath}
    // Turning a focused district into a full chapter consumes its transient
    // map entry. Its parent is still the centered Final Core.
    if(replace || (fromCore && !destination?.engineering && history.state?.bwDistrict))history.replaceState({bw:current},'',url)
    else history.pushState({bw:current},'',url)
  } else {
    current=history.state?.bw || {id:key()}
    if(!history.state?.bw)history.replaceState({bw:current},'')
  }
  return current
}
export async function visit(url:URL,entry:Entry):Promise<View>{
  const cached=pages.get(entry.id)
  if(cached)return cached
  const under=entry.under && pages.get(entry.under)
  const view=under ? {...under,panel:panelAt(url)} : {page:await pageAt(url),parent:!!entry.back}
  if (!view.page.redirect) pages.set(entry.id,view)
  // Limit retained React data independently of the browser's own history.
  if(pages.size>30)pages.delete(pages.keys().next().value!)
  return view
}
export function restorePosition(view:View,previous:View|undefined,push:boolean){
  const pos=positions.get(current.id)
  const fragment=location.hash && CSS.escape(location.hash.slice(1))
  const target=fragment ? Array.from(document.querySelectorAll<HTMLElement>('#'+fragment)).find(t=>!t.closest('[hidden]')) : undefined
  // A county is a small SVG path. Keep the controls and selected value in
  // view when opening a regional link or navigating to another county.
  const context=target?.closest('[data-fragment-context]')
  if(context && !view.panel && !previous?.panel && (push || !previous || previous.page.path===view.page.path)) {
    context.scrollIntoView({behavior:'instant'})
    return
  }
  // Back/Forward target their own history entry, even if a more recent
  // visit to the same mode ended somewhere else.
  if(!push && pos) {
    const top = pos.reading && resolvePosition(pos.reading,view.page.engineering)
    window.scrollTo({left:pos.x,top:top ?? pos.y,behavior:'instant'})
    return
  }
  if(view.panel)return
  if(target){
    const details=target.closest('details') || target.querySelector(':scope > details')
    if(details instanceof HTMLDetailsElement)details.open=true
    target.scrollIntoView({behavior:'instant'})
    return
  }
  if(previous && !previous.page.content && !view.page.content && !previous.page.caseId && !view.page.caseId){
    const mode = view.page.engineering
    // Within the shared hero, marquee and books the content stays in place.
    if(departure && (previous.page.engineering !== mode || previous.page.en !== view.page.en)) {
      const top = resolvePosition(lastRead.get(mode) ?? departure,mode)
      if(top !== undefined) window.scrollTo({top,behavior:'instant'})
    }
    return
  }
  window.scrollTo({top:0,behavior:'instant'})
}
export function fromProjects(){
  if(!current.back)return false
  const previous=pages.get(current.back)
  return previous && !previous.page.content && !previous.page.caseId
}
export function returnPage(){history.back()}

export function closeMenu() {
  if (current.under) return history.back()
  // A shared menu URL may be the first entry in this tab.
  const clean = new URL(location.href)
  clean.searchParams.delete('menu')
  history.replaceState({ ...history.state, bw: {id:key()} }, '', clean)
  window.dispatchEvent(new PopStateEvent('popstate', {state:history.state}))
}
