import {useEffect,type RefObject} from 'react'

// Complete a short, deliberate first scroll. Normal page scrolling wins on
// reversal, long swipes, open dialogs, the conversation and the canvas.
export function useEntrance(hero:RefObject<HTMLDivElement|null>,chatOpen:boolean,active:boolean,still:boolean){
  useEffect(()=>{
    const root=hero.current
    if(!root||(chatOpen&&active))return
    const stage=root.querySelector<HTMLElement>('#przestrzen')
    const entry=root.querySelector<HTMLElement>(chatOpen?'#chat':'#start')
    if(!stage||!entry)return
    let timer=0,armed=false,lastY=window.scrollY
    const reset=()=>{clearTimeout(timer);armed=false}
    const atStart=(advance=0)=>{
      const rect=entry.getBoundingClientRect()
      return (Math.abs(rect.top)<10||(lastY<10&&Math.abs(rect.top+advance)<16))&&rect.height<=innerHeight+30&&!document.querySelector('dialog[open]')&&
        (!window.visualViewport||window.visualViewport.scale===1)
    }
    const finish=()=>{
      if(!armed)return
      armed=false
      const top=stage.getBoundingClientRect().top
      if(top<=7||top>=innerHeight-42||document.querySelector('dialog[open]'))return
      stage.scrollIntoView({block:'start',behavior:still?'instant':'smooth'})
    }
    const settle=()=>{
      const y=window.scrollY
      if(y<lastY-4)reset()
      lastY=y
      if(!armed)return
      clearTimeout(timer)
      timer=window.setTimeout(finish,145)
    }
    const wheel=(e:WheelEvent)=>{
      if(e.ctrlKey||e.metaKey||e.deltaY<=0||Math.abs(e.deltaY)<Math.abs(e.deltaX)||e.defaultPrevented){reset();return}
      if((e.target as HTMLElement)?.closest('textarea:not(:placeholder-shown),textarea:focus,select,dialog,.ba-feed'))return
      // Passive wheel listeners may observe the first scroll already applied.
      if(atStart(e.deltaY)){lastY=window.scrollY;armed=true}
      if(armed)settle()
    }
    let from=0,touching=false
    const start=(e:TouchEvent)=>{
      reset()
      touching=e.touches.length===1&&atStart()&&!(e.target as HTMLElement)?.closest('textarea:not(:placeholder-shown),textarea:focus,dialog,select,.ba-feed')
      if(touching)from=e.touches[0].clientY
    }
    const stop=(e:TouchEvent)=>{
      if(touching&&e.changedTouches.length===1&&!e.touches.length&&from-e.changedTouches[0].clientY>52){
        lastY=window.scrollY;armed=true;settle()
      }
      touching=false
    }
    const cancel=()=>{reset();touching=false}
    entry.addEventListener('wheel',wheel,{passive:true})
    entry.addEventListener('touchstart',start,{passive:true})
    entry.addEventListener('touchend',stop,{passive:true})
    entry.addEventListener('touchcancel',cancel,{passive:true})
    addEventListener('scroll',settle,{passive:true})
    addEventListener('keydown',cancel)
    addEventListener('pointerdown',cancel,{passive:true})
    return ()=>{
      reset()
      entry.removeEventListener('wheel',wheel)
      entry.removeEventListener('touchstart',start)
      entry.removeEventListener('touchend',stop)
      entry.removeEventListener('touchcancel',cancel)
      removeEventListener('scroll',settle)
      removeEventListener('keydown',cancel)
      removeEventListener('pointerdown',cancel)
    }
  },[active,chatOpen,hero,still])
}
