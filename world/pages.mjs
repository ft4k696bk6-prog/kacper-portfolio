import { projects as records } from './src/museum/registry.ts'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { scenes, shareImageMeta, shareLocales } from './src/routes.ts'
import { chapterMeta } from './src/perspective/chapters.ts'
const rootPage = await readFile('dist/index.html', 'utf8')
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const catalogue =
  '<section><h2>Engineering Museum</h2>' +
  records
    .map(
      (p) =>
        '<article><a href="/engineering/technical/?project=' +
        p.id +
        '">' +
        escape(p.name.split('~')[0]) +
        '</a><p>' +
        escape(p.problem.split('~')[0]) +
        '</p></article>',
    )
    .join('') +
  '</section>'
// Render the same component as the client so direct requests work without JS.
// Preserve the original Final Core URL above, now that / is the Business view.
import { createElement, Suspense } from 'react'
import { renderToString } from 'react-dom/server'
import Portfolio, {pageAt, allPaths, sitemap, homeMeta, Bai, businessEntry} from './.ssr/site.js'
import { portfolioIntro } from './src/perspective/bootstrap.ts'
import { caseSlugs } from './src/engineering/projects.ts'
import { rm } from 'node:fs/promises'
const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'))
const portfolioEntry = manifest['src/perspective/Portfolio.tsx']
function styleLinks(...entries){
  const sheets=new Set()
  function visitChunk(item){
    if(!item||sheets.has(item))return
    sheets.add(item)
    for(const name of item.imports||[])visitChunk(manifest[name])
  }
  entries.forEach(visitChunk)
  return Array.from(new Set([...sheets].flatMap(item=>item.css||[])))
    .filter(file=>!rootPage.includes('href="/'+file+'"'))
    .map(file=>'<link rel="stylesheet" href="/'+file+'">').join('')
}
const baiEntry=manifest['src/bai/App.tsx']
const origin='https://bernecki.dev'
const xml=s=>escape(String(s)).replaceAll('"','&quot;')
const url=s=>new URL(s,origin).href
const alternates=(languages,tag)=>Object.entries(languages||{}).map(([lang,href])=>
  '<'+tag+' rel="alternate" hreflang="'+xml(lang)+'" href="'+xml(href)+'"/>').join('')
const localeTags=(language,languages)=>[
  '<meta property="og:site_name" content="bernecki.dev"/>',
  ...shareLocales(language,languages).map(value=>'<meta property="og:locale:alternate" content="'+xml(value)+'"/>'),
].join('\n')
const redirects={}
const entries=await sitemap()
const seo=new Map(entries.map(e=>[new URL(e.url).pathname,e]))
const paths=['/','/engineering/','/en/','/en/engineering/']
for(const en of [false,true])for(const slug of ['',...caseSlugs]){
  const meta=homeMeta(en,true,slug)
  const path=new URL(meta.canonical).pathname
  if(slug) paths.push(path)
  seo.set(path,{url:meta.canonical,alternates:{languages:meta.languages}})
}
import { chapterGuide } from './src/perspective/chapterGuide.ts'
const schemaScript=data=>'<script data-chapter type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>'
const templateHTML=rootPage.replace(/<noscript>[\s\S]*?<\/noscript>/,'')
  .replace(/<title>.*?<\/title>/,'').replace(/<meta (name="description"|property="og:.*?"|name="twitter:.*?").*?>/g,'')
  .replace(/<script type="application\/ld\+json">.*?<\/script>/,'')
  .replace('href="/mark.svg"','href="/favicon.svg"')
