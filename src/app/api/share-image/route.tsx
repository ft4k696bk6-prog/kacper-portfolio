import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const runtime = 'nodejs'
const W = 1200, H = 630
const root = join(process.cwd(), 'public')
const jpeg = (bytes: Buffer) => 'data:image/jpeg;base64,' + bytes.toString('base64')
const headers = { 'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400' }
type View = 'business' | 'engineering' | 'world'
const brand = (accent:string) => <div style={{display:'flex', alignItems:'center', gap:15, fontSize:20, color:'#f5f5f5'}}>
  <div style={{display:'flex', alignItems:'center', justifyContent:'center', width:44, height:44, border:'1px solid '+accent, borderRadius:12, fontSize:17}}>KB</div>
  <span>bernecki.dev</span>
</div>
function screen(src:string, label:string, left:number, top:number, width:number, height:number, accent:string) {
  return <div style={{position:'absolute', left, top, width, height, display:'flex', flexDirection:'column', border:'1px solid '+accent, borderRadius:15, overflow:'hidden', background:'#15171c', boxShadow:'0 18px 40px #0009'}}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={src} alt="" style={{width:'100%', height:height-39, objectFit:'cover', objectPosition:'top', display:'flex'}}/>
    <div style={{height:39,display:'flex',alignItems:'center',padding:'0 13px',fontSize:15,color:'#f2f5fa'}}>{label}</div>
  </div>
}
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const raw = params.get('view')
  const view:View = raw === 'engineering' || raw === 'world' ? raw : 'business'
  const en = params.get('lang') === 'en'
  const font = await readFile(join(root,'fonts/OpenSans-Regular.ttf'))
  const accent = view === 'business' ? '#c8cbd2' : '#8db7ff'
  const subtitle = view === 'business' ? (en ? 'Digital products for your business' : 'Cyfrowe rozwiązania dla firm') :
    view === 'engineering' ? (en ? 'Real systems. Measured evidence.' : 'Działające systemy. Rzeczywiste dane.') :
      (en ? 'An interactive engineering portfolio' : 'Interaktywne portfolio inżynierskie')
  const imageOptions = { width:W,height:H,fonts:[{name:'Open Sans',data:font,weight:400 as const,style:'normal' as const}],headers }
  if(view === 'world') {
    const core = jpeg(await readFile(join(root,'images/projects/final-core.jpg')))
    return new ImageResponse(
      <div style={{width:W,height:H,display:'flex',position:'relative',background:'#070c17',color:'#f8fbff',fontFamily:'Open Sans',overflow:'hidden'}}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={core} alt="" style={{position:'absolute',left:440,top:0,width:760,height:630,objectFit:'cover',objectPosition:'center'}}/>
        <div style={{position:'absolute',left:0,top:0,width:850,height:630,display:'flex',background:'linear-gradient(90deg, #070c17 0%, #070c17 49%, #070c1700 100%)'}}/>
        <div style={{position:'absolute',left:56,top:42,display:'flex',flexDirection:'column',width:590}}>
          {brand(accent)}
          <div style={{display:'flex',marginTop:77,fontSize:18,letterSpacing:4,color:accent}}>BERNECKI WORLD</div>
          <div style={{display:'flex',flexDirection:'column',fontSize:76,lineHeight:1.04,letterSpacing:-4,marginTop:12}}><span>The Final</span><span>Core</span></div>
          <div style={{display:'flex',fontSize:23,color:'#c4d2ec',lineHeight:1.4,marginTop:24,width:490}}>{subtitle}</div>
          <div style={{display:'flex',gap:15,marginTop:26,color:'#a8c9ff',fontSize:19}}>{en?'8 modules · 6 districts · 4 failure scenarios':'8 modułów · 6 dzielnic · 4 scenariusze awarii'}</div>
        </div>
        <div style={{position:'absolute',left:56,bottom:37,display:'flex',fontSize:17,letterSpacing:2,color:'#8ca2c8'}}>SYSTEMS UNITED / EXPERIENCE</div>
      </div>,imageOptions)
  }
  const [crm,star,card] = await Promise.all([
    readFile(join(root,'images/projects/bcrm-admin-dashboard.jpg')).then(jpeg),
    readFile(join(root,'images/projects/starcars-live-current.jpg')).then(jpeg),
    readFile(join(root,'images/projects/cardevo-coffee-wallet.jpg')).then(jpeg),
  ])
  const engineering = view === 'engineering'
  return new ImageResponse(
    <div style={{width:W,height:H,display:'flex',position:'relative',overflow:'hidden',background:engineering?'#08101f':'#0b0c0e',fontFamily:'Open Sans',color:'#f9fafc'}}>
      <div style={{position:'absolute',left:610,top:0,width:590,height:630,display:'flex',background:engineering?'radial-gradient(circle at 62% 40%, #254e93 0%, #0c1930 56%, #08101f 100%)':'radial-gradient(circle at 60% 40%, #42444d 0%, #1a1b20 53%, #0b0c0e 100%)'}}/>
      <div style={{position:'absolute',left:56,top:42,right:56,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        {brand(accent)}
        <span style={{fontSize:16,letterSpacing:4,color:accent}}>{engineering?'ENGINEERING':'BUSINESS'}</span>
      </div>
      <div style={{position:'absolute',top:106,left:56,right:56,height:1,display:'flex',background:'#ffffff26'}}/>
      <div style={{position:'absolute',left:56,top:158,width:570,display:'flex',flexDirection:'column'}}>
        <div style={{display:'flex',fontSize:17,letterSpacing:2,color:accent,marginBottom:19}}>KACPER BERNECKI</div>
        <div style={{display:'flex',flexDirection:'column',fontSize:engineering?52:67,lineHeight:1.1,letterSpacing:-2.3}}>
          {engineering?<><span>AI & Systems</span><span>Implementation</span><span>Engineer</span></>:<><span>{en?'Websites. CRM.':'Strony. CRM.'}</span><span>{en?'AI. Automation.':'AI. Automatyzacja.'}</span></>}
        </div>
        <div style={{display:'flex',width:490,fontSize:21,color:'#c2c8d3',lineHeight:1.4,marginTop:22}}>{subtitle}</div>
        {engineering?<div style={{display:'flex',gap:22,marginTop:24}}>
          <div style={{display:'flex',flexDirection:'column'}}><span style={{fontSize:37,color:accent}}>{en?'4,494':'4 494'}</span><span style={{fontSize:15,color:'#c8d3e7'}}>{en?'production leads':'leady na produkcji'}</span></div>
          <div style={{display:'flex',flexDirection:'column'}}><span style={{fontSize:37,color:accent}}>{en?'51,697':'51 697'}</span><span style={{fontSize:15,color:'#c8d3e7'}}>{en?'history entries':'wpisów historii'}</span></div>
        </div>:<div style={{display:'flex',marginTop:30,padding:'12px 19px',border:'1px solid #ffffff50',borderRadius:9,alignSelf:'flex-start',fontSize:17,color:'#e6e9ef'}}>{en?'From idea to implementation':'Od pomysłu do wdrożenia'}</div>}
      </div>
      {screen(star,'StarCars',682,156,445,252,'#ffffff3b')}
      {screen(card,'Cardevo / Wallet',952,282,190,255,'#ffffff3b')}
      {screen(crm,'B-CRM / Operations',636,337,432,237,engineering?'#7295d8':'#ffffff65')}
      <div style={{position:'absolute',left:56,bottom:36,display:'flex',fontSize:16,letterSpacing:1.5,color:'#929dad'}}>{engineering?'API / AI / AUTOMATION':'WEB / CRM / AI / MARKETING'}</div>
    </div>,imageOptions)
}
