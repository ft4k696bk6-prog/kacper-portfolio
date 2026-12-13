import type {ImgHTMLAttributes} from 'react'
type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & {src: string | {src:string}; fill?:boolean; priority?:boolean; unoptimized?:boolean; quality?:number; placeholder?:string; blurDataURL?:string}
export default function Image({src,priority,fill,unoptimized,quality,placeholder,blurDataURL,style,...props}:Props){
  return <img src={typeof src==='string'?src:src.src} loading={priority?'eager':'lazy'} fetchPriority={priority?'high':undefined} style={fill?{position:'absolute',inset:0,width:'100%',height:'100%',...style}:style} {...props}/>
}