for(const path of [...paths,...await allPaths()]){
  const address=new URL(path,origin)
  const page=await pageAt(address)
  if(page.notFound)throw Error('Missing page '+path)
  const folder='dist'+path.replace(/\/$/,'')
  await mkdir(folder,{recursive:true})
  if(page.redirect){
    redirects[path]=page.redirect
    const dest=xml(page.redirect)
    await writeFile(folder+'/index.html','<!doctype html><meta charset="utf-8"><link rel="canonical" href="'+url(dest)+'"><meta http-equiv="refresh" content="0;url='+dest+'"><a href="'+dest+'">Bernecki.dev</a>')
    continue
  }
  const {meta,en,engineering}=page
  const language=path.startsWith('/uk')?'uk':en?'en':'pl'
  const home=paths.slice(0,4).includes(path)
  const entry=businessEntry(path)
  if(entry&&!manifest[entry])throw Error('Missing client chunk for '+entry)
  const css=styleLinks(portfolioEntry, manifest[entry])
  if(meta.noindex)seo.delete(path)
  const original=seo.get(path.replace(/\/$/,'')||'/')
  const languages={...original?.alternates?.languages,...meta.languages}
  const markup=renderToString(createElement(Suspense, null, createElement(Portfolio,{engineering,en,view:{page}})))
  if(markup.includes('<!--$!'))throw Error(path+' '+markup.slice(0,420))
  const metaHTML=[
    '<title>'+xml(meta.title)+'</title>',
    '<link rel="canonical" href="'+xml(meta.canonical)+'"/>',
    alternates(languages,'link'),
    localeTags(language,languages),
    '<meta name="description" content="'+xml(meta.description)+'"/>',
    meta.robots?'<meta name="robots" content="'+xml(meta.robots)+'"/>':'',
    ...Object.entries({title:meta.ogTitle||meta.title,type:meta.ogType||'website',description:meta.ogDescription||meta.description,url:meta.canonical,image:url(meta.image),...shareImageMeta(meta.image),locale:language==='uk'?'uk_UA':en?'en_US':'pl_PL'}).map(([k,v])=>'<meta property="og:'+k+'" content="'+xml(v)+'"/>'),
    ...Object.entries({card:meta.twitter||'summary_large_image',title:meta.title,description:meta.description,image:url(meta.image)}).map(([k,v])=>'<meta name="twitter:'+k+'" content="'+xml(v)+'"/>'),
    /^(?:\/en)?\/case-studies\/b-ai$/.test(path) ? ['latin', 'latin-ext'].map(part =>
      '<link rel="preload" href="/fonts/geist-'+part+'.woff2" as="font" type="font/woff2" crossorigin>').join('') : '',
    home?'<script>'+portfolioIntro+'</script>':'',
    css,'<link rel="modulepreload" href="/'+portfolioEntry.file+'">',
  ].join('\n')
  const output=templateHTML.replace('<html lang="pl">','<html lang="'+language+'" data-scene="portfolio">')
    .replace('</head>',()=>metaHTML+'</head>').replace('<div id="root"></div>',()=>'<div id="root">'+markup+'</div>')
  await writeFile(folder+'/index.html',output)
}
for (const [key, scene] of Object.entries(scenes)) {
  if (scene === 'portfolio') continue
  const en = key.startsWith('en/')
  const meta = chapterMeta(scene, en)
  const {title,description,image,canonical,path,schema}=meta
  const folder=key.endsWith('.html')?'dist':'dist/'+key
  await mkdir(folder,{recursive:true})
  const file=folder+'/'+(key.endsWith('.html')?key:'index.html')
  const listing=scene==='museum'?'<noscript>'+catalogue+'</noscript>':''
  const bai = scene === 'bai'
  const contents = bai
    ? renderToString(createElement(Suspense, null, createElement(Bai,{en})))
    : chapterGuide(meta)+listing
  if(contents.includes('<!--$!'))throw Error(path+' '+contents.slice(0,420))
  const chapter=templateHTML.replace('href="/favicon.svg"', bai ? 'href="/bai/orbit.svg"' : 'href="/mark.svg"')
    .replace('<html lang="pl">','<html lang="'+(en?'en':'pl')+'"'+(bai?' data-scene="bai"':'')+'>')
    .replace('</head>',()=>[
      '<title>'+xml(title)+'</title>',
      '<link rel="canonical" href="'+canonical+'"/>',
      alternates(meta.languages,'link'),
      localeTags(en?'en':'pl',meta.languages),
      '<meta name="description" content="'+xml(description)+'"/>',
      ...Object.entries({title,description,image,...shareImageMeta(image),url:canonical,type:'website',locale:en?'en_US':'pl_PL'}).map(
        ([k,v])=>'<meta property="og:'+k+'" content="'+xml(v)+'"/>'),
      ...Object.entries({card:'summary_large_image',title,description,image}).map(
        ([k,v])=>'<meta name="twitter:'+k+'" content="'+xml(v)+'"/>'),
      schemaScript(schema),
      bai ? styleLinks(baiEntry)+'<link rel="modulepreload" href="/'+baiEntry.file+'">' : '',
      '</head>',
    ].join('\n'))
    .replace('<div id="root"></div>',()=>'<div id="root">'+contents+'</div>')
  await writeFile(file,chapter)
  seo.set(path,{url:canonical,alternates:{languages:meta.languages}})
}
const siteMapXml=Array.from(seo.values()).map(({url,lastModified,alternates:alts,changeFrequency,priority})=>
  '<url><loc>'+xml(url)+'</loc>'+(lastModified?'<lastmod>'+new Date(lastModified).toISOString()+'</lastmod>':'')+
  (changeFrequency?'<changefreq>'+changeFrequency+'</changefreq>':'')+
  (priority===undefined?'':'<priority>'+priority+'</priority>')+alternates(alts?.languages,'xhtml:link')+'</url>').join('\n')
await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+siteMapXml+'\n</urlset>')
await writeFile('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: https://bernecki.dev/sitemap.xml\n')
console.log('Sitemap',seo.size,'Redirects',redirects)
await rm('dist/.vite', {recursive:true})
