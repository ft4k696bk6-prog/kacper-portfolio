import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'

export const runtime = 'nodejs'
const W = 1200, H = 630
const jpeg = (bytes: Buffer) => 'data:image/jpeg;base64,' + bytes.toString('base64')
const headers = { 'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400' }
type View = 'business' | 'engineering' | 'world'
const brand = (accent:string) => <div style={{display:'flex', alignItems:'center', gap:15, fontSize:20, color:'#f5f5f5'}}>
  <div style={{display:'flex', alignItems:'center', justifyContent:'center', width:44, height:44, border:'1px solid '+accent, borderRadius:12, fontSize:17}}>KB</div>
  <span>bernecki.dev</span>
</div>
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const raw = params.get('view')
  const view:View = raw === 'engineering' || raw === 'world' ? raw : 'business'
  const en = params.get('lang') === 'en'
  // Keep complete file paths at each read so Next traces only the three required assets.
  const font = await readFile(join(process.cwd(), 'public/fonts/OpenSans-Regular.ttf'))
  const imageOptions = { width:W,height:H,fonts:[{name:'Open Sans',data:font,weight:400 as const,style:'normal' as const}],headers }
  if(view === 'world') {
    const accent = '#8db7ff'
    const subtitle = en ? 'An interactive engineering portfolio' : 'Interaktywne portfolio inżynierskie'
    const core = jpeg(await readFile(join(process.cwd(), 'public/images/projects/final-core.jpg')))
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

  const portrait = await readFile(join(process.cwd(), 'public/images/profile-3-cutout.png'))
  const engineering = view === 'engineering'
  const accent = engineering ? '#85afff' : '#e5c586'
  const heading = engineering
    ? ['AI & Systems', 'Implementation', 'Engineer']
    : en ? ['From idea', 'to business.'] : ['Od pomysłu', 'do biznesu.']
  const signature = engineering
    ? en ? 'API integrations and automation' : 'Integracje API i automatyzacje'
    : en ? 'Websites, CRM and advertising' : 'Strony WWW, CRM i reklamy'
  const size = engineering ? 79 : 99
  const leading = engineering ? 87 : 110
  const background = engineering
    ? 'radial-gradient(circle at 79% 48%, #284c83 0%, #101c32 30%, #080e19 58%)'
    : 'radial-gradient(circle at 79% 48%, #5b4b37 0%, #211e19 30%, #0c0c0c 58%)'

  const card = new ImageResponse(
    <div style={{ width: W, height: H, display: 'flex', position: 'relative', background, color: '#f9fafc', fontFamily: 'Open Sans', overflow: 'hidden' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={'data:image/png;base64,' + portrait.toString('base64')} alt="" style={{ position: 'absolute', left: 682, top: 16, width: 526, height: 658 }} />
      <div style={{ position: 'absolute', left: 62, top: 55, display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 58, height: 58, border: '2px solid ' + accent, borderRadius: 13, fontSize: 24, color: accent }}>KB</div>
        <div style={{ fontSize: 27, letterSpacing: 4 }}>KACPER BERNECKI</div>
      </div>
      {/* Satori lays out fragments as one row. Give each line its own box. */}
      {heading.map((line, index) => {
        const color = index === 0 ? '#f9fafc' : accent
        return (
          <div key={line} style={{
            display: 'flex', position: 'absolute', left: 58, top: (engineering ? 165 : 186) + index * leading,
            width: 650, height: leading, alignItems: 'center', whiteSpace: 'nowrap',
            fontSize: size, letterSpacing: -size * 0.028, color, WebkitTextStroke: '2px ' + color,
          }}>{line}</div>
        )
      })}
      <div style={{ position: 'absolute', left: 62, top: 460, display: 'flex', fontSize: 34, color: '#d9dde6' }}>{signature}</div>
      <div style={{ position: 'absolute', left: 62, bottom: 46, display: 'flex', fontSize: 24, color: accent }}>{engineering ? 'bernecki.dev/engineering' : 'bernecki.dev'}</div>
    </div>, imageOptions)

  // Keep the portrait light enough for messaging apps and preserve sharp letter edges.
  const bytes = await sharp(await card.arrayBuffer())
    .jpeg({ quality: 90, chromaSubsampling: '4:4:4' })
    .toBuffer()
  return new Response(new Uint8Array(bytes), { headers: { ...headers, 'Content-Type': 'image/jpeg' } })
}
