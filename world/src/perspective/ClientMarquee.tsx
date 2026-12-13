import { useEffect, useRef } from "react";
import { wrapMarqueePosition } from "./marquee";
import "./ClientMarquee.css";

const clients = [
  { name:"Isto Kebab", detail:"Jabłonka", url:"https://isto.bernecki.dev", logo:"/images/brands/isto-kebab.svg" },
  { name:"Motomizer", detail:"motomizer.pl", url:"https://motomizer.pl", logo:"/images/brands/motomizer.svg" },
  { name:"Jalapeno Kebab", detail:"Niemce", url:"https://www.instagram.com/jalapeno_kebab/", logo:"/images/brands/jalapeno.jpg" },
  { name:"Re-energy System", detail:"OZE", url:"https://re-energysystem.pl/", logo:"/images/brands/re-energy.png" },
  { name:"StarCars", detail:"USA / Canada", url:"https://star-cars.us", logo:"/images/brands/starcars.svg" },
  { name:"Cardevo", detail:"Apple Wallet / Google Wallet", url:"https://cardevo.pl/", logo:"/images/brands/cardevo.svg" },
  { name:"Gentlemen Barber Shop", detail:"Warszawa", url:null, logo:"/images/brands/gentlemen.webp" },
  { name:"Majka Szado Walter", detail:"Rzeszów", url:null, logo:"/images/brands/msw.svg" },
];

// Local, monochrome SVGs. Sources and licenses are in public/images/tech.
const tech = [
  ['OpenAI', 'openai', 'https://openai.com/'],
  ['Codex', 'codex', 'https://openai.com/codex/'],
  ['Anthropic', 'anthropic', 'https://www.anthropic.com/'],
  ['Claude', 'claude', 'https://claude.ai/'],
  ['React', 'react', 'https://react.dev/'],
  ['TypeScript', 'typescript', 'https://www.typescriptlang.org/'],
  ['Next.js', 'nextdotjs', 'https://nextjs.org/'],
  ['MCP', 'modelcontextprotocol', 'https://modelcontextprotocol.io/'],
  ['OpenRouter', 'openrouter', 'https://openrouter.ai/'],
  ['Python', 'python', 'https://www.python.org/'],
  ['FastAPI', 'fastapi', 'https://fastapi.tiangolo.com/'],
  ['Node.js', 'nodedotjs', 'https://nodejs.org/'],
  ['C# · .NET', 'dotnet', 'https://dotnet.microsoft.com/languages/csharp'],
  ['PostgreSQL', 'postgresql', 'https://www.postgresql.org/'],
  ['Supabase', 'supabase', 'https://supabase.com/'],
  ['SQLite', 'sqlite', 'https://sqlite.org/'],
  ['Docker', 'docker', 'https://www.docker.com/'],
  ['GitHub Actions', 'githubactions', 'https://github.com/features/actions'],
  ['Playwright', 'playwright', 'https://playwright.dev/'],
  ['Vercel', 'vercel', 'https://vercel.com/'],
  ['gtag.js', 'googleanalytics', 'https://developers.google.com/tag-platform/gtagjs'],
  ['Vite', 'vite', 'https://vite.dev/'],
  ['Three.js', 'threedotjs', 'https://threejs.org/'],
  ['WebGL', 'webgl', 'https://www.khronos.org/webgl/'],
] as const

// The same 24 slots hold three rounds of companies and one round of tools.
// Eight more slots cover the right edge at every viewport width on wrap.
const strips = [tech, tech.slice(0, clients.length)]
const link = { target: '_blank', rel: 'noopener noreferrer', draggable: false }

