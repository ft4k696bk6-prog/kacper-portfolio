// Standalone, read-only viewer for the static portfolio build. No endpoint proxy.
import { createReadStream } from 'node:fs'
import { readFile, realpath, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
const flag=name=>{ const i=process.argv.indexOf(name);return i===-1?undefined:process.argv[i+1] }
const port=Number(flag('--port')||3000)
const host=flag('--host')||'127.0.0.1'
const root=await realpath(fileURLToPath(new URL('../world/dist/',import.meta.url)))
if(!Number.isInteger(port)||port<1||port>65535) throw new Error('Invalid port')
const mimes={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.mjs':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.avif':'image/avif','.ico':'image/x-icon','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.otf':'font/otf','.vtt':'text/vtt','.mp4':'video/mp4','.webm':'video/webm','.pdf':'application/pdf','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.bin':'application/octet-stream','.txt':'text/plain','.csv':'text/csv','.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','.mp3':'audio/mpeg','.wav':'audio/wav','.wasm':'application/wasm'}
const title='noindex, nofollow, noarchive, nosnippet, noimageindex'
const guard=String.raw`
// The portfolio replaces head tags during in-page navigation. The viewer stays
// private on every route, including after a client-side language switch.
function keepPreviewPrivate(){
  let robots=document.head.querySelector('meta[name=robots]')
  if(!robots){
    robots=document.createElement('meta')
    robots.name='robots'
    document.head.append(robots)
  }
  for(const tag of document.head.querySelectorAll('meta[name=robots],meta[name=googlebot],meta[name=bingbot]')){
    if(tag.content!=='${title}')tag.content='${title}'
  }
}
keepPreviewPrivate()
document.documentElement.dataset.baiPreview="true"
new MutationObserver(keepPreviewPrivate).observe(document.head,{
  childList:true,subtree:true,attributes:true,attributeFilter:['name','content']
})
try {
  localStorage.setItem('site-cookie-consent','rejected')
  localStorage.removeItem('analytics-consent')
} catch {}
function previewOnly(e) {
  if(e){ e.preventDefault(); e.stopImmediatePropagation() }
  let box=document.getElementById('bai-offline-info')
  if(!box){
    box=document.createElement('aside')
    box.id='bai-offline-info'
    box.setAttribute('role','status')
    box.style.cssText='position:fixed;z-index:2147483640;left:50%;bottom:16px;transform:translateX(-50%);background:#1b1e2d;border:1px solid #fafaff30;color:#fff;box-shadow:0 6px 24px #0006;padding:14px 20px;font:15px/1.5 Geist,Arial,sans-serif;border-radius:20px;max-width:435px;width:calc(100% - 32px)'
    document.body.appendChild(box)
  }
  box.textContent=document.documentElement.lang==='en'?'Private preview. Forms and connected services are offline. Explore the examples on the project page.':'Podgląd prywatny. Formularze i zewnętrzne usługi są wyłączone. Przykłady działają na stronie projektu.'
  clearTimeout(previewOnly.dismiss)
  previewOnly.dismiss=setTimeout(()=>box.remove(),5600)
}
document.addEventListener('submit',e=>{ if(!e.target.closest('[data-local],.ba-composer,.ba-command,.ba-editor,.ba-layouts')) previewOnly(e) },true)
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href]')
  if(link&&['tel:','mailto:','sms:'].includes(link.protocol))previewOnly(e)
},true)
const localFetch=window.fetch.bind(window)
window.fetch=(i,o)=>{
  const u=new URL(typeof i==='string'?i:i.url||i,location.href)
  const m=String(o?.method||i?.method||'GET').toUpperCase()
  if(u.origin!==location.origin||!['GET','HEAD'].includes(m)||/^\/(api|_vercel|_next|cdn-cgi)(\/|$)/.test(u.pathname)){
    return Promise.resolve(new Response('{"error":"private-preview"}',{status:403,headers:{'content-type':'application/json'}}))
  }
  return localFetch(i,o)
}
`
const http=createServer(async(req,res)=>{
  const head=req.method==='HEAD'
  const finish=(status,bin,type='text/plain; charset=utf-8')=>{
    let body=Buffer.isBuffer(bin)?bin:Buffer.from(bin)
    res.setHeader('Content-Type',type)
    if(/\bgzip\b/.test(req.headers['accept-encoding']||'')&&body.length>1024){
      body=gzipSync(body,{level:5});res.setHeader('Content-Encoding','gzip');res.setHeader('Vary','Accept-Encoding')
    }
    res.setHeader('Content-Length',body.length)
    res.writeHead(status); res.end(head?undefined:body)
  }
  res.setHeader('X-Robots-Tag',title)
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('Permissions-Policy','geolocation=(), microphone=(), camera=(), payment=()')
  res.setHeader('Content-Security-Policy',"default-src 'self'; base-uri 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; frame-src 'none'; img-src 'self' blob: data:; connect-src 'self' blob:; worker-src 'self' blob:; font-src 'self' data:; media-src 'self' blob:; object-src 'none'; form-action 'none'")
  if (!['GET','HEAD'].includes(req.method)) {res.setHeader('Allow','GET, HEAD');return finish(405,'Read-only preview')}
  try{
    const path=decodeURIComponent(new URL(req.url,'http://preview.local').pathname)
    if(path==='/robots.txt') return finish(200,'User-agent: *\nDisallow: /\n')
    if(path==='/preview-guard.js') return finish(200,guard,'text/javascript; charset=utf-8')
    if(/^\/(?:api|_next|_vercel|sitemap|\.|cdn-cgi)/i.test(path)||path.includes('\\')||path.includes('\0')||path.split('/').some(p=>p.startsWith('.')))return finish(404,'Private preview')
    const target=resolve(root,'.'+path)
    if(target!==root&&!target.startsWith(root+sep))return finish(404,'Unavailable')
    const file=await realpath((await stat(target)).isDirectory()?resolve(target,'index.html'):target)
    const ext=extname(file).toLowerCase(),mime=mimes[ext]
    if(!mime||!file.startsWith(root+sep))return finish(404,'Unavailable')
    if(ext==='.html'){
      const html=(await readFile(file,'utf8')).replace(/<meta[^>]+name=["'](?:googlebot|bingbot|robots)["'][^>]*>/gi,'')
        .replace('</head>',`<meta name="robots" content="${title}"><script src="/preview-guard.js"></script></head>`)
      return finish(200,html,'text/html; charset=utf-8')
    }
    if(['.json','.css','.js','.svg','.txt','.mjs','.csv'].includes(ext))return finish(200,await readFile(file),mime+'; charset=utf-8')
    const {size}=await stat(file)
    let start=0,end=size-1,status=200
    res.setHeader('Content-Type',mime)
    res.setHeader('Accept-Ranges','bytes')
    if(req.headers.range){
      const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
      if(!m||(!m[1]&&!m[2]))return finish(416,'Invalid range')
      start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]))
      if(m[1]&&m[2])end=Math.min(end,Number(m[2]))
      if(start>end||start>=size){res.setHeader('Content-Range','bytes */'+size);return finish(416,'Invalid range')}
      res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`);status=206
    }
    res.setHeader('Content-Length',end-start+1)
    res.writeHead(status)
    if(head)return res.end()
    const stream=createReadStream(file,{start,end})
    res.on('close',()=>stream.destroy())
    stream.on('error',()=>res.destroy())
    stream.pipe(res)
  }catch{if(!res.headersSent)finish(404,'Unavailable');else res.destroy()}
})
http.listen(port,host,()=>console.log('Private read-only portfolio preview, port',port))
