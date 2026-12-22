// From a clean root build, run "npm run test:bai --prefix world".
// Arguments select specific checks. Set WEBKIT=1 to run the preview checks
// in WebKit. All destinations are loopback-only, regardless of BASE_URL.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {existsSync, mkdirSync} from 'node:fs'
import {createServer} from 'node:net'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {setTimeout as delay} from 'node:timers/promises'
import {chromium,webkit} from 'playwright'

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const previewChecks=['introduction','groups','expanded','entry','canvas','map','service','pins','journeys','readouts','selection','safety','gallery','locale','value','programs','workflows','day','reader','showcase']
const offlineChecks=['analytics','index','guide','contact','first-visit','photos','widgets','reactions','ui','ring']
const wk=process.env.WEBKIT==='1'
const available=new Set([...previewChecks,...offlineChecks])
const requested=process.argv.slice(2)
const jobs=requested.length?requested:previewChecks
if(!existsSync('dist/case-studies/b-ai/index.html'))throw Error('Build the site first with npm run build in the repository root.')
for(const name of jobs) {
  if(!available.has(name))throw Error('Choose a test from '+[...available].join(', '))
  if(wk&&['analytics','index'].includes(name))throw Error(name+' requires Chromium')
}
const env={...process.env}
for(const key of ['BASE_URL','PORT','HTML','WEBKIT','CHROME','WK_PATH','PW_EXECUTABLE_PATH'])delete env[key]
const binary=process.env.PW_EXECUTABLE_PATH||(wk?process.env.WK_PATH:process.env.CHROME)
  ||(!wk&&existsSync('/usr/bin/chromium')?'/usr/bin/chromium':(wk?webkit:chromium).executablePath())
if(!existsSync(binary))throw Error('Install Playwright browsers or set PW_EXECUTABLE_PATH.')
if(wk)Object.assign(env,{WEBKIT:'1',WK_PATH:binary})
else env.CHROME=binary
env.PW_EXECUTABLE_PATH=binary
const local=createServer()
local.listen(0,'127.0.0.1')
await once(local,'listening')
const port=String(local.address().port)
await new Promise(r=>local.close(r))
const url='http://127.0.0.1:'+port
const viewer=spawn(process.execPath,['../scripts/preview-bai.mjs','--host','127.0.0.1','--port',port],{stdio:'inherit'})
let active,cancelled=false
function cleanup(){active?.kill();viewer.kill()}
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{cancelled=true;cleanup()})
try{
  let ready=false
  for(let i=0;i<80&&viewer.exitCode===null&&!cancelled;i++){
    try{
      const response=await fetch(url+'/case-studies/b-ai',{signal:AbortSignal.timeout(1500)})
      ready=response.ok&&response.headers.get('x-robots-tag')?.includes('noindex')&&(await response.text()).includes('/preview-guard.js')
      if(ready)break
    }catch{ /* still binding */ }
    await delay(100)
  }
  if(!ready)throw Error('Read-only viewer failed its startup check.')
  let done=0
  for(const name of jobs){
    const settings={...env,PORT:port}
    if(previewChecks.includes(name))settings.BASE_URL=url
    if(env.SHOTS){
      settings.SHOTS=resolve(env.SHOTS,name)
      mkdirSync(settings.SHOTS,{recursive:true})
    }
    if(cancelled||viewer.exitCode!==null)throw Error('Preview stopped.')
    console.log('\nB-AI',name,'·',wk?'WebKit':'Chromium','·',done+1,'/',jobs.length)
    active=spawn(process.execPath,['tests/bai-'+name+'.mjs'],{stdio:'inherit',env:settings,timeout:600_000})
    const [code,signal]=await once(active,'exit')
    active=undefined
    if(code!==0)throw Error(name+' failed ('+(signal||code)+')')
    done++
  }
  console.log('\nB-AI passed',done,'checks')
}finally{cleanup()}
