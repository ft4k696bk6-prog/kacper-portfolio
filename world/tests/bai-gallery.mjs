// Check the local Evil Charts registry in the real interactive viewport.
import {chromium,webkit} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const base='http://127.0.0.1:'+(process.env.PORT||'3111'),dir=process.env.SHOTS
if(dir)mkdirSync(dir,{recursive:true})
const browser=await (process.env.WEBKIT==='1'?webkit:chromium).launch({executablePath:process.env.PW_EXECUTABLE_PATH||undefined})
const reports=[]
async function run(width,en){
  const issues=[],network=[],warnings=[],p=await browser.newPage({viewport:{width,height:width<360?690:width<=700?844:900},isMobile:width<=700,
    hasTouch:width<=700,reducedMotion:process.env.MOTION?'no-preference':'reduce',locale:en?'en-GB':'pl-PL'})
  p.setDefaultTimeout(7500)
  const here=(en?'en-':'pl-')+width,log=[],entries=new Set()
  let page=1
  p.on('pageerror',err=>issues.push([page,err.message.slice(0,200)]))
  p.on('console',m=>{if(m.type()==='error')issues.push([page,m.text().slice(0,190)])
    else if(m.type()==='warning')warnings.push([page,m.text().slice(0,165)])})
  await p.route('**/*',r=>{
    const u=new URL(r.request().url())
    if(u.origin!==base||r.request().method()!=='GET'||u.pathname.startsWith('/api/')){network.push([page,u.hostname+u.pathname]);return r.abort()}
    return r.continue()
  })
  const test=k=>p.getByTestId(k).first(), el=s=>p.locator(s).first()
  await p.goto(base+(en?'/en':'')+(process.env.APP?'/b-ai/':'/case-studies/b-ai')+'#panel',{waitUntil:'domcontentloaded'})
  await el('.day[data-hydrated=true]').waitFor({state:'attached'})
  await test('open-gallery').click();await test('gallery').waitFor()
  assert.doesNotMatch(await el('.ba-registry').innerText(),/Evil Charts|ECharts|Recharts/i)
  assert.match(await el('.ba-ga-signature').innerText(),/245/)
  for(;page<=41;page++){
    await p.waitForFunction(()=>!document.querySelector('.ba-ga-grid .ba-plot-load'),undefined,{timeout:8500})
    await p.waitForTimeout(process.env.FAST?135:390)
    const result=await p.evaluate(()=>{
      const view=document.querySelector('.ba-registry')
      return {delta:view.scrollWidth-view.clientWidth,items:[...view.querySelectorAll('.ba-ga-preview')].map(n=>{
        const isRendered=[...n.querySelectorAll('.ba-live canvas, .ba-live svg')].some(s=>{
          const rect=s.getBoundingClientRect()
          return rect.width>40&&rect.height>18
        })
        return [n.querySelector('.ba-engine')?.dataset.design,isRendered,n.querySelector('button').disabled,
          !!n.querySelector('.ba-plot-error'),n.querySelector('.ba-ga-drawing').clientHeight]
      })}
    })
    log.push(result)
    if(result.delta>1)issues.push([page,'width',result.delta])
    for(const [id,live,loading,error] of result.items){
      entries.add(id)
      if(!id||(!live&&!loading)||error)issues.push([page,'render',id])
    }
    if(dir&&(!process.env.FAST||page===1||issues.some(i=>i[0]===page)))await p.screenshot({path:dir+'/'+here+'-gallery-'+String(page).padStart(2,'0')+'.png'})
    if(await test('next-designs').isDisabled())break
    await test('next-designs').click()
  }
  if(entries.size!==245)issues.push([page,'unique variants',entries.size])
  const report={here,ready:log.flatMap(it=>it.items).filter(i=>!i[2]).length,entries:entries.size,issues,network,warnings,log}
  if(dir)writeFileSync(dir+'/'+here+'.json',JSON.stringify(report))
  console.log(here,report.entries,report.ready,'issues',issues.length,issues.slice(0,3),'net',network.length,'warnings',warnings.length)
  reports.push(report)
  await p.close()
}
try{
  for(const w of (process.env.WIDTHS||'1440,390').split(',').map(Number)){
    await run(w,!!process.env.EN)
  }
  for(const r of reports){assert.deepEqual(r.issues,[]);assert.deepEqual(r.network,[])}
}finally{await browser.close()}
