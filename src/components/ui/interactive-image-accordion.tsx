"use client";
import { useRef } from "react";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, Plus } from "lucide-react";

export type AccordionProject = {
 title:string; description:string; image:string; imageAlt?:string;
 href:string; category:string; demo?:string; mark:ReactNode; logoOnly?:boolean;
 editorial?: { heading:string; detail:string }; previewMotion?:"site"; coverArtwork?:"cardevo";
};

/** Adapted from the supplied 21st.dev interaction, with touch and keyboard support. */
export function InteractiveImageAccordion({items,active,onSelect,locale="pl"}:{items:AccordionProject[];active:string;onSelect:(href:string)=>void;locale?:"pl"|"en"}) {
 const ref=useRef<HTMLDivElement>(null);
 const drag=useRef<{x:number;scroll:number}|null>(null);
 const dragged=useRef(false);
 const select=(href:string)=>{onSelect(href);};
 return <><div className="book-controls"><p className="book-browse-hint">{locale==="pl"?"Przesuń palcem lub kliknij projekt":"Swipe or tap a project"}</p></div><div ref={ref} className="project-accordion image-books mt-4" onPointerDown={e=>{if(e.pointerType==='mouse'&&e.button===0){drag.current={x:e.clientX,scroll:e.currentTarget.scrollLeft};dragged.current=false;}}} onPointerMove={e=>{if(!drag.current)return;if(Math.abs(e.clientX-drag.current.x)>5){dragged.current=true;e.currentTarget.setPointerCapture(e.pointerId);}if(dragged.current){e.preventDefault();e.currentTarget.scrollLeft=drag.current.scroll-(e.clientX-drag.current.x);}}} onPointerUp={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}} onPointerLeave={e=>{if(!e.currentTarget.hasPointerCapture(e.pointerId))drag.current=null;}} onClickCapture={e=>{if(dragged.current){e.preventDefault();e.stopPropagation();dragged.current=false;}}}>{items.map(p=>{
 const selected=active===p.href;
 const previewSizes=selected?"(min-width:768px) 580px, 75vw":"(min-width:768px) 68px, 56px";
 return <article key={p.href} className="project-book" data-active={selected} data-preview-motion={p.previewMotion} data-cover-artwork={p.coverArtwork}>
 <div className="project-book-preview">{p.coverArtwork==="cardevo" ? selected && <div className="cardevo-wallet-cover" aria-hidden="true"><Image src="/images/projects/cardevo-wallet-art.webp" alt="" unoptimized draggable={false} width={2172} height={724} sizes="(min-width:768px) 850px, 480px"/></div> : p.editorial ? <div className="editorial-cover"><span>{p.category}</span><strong>{p.editorial.heading}</strong><p>{p.editorial.detail}</p></div> : <Image src={p.image} unoptimized={p.image.startsWith("https://")} alt={p.imageAlt||p.title} draggable={false} width={1440} height={1000} sizes={previewSizes} className="project-book-image"/>}</div>
 <button type="button" className="project-book-toggle" aria-label={(locale==="pl"?"Rozwiń: ":"Expand: ")+p.title} aria-expanded={selected} onClick={()=>select(p.href)}><span className="book-expand-symbol" aria-hidden="true"><Plus size={20}/></span></button>
 <div className="book-identity" aria-hidden="true"><span className="book-identity-mark">{p.mark}</span><span className={"book-identity-title"+(p.logoOnly?" brand-only":"")}>{p.title}</span></div>
 <div className="project-book-content" aria-hidden={!selected}>
 <p className="book-category">{p.category}</p><h3 className="book-project-title">{p.title}</h3><p>{p.description}</p>
 <div className="project-book-links"><Link href={p.href} tabIndex={selected?0:-1}>{locale==="pl"?"Zobacz realizację":"View project"} <ArrowUpRight size={14}/></Link>{p.href==="/case-studies/b-crm"?<Link href="/#contact" tabIndex={selected?0:-1}>{locale==="pl"?"Umów demo":"Book a demo"} <ArrowUpRight size={13}/></Link>:p.demo&&<a href={p.demo} target="_blank" rel="noopener noreferrer" tabIndex={selected?0:-1}>Live <ExternalLink size={13}/></a>}</div>
 </div></article>;
 })}</div></>;
}
