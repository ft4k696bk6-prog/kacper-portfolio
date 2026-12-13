import { useEffect, type ScriptHTMLAttributes } from 'react'
type Props= ScriptHTMLAttributes<HTMLScriptElement> & {strategy?:string}
export default function Script({id,src,children,dangerouslySetInnerHTML}:Props){
  useEffect(()=>{
    if(location.hostname!=='bernecki.dev' || (id && document.getElementById(id)))return
    const script=document.createElement('script')
    if(id)script.id=id
    if(src){ script.src=src;script.async=true }
    else script.text=String(dangerouslySetInnerHTML?.__html ?? children ?? '')
    document.head.appendChild(script)
    return ()=>script.remove()
  },[id,src])
  return null
}
