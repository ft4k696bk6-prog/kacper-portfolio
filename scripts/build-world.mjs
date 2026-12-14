// Bundle the approved front end using the same guide, price and API sources as Next.
// Next prefers the top-level app/ directory over src/app. Only the server routes
// belong there. Every public page is rendered by world/pages.mjs and hydrated in-place.
import { execFileSync } from 'node:child_process'
import { cp, mkdir, readdir, rm, copyFile, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
process.chdir(root)
const world = resolve('world')
const run = (command, args) => execFileSync(command, args, {cwd:world, stdio:'inherit'})
const generated = path => path.startsWith('assets/') || path === 'assets' ||
  ['index.html','pass.html','robots.txt','sitemap.xml'].includes(path) || path.endsWith('/index.html')

await rm('world/business/src', {recursive:true, force:true})
// The generated frontend mirror is also visible to Vitest after a local build.
// Keep source tests at their original paths, relative to the repository docs.
await cp('src', 'world/business/src', {recursive:true, filter: path => !/\.test\.tsx?$/.test(path)})
await rm('world/public', {recursive:true, force:true})
await cp('public', 'world/public', {
  recursive:true,
  filter: file => !generated(relative('public',file)),
})
await mkdir('app',{recursive:true})
await rm('app/api', {recursive:true, force:true})
await cp('src/app/api', 'app/api', {recursive:true, filter: path => !path.endsWith('.test.ts')})
for (const name of ['apple-icon.tsx','icon.tsx','opengraph-image.tsx']) {
  await copyFile(join('src/app',name),join('app',name))
}
run('npm',['ci','--include=dev','--prefer-offline','--no-audit','--no-fund'])
run('npm',['run','build'])
run(process.execPath,['tests/catalogue.mjs'])
// Only replace files produced by this builder. Resources like /cardevo/luma.webp
// and generated pages like /cardevo/index.html share the same directory.
const manifest='world/.cache/output.json'
const previous=await readFile(manifest,'utf8').then(JSON.parse).catch(err=>{
  if(err.code!=='ENOENT')throw err
  return []
})
const outputs=(await readdir('world/dist',{recursive:true,withFileTypes:true}))
  .filter(entry=>entry.isFile()).map(entry=>relative('world/dist',join(entry.parentPath,entry.name))).filter(generated)
const redirects = []
for(const path of outputs.filter(file=>file.endsWith('/index.html'))){
  const html=await readFile(join('world/dist',path),'utf8')
  const refresh=html.match(/<meta http-equiv="refresh" content="0;url=([^"]+)">/)
  if(!refresh)continue
  const destination=refresh[1].replaceAll('&amp;','&')
  if(!/^\/(?!\/)/.test(destination))throw new Error('Unexpected redirect: '+path)
  redirects.push({source:'/'+path.slice(0,-'/index.html'.length),destination,permanent:true})
}
const skip=new Set(redirects.map(({source})=>source.slice(1)+'/index.html'))
const current=new Set(outputs.filter(path=>!skip.has(path)))
for(const path of previous){
  if(generated(path) && !path.includes('..') && !current.has(path))await rm(join('public',path),{force:true})
}
for(const path of current){
  await mkdir(dirname(join('public',path)),{recursive:true})
  await copyFile(join('world/dist',path),join('public',path))
}
await mkdir('world/.cache',{recursive:true})
await writeFile(manifest, JSON.stringify([...current]))
await writeFile('world/.cache/redirects.json',JSON.stringify(redirects))
