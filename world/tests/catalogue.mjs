import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { strict as assert } from 'node:assert'

const base='https://bernecki.dev'
const read=path=>readFileSync(join('dist',path),'utf8')
const at=link=>new URL(link.replaceAll('&amp;','&'),base)
const local=path=>existsSync(join('dist',path,'index.html'))||existsSync(join('dist',path))
const docs=readdirSync('dist',{recursive:true}).filter(file=>file.endsWith('index.html'))
let count=0
const seen=new Set()
for (const file of docs) {
  const page=read(file)
  if(!page.includes('data-scene="portfolio"'))continue
  count++
  assert.equal((page.match(/<h1(?: |>|\n)/g)||[]).length,1,file)
  for(const name of ['<title>', 'name="description"', 'rel="canonical"', 'property="og:title"', 'property="og:description"']){
    assert.equal(page.split(name).length,2,file+' '+name)
  }
  for(const [_,item] of page.matchAll(/<(?:a|img|link) [^>]*?(?:href|src)="(\/[^"]*|https:\/\/bernecki\.dev\/[^"]*)"/g)){
    if(seen.has(item))continue
    seen.add(item)
    const {pathname,origin}=at(item)
    if(origin===base && !pathname.startsWith('/api/'))assert(local(decodeURIComponent(pathname)),file+' missing '+pathname)
  }
}
for (const [file,lang,href] of [
  ['engineering/index.html','PL','/kacper-bernecki-cv-pl.pdf'],
  ['en/engineering/index.html','EN','/kacper-bernecki-cv.pdf'],
]) {
  const downloads=read(file).match(/<a [^>]*href="\/kacper-bernecki-cv[^"]*\.pdf"[^>]*>/g) ?? []
  assert.equal(downloads.length,3,file+' CV links in hero, profile and footer')
  for (const link of downloads) {
    assert(link.includes('href="'+href+'"'),file+' wrong CV language')
    assert(link.includes('download="Kacper-Bernecki-CV-'+lang+'.pdf"'),file+' wrong CV filename')
  }
}
const urls=Array.from(read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1])
assert.equal(new Set(urls).size, urls.length)
for(const href of urls){
  const u=at(href)
  assert.equal(u.origin,base)
  const html=read(join(decodeURIComponent(u.pathname),'index.html'))
  assert(!html.includes('http-equiv="refresh"')&&!html.includes('name="robots" content="noindex'),href)
  assert(html.includes('rel="canonical" href="'+href+'"'),href)
}
assert(read('robots.txt').includes('Sitemap: '+base+'/sitemap.xml'))
console.log(count,'prerendered portfolio pages,',urls.length,'sitemap URLs,',seen.size,'internal resources')
