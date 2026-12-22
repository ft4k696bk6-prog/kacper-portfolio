// Sweep two curved sheets through a strip of light. Each sample across the
// sheet shares a cubic centreline, but the normal, width and sheen twist.
const brass = [[117,65,21],[239,172,78],[255,217,141],[255,247,218]]
const cobalt = [[6,30,129],[12,77,255],[59,152,255],[190,230,255]]
const {sin, cos, PI, min, max, exp} = Math
const bell = (v:number) => exp(-v*v)
const specks = Array.from({length:92}, (_,i) => [
  (i*.618034)%1, (i*.73521)%1, (i*.34683)%1, (i*.67525)%1
])

export function lightField(canvas:HTMLCanvasElement) {
  const context = canvas.getContext('2d')
  if (!context) return
  const ctx = context
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const slow = (navigator.hardwareConcurrency || 8) <= 4
  let w=0, h=0, x=0, y=0, targetX=0, targetY=0
  let frame=0, last=0, phase=0, from=0, mode=-1, mix=0, start=0
  let active=true
  let delayed=0, economical=slow
  let previous=0, pressure=0, staticField=false
  function draw(t:number) {
    ctx.clearRect(0,0,w,h)
    const mobile = w/h < .87
    const light = brass.map((base,i) => base.map((value,j) =>
      Math.round(value + (cobalt[i][j]-value)*mix)).join(','))

    const travel = media.matches ? 0 : min(1.3,scrollY/innerHeight)
    const sway = .07*sin(.65*t)+.028*x
    const level = (mobile ? .46 : .49) + .022*y - travel*.072
    const climb = .105*cos(t*.46) + .023*x

    const tones = light.map(color => 'rgb('+color+')')
    for(let sheet=0;sheet<2;sheet++) {
      const back = sheet===0
      const angle = back ? t*.37 + 1.65 : t*.52
      const pulse = sin(angle)
      const lean = cos(angle*.66)
      const scale = mobile ? .69 : 1
      // Surface cross section. The strip narrows and turns over near its crests.
      function edge(v:number,reverse=false){
        const fold = sin(PI*v)
        const a = level + scale*(back ? .27-.31*v-.14*pulse : -.15+.37*v+.12*lean)
        const b = level + scale*(back ? -.34+.47*v+.12*lean : .23-.23*v+.11*pulse)
        const c = level + scale*(back ? .10+.15*v-.1*lean : -.28+.18*v-climb)
        const d = level + scale*(back ? -.34+.12*v+.14*pulse : -.04+.37*v-.18*pulse)
        const u = (.33+sway+.09*v)*w
        const z = (.73-climb+.09*v)*w
        const e = (a + scale*(back ? -.17 : .27)*fold)*h
        const f = (b + scale*(back ? .35 : -.28)*fold)*h
        const g = (c + scale*(back ? -.22 : .3)*fold)*h
        const j = (d + scale*(back ? .25 : -.28)*fold)*h
        if (!reverse) {
          ctx.moveTo(-2,a*h)
          ctx.bezierCurveTo(u*.43,e,u*.53,f,u,b*h)
          ctx.bezierCurveTo(u+(z-u)*.41,f,z-(z-u)*.36,g,z,c*h)
          ctx.bezierCurveTo(z+(w-z)*.46,g,w*.96,j,w+2,d*h)
        } else {
          ctx.lineTo(w+2,d*h)
          ctx.bezierCurveTo(w*.96,j,z+(w-z)*.46,g,z,c*h)
          ctx.bezierCurveTo(z-(z-u)*.36,g,u+(z-u)*.41,f,u,b*h)
          ctx.bezierCurveTo(u*.53,f,u*.43,e,-2,a*h)
        }
      }
      const strength = back ? .38 : .85
      const n = economical ? 16 : 26
      for(let k=0;k<n;k++){
        const v=k/n
        const shine = bell((v-.028)*17)
        const body = .024+.086*bell((v-.13)*5)+.055*bell((v-.92)*10)
        ctx.beginPath()
        edge(v)
        edge(v+1/n,true)
        ctx.fillStyle=tones[shine>.36?2:1]
        ctx.globalAlpha=strength*(body+shine*.18)
        ctx.fill()
      }
      function streak(v:number,width:number,alpha:number,tone:number){
        ctx.beginPath()
        edge(v)
        ctx.lineWidth=width
        ctx.strokeStyle=tones[tone]
        ctx.globalAlpha=alpha*strength
        ctx.stroke()
      }
      const unit = min(1.8,w/680)
      for(const v of [0,.996]){
        const power = v ? .56 : 1
        streak(v,26*unit,.047*power,1)
        streak(v,9*unit,.09*power,1)
        streak(v,3.8*unit,.21*power,2)
        streak(v,1.15*unit,.87*power,3)
      }
      for(let i=1;i<12;i++) streak((i/12)**2,unit*.68,.09+.07*sin(i+angle),2)
    }
    ctx.fillStyle=tones[3]
    for(const [u,v,size,speed] of specks) {
      const px=((u+t*.009*(1+speed))%1)*w
      const py=(level+.81*(v-.5)+.046*sin(speed*43+t*.65))*h
      ctx.globalAlpha=(.28+.26*sin(t+speed*37))*size
      ctx.beginPath()
      ctx.arc(px,py,.48+size*1.05,0,PI*2)
      ctx.fill()
    }
    ctx.globalAlpha=1
  }
  function tick(now:number) {
    frame=0
    if(document.hidden || !active || mode < 0 || !w || document.documentElement.hasAttribute('data-overlay')) return
    // Measure real frame intervals before the drawing throttle. Skip isolated
    // stalls. Preserve the interactive mark if the full scene is too costly.
    if(!staticField && !media.matches && previous && mix===mode) {
      const interval=now-previous
      pressure=interval>74 && interval<1000 ? pressure+1 : max(0,pressure-1)
      if(pressure>=10) {
        staticField=true
        canvas.dataset.staticField=''
      }
    }
    previous=now
    const fixed=media.matches || staticField
    const delta=now-last
    const blend=fixed ? 1 : min(1,max(0,(now-start)/280))
    if(!fixed) frame=requestAnimationFrame(tick)
    if(last && !fixed && blend===1 && mix===mode) {
      if(delta<(economical || scrollY>innerHeight ? 48 : 31)) return
      // Step down once under sustained pressure, without oscillating the
      // canvas backing size or measuring layout on every frame.
      if(!economical) {
        delayed = delta>76 ? delayed+1 : max(0,delayed-1)
        if(delayed>=6) {
          economical=true
          setResolution()
        }
      }
    }
    phase+=last && !fixed ? min(80,delta)*.001 : 0
    last=now
    mix=from+(mode-from)*blend*blend*(3-2*blend)
    x=fixed ? 0 : x+(targetX-x)*.065
    y=fixed ? 0 : y+(targetY-y)*.065
    draw(media.matches ? 0 : phase)
  }
  function wake(){
    cancelAnimationFrame(frame)
    previous=last=pressure=0
    tick(performance.now())
  }
  const overlay=new MutationObserver(wake)
  overlay.observe(document.documentElement,{attributes:true,attributeFilter:['data-overlay']})
  function setResolution(){
    const width=canvas.clientWidth, height=canvas.clientHeight
    if (!width || !height) return
    const dpr=min(devicePixelRatio,1.8,Math.sqrt((economical?400000:870000)/(width*height)))
    canvas.width=w=Math.round(width*dpr)
    canvas.height=h=Math.round(height*dpr)
  }
  const resize=new ResizeObserver(()=>{setResolution(); wake()})
  resize.observe(canvas)
  const visibility=new IntersectionObserver(([entry])=>{active=entry.isIntersecting; wake()})
  visibility.observe(canvas)
  function point(e:PointerEvent){
    if(e.pointerType!=='mouse' || media.matches) return
    targetX=e.clientX/innerWidth-.5
    targetY=e.clientY/innerHeight-.5
  }
  media.addEventListener('change',wake)
  document.addEventListener('visibilitychange',wake)
  window.addEventListener('pointermove',point,{passive:true})
  return {
    tune(engineering:boolean) {
      const next=Number(engineering)
      from=mode===-1?next:mix
      mode=next
      start=performance.now()
      wake()
    },
    dispose(){
      delete canvas.dataset.staticField
      resize.disconnect()
      visibility.disconnect()
      overlay.disconnect()
      cancelAnimationFrame(frame)
      media.removeEventListener('change',wake)
      document.removeEventListener('visibilitychange',wake)
      window.removeEventListener('pointermove',point)
    }
  }
}