export function ClientMarquee({ engineering, en }: { engineering: boolean; en: boolean }) {
 const viewportRef=useRef<HTMLDivElement>(null),trackRef=useRef<HTMLDivElement>(null);
 const savedPosition=useRef(0);
 useEffect(()=>{
  const viewport=viewportRef.current,track=trackRef.current;if(!viewport||!track)return;
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  let position=savedPosition.current,span=0,frame=0,last=0,visible=true,focused=false,interactedAt=0;
  let mouse:null|{id:number,lastX:number,startX:number,moved:boolean}=null;
  let touch:null|{startX:number,startY:number,lastX:number,moved:boolean,vertical:boolean}=null;
  let blockNextClick=false;
  const draw=()=>{
   if(!span)return;
   position=wrapMarqueePosition(position,span)-span;
   track.style.transform="translate3d("+(-position)+"px,0,0)";
  };
  const reveal=(anchor:HTMLAnchorElement)=>{
   const box=viewport.getBoundingClientRect(),item=anchor.getBoundingClientRect();
   position+=Math.min(0,item.left-box.left)+Math.max(0,item.right-box.right);
   draw();
  };
  const measure=()=>{
   const size=(track.firstElementChild as HTMLElement).offsetWidth;
   if(!size)return;
   if(span)position*=size/span;
   span=size;draw();
   if(focused&&document.activeElement instanceof HTMLAnchorElement)reveal(document.activeElement);
  };
  const stop=()=>{if(frame)cancelAnimationFrame(frame);frame=0;last=0};
  const schedule=()=>{if(!frame&&!document.hidden&&visible&&!focused&&!media.matches)frame=requestAnimationFrame(tick)};
  const focusIn=(e:FocusEvent)=>{
   const anchor=e.target;
   if(!(anchor instanceof HTMLAnchorElement)||anchor.tabIndex<0||!anchor.matches(':focus-visible'))return;
   focused=true;stop();reveal(anchor);
  };
  const focusOut=()=>{focused=false;schedule()};
  const tick=(time:number)=>{
   frame=0;if(document.hidden||!visible)return;
   const dt=last?Math.min(time-last,50):0;last=time;
   if(!mouse&&!touch&&time-interactedAt>700&&!document.documentElement.hasAttribute("data-overlay")){position+=dt*.035;draw()}
   schedule();
  };
  const mark=()=>{interactedAt=performance.now();viewport.dataset.dragging="true"};
  const release=()=>{delete viewport.dataset.dragging};
  const down=(e:PointerEvent)=>{
   if(e.pointerType!=="mouse"||e.button!==0)return;
   blockNextClick=false;mouse={id:e.pointerId,lastX:e.clientX,startX:e.clientX,moved:false};
  };
  const move=(e:PointerEvent)=>{
   if(!mouse||mouse.id!==e.pointerId)return;
   if(!mouse.moved&&Math.abs(e.clientX-mouse.startX)>6){
    mouse.moved=true;blockNextClick=true;mark();viewport.setPointerCapture(e.pointerId);
   }
   if(mouse.moved){e.preventDefault();position-=e.clientX-mouse.lastX;draw();mark()}
   mouse.lastX=e.clientX;
  };
  const up=()=>{if(mouse?.moved)interactedAt=performance.now();mouse=null;release()};
  const touchDown=(e:TouchEvent)=>{
   if(e.touches.length!==1)return;
   const p=e.touches[0];touch={startX:p.clientX,startY:p.clientY,lastX:p.clientX,moved:false,vertical:false};blockNextClick=false;
  };
  const touchMove=(e:TouchEvent)=>{
   if(!touch||e.touches.length!==1)return;
   const p=e.touches[0],dx=p.clientX-touch.startX,dy=p.clientY-touch.startY;
   if(!touch.moved&&!touch.vertical){
    if(Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx))touch.vertical=true;
    else if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.1){touch.moved=true;blockNextClick=true;mark()}
   }
   if(touch.moved){
    if(e.cancelable)e.preventDefault();
    position-=p.clientX-touch.lastX;draw();mark();
   }
   touch.lastX=p.clientX;
  };
  const touchUp=()=>{if(touch?.moved)interactedAt=performance.now();touch=null;release()};
  const click=(e:MouseEvent)=>{if(blockNextClick&&e.detail>0){e.preventDefault();e.stopPropagation();blockNextClick=false}};
  const wheel=(e:WheelEvent)=>{
   if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey){
    e.preventDefault();position+=e.shiftKey?e.deltaY:e.deltaX;draw();interactedAt=performance.now();
   }
  };
  const visibility=()=>{stop();schedule()};
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility()});
  const resize=new ResizeObserver(measure);resize.observe(viewport);observer.observe(viewport);
  viewport.addEventListener("focusin",focusIn);viewport.addEventListener("focusout",focusOut);
  viewport.addEventListener("pointerdown",down);viewport.addEventListener("pointermove",move);
  viewport.addEventListener("pointerup",up);viewport.addEventListener("pointercancel",up);viewport.addEventListener("lostpointercapture",up);
  viewport.addEventListener("touchstart",touchDown,{passive:true});viewport.addEventListener("touchmove",touchMove,{passive:false});
  viewport.addEventListener("touchend",touchUp);viewport.addEventListener("touchcancel",touchUp);
  viewport.addEventListener("click",click,true);viewport.addEventListener("wheel",wheel,{passive:false});
  document.addEventListener("visibilitychange",visibility);media.addEventListener("change",visibility);
  measure();schedule();
  return()=>{
   savedPosition.current=position;stop();observer.disconnect();resize.disconnect();
   viewport.removeEventListener("focusin",focusIn);viewport.removeEventListener("focusout",focusOut);
   viewport.removeEventListener("pointerdown",down);viewport.removeEventListener("pointermove",move);
   viewport.removeEventListener("pointerup",up);viewport.removeEventListener("pointercancel",up);viewport.removeEventListener("lostpointercapture",up);
   viewport.removeEventListener("touchstart",touchDown);viewport.removeEventListener("touchmove",touchMove);
   viewport.removeEventListener("touchend",touchUp);viewport.removeEventListener("touchcancel",touchUp);
   viewport.removeEventListener("click",click,true);viewport.removeEventListener("wheel",wheel);
   document.removeEventListener("visibilitychange",visibility);media.removeEventListener("change",visibility);
  };
 },[]);
 const heading = engineering ? (en ? 'Technologies' : 'Technologie') : (en ? 'Selected collaborations' : 'Wybrane współprace')
 return (
   <section id="collaborations" data-tech={engineering}>
     <h2 data-build="fade" data-decode>{heading}</h2>
     <div ref={viewportRef} className="client-loop" data-build="fade" role="group" aria-label={heading}
       onMouseDown={event => {
         // Pointer users can click a repeated logo without focusing its hidden copy.
         if (event.button === 0 && (event.target as Element).closest('a[tabindex="-1"]')) event.preventDefault()
       }}>
       <div ref={trackRef} className="client-loop-track">
         {strips.map((strip, copy) => (
           <div key={copy} className="client-loop-copy" aria-hidden={copy !== 0 || undefined}>
             {strip.map(([name, icon, site], i) => {
               const client = clients[i % clients.length]
               const activeClient = !engineering && copy === 0 && i < clients.length
               const activeTech = engineering && copy === 0
               const logo = <img src={client.logo} alt={client.name} draggable={false}
                 className={client.name === 'Jalapeno Kebab' ? 'client-jalapeno-logo' : 'client-loop-logo'} />
               return (
                 <div className="client-wordmark" key={icon}>
                   <div className="client-slot" aria-hidden={!activeClient} inert={engineering}>
                     {client.url
                       ? <a {...link} href={client.url} tabIndex={activeClient ? 0 : -1}>{logo}</a>
                       : logo}
                   </div>
                   <a {...link} className="tech-slot" href={site} tabIndex={activeTech ? 0 : -1} aria-hidden={!activeTech} inert={!engineering}>
                     <img src={'/images/tech/' + icon + '.svg'} alt="" width="34" height="34" draggable={false} />
                     {name}
                   </a>
                 </div>
               )
             })}
           </div>
         ))}
       </div>
     </div>
   </section>
 )
}
