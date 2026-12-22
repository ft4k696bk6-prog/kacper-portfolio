"use client"

import { createContext, useContext, type Dispatch, type ReactNode } from 'react'
import { Tooltip } from '@base-ui/react/tooltip'
import { Drawer } from '@base-ui/react/drawer'
import { Tabs } from '@base-ui/react/tabs'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, CircleHelp, X, type LucideIcon } from 'lucide-react'
import { type Action, type Copy, type IntakeState, type Role, type Subject, read, words } from './model'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './vendor/collapse'
import { Table, TableCell, TableRow, TableHeader, TableHead, TableBody } from './vendor/table'

export type DayValue = {
  en:boolean
  still:boolean
  recordings:string
  expandedRole:Role|null
  expandRole:(role:Role|null)=>void
  state:IntakeState
  dispatch:Dispatch<Action>
  job:Role
  assign:(role:Role)=>void
  goToRole:(role:Role)=>void
  subject:Subject
  choose:(problem:Subject)=>void
}
export const Day = createContext<DayValue|null>(null)
export function useDay(){
  const v=useContext(Day)
  if(!v) throw new Error('B-AI day context missing')
  return {...v, t:words(v.en), copy:(pair:Copy)=>read(v.en,pair)}
}

export function Header({id,eyebrow,title,children}: {id?:string;eyebrow:string;title:string;children?:ReactNode}){
  return <div className="day-intro" id={id}>
    <span className="day-line">{eyebrow}</span>
    <h2>{title}</h2>
    {children&&<p>{children}</p>}
  </div>
}
export function Tag({children,tone='blue',icon:Icon}:{children:ReactNode;tone?:string;icon?:LucideIcon}){
  return <span className="day-tag" data-tone={tone}>{Icon&&<Icon size={15} aria-hidden/>}{children}</span>
}
export function Hint({label,children}:{label:string;children:ReactNode}){
  return <Tooltip.Root><Tooltip.Trigger className="day-help" aria-label={label} delay={150}>
    <CircleHelp size={16} aria-hidden/>
  </Tooltip.Trigger><Tooltip.Portal><Tooltip.Positioner sideOffset={7} className="day-tooltip"><Tooltip.Popup>{children}</Tooltip.Popup></Tooltip.Positioner></Tooltip.Portal></Tooltip.Root>
}
export function Change({id,children}:{id:string|number;children:ReactNode}){
  const {still}=useDay()
  return <AnimatePresence initial={false} mode="popLayout">
    <motion.span key={id} className="day-field" initial={still?false:{opacity:0,y:5}}
      animate={{opacity:1,y:0}} exit={{opacity:0,y:still?0:-4}} transition={{duration:still?0:0.19,ease:'easeOut'}}>
      {children}
    </motion.span>
  </AnimatePresence>
}
export function More({title,children,open=false,icon:Icon}:{title:string;children:ReactNode;open?:boolean;icon?:LucideIcon}){
  return <Collapsible defaultOpen={open} className="day-detail">
    <CollapsibleTrigger>{Icon&&<Icon size={18} aria-hidden/>}<span>{title}</span><ChevronDown size={18} aria-hidden/></CollapsibleTrigger>
    <CollapsibleContent className="day-unfold"><div>{children}</div></CollapsibleContent>
  </Collapsible>
}
export function DataTable({label,columns,rows}:{label:string;columns:string[];rows:ReactNode[][]}){
  return <Table aria-label={label} className="day-table"><TableHeader><TableRow>{columns.map(c=><TableHead scope="col" key={c}>{c}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{rows.map((row,i)=><TableRow key={i}>{row.map((c,j)=>j===0?
      <th scope="row" key={j}>{c}</th>:<TableCell key={j}>{c}</TableCell>)}</TableRow>)}</TableBody>
  </Table>
}
export function Sheet({title,about,children,label,className='day-outline',icon:Icon,afterClose}:{
  title:string;about:string;children:ReactNode;label:string;className?:string;icon?:LucideIcon;afterClose?:()=>void
}){
  const {en,t,still}=useDay()
  return <Drawer.Root onOpenChange={open=>{if(!open)afterClose?.()}} swipeDirection="down">
    <Drawer.Trigger className={className}>{Icon&&<Icon size={17} aria-hidden/>}{label}</Drawer.Trigger>
    <Drawer.Portal>
      <Drawer.Backdrop className="day-shade"/>
      <Drawer.Viewport className="day-window" lang={en?'en':'pl'}>
        <Drawer.Popup className="day day-sheet" data-still={still}>
          <Drawer.Content>
            <div className="day-sheet-top">
              <div className="day-grip" aria-hidden/>
              <div className="day-between">
              <Drawer.Title className="day-sub">{title}</Drawer.Title>
              <Drawer.Close className="day-icon" aria-label={t('Zamknij','Close')}><X size={19} aria-hidden/></Drawer.Close>
              </div>
            </div>
            <Drawer.Description className="day-note">{about}</Drawer.Description>
            {children}
          </Drawer.Content>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  </Drawer.Root>
}

// shadcn/ui Base tabs structure, adapted to the portfolio's styles.
// The roving focus, keyboard controls and panel relationships belong to Base UI.
export function Switcher<K extends string>({group,labels,value,select,label,render,variant=''}:{
  group:string;labels:Record<K,string>;value:K;select:(v:K)=>void;label:string;render:(v:K)=>ReactNode;variant?:string
}){
  const keys=Object.keys(labels) as K[]
  return <Tabs.Root value={value} onValueChange={v=>{if(keys.includes(v as K)) select(v as K)}} className={'day-tabs '+variant}>
    <Tabs.List className="day-pills" aria-label={label}>{keys.map(k=>
      <Tabs.Tab value={k} key={k} id={'day-'+group+'-label-'+k} aria-controls={'day-'+group+'-panel-'+k}>{labels[k]}</Tabs.Tab>
    )}</Tabs.List>
    {keys.map(k=><Tabs.Panel keepMounted className="day-tab" value={k} key={k} id={'day-'+group+'-panel-'+k} aria-labelledby={'day-'+group+'-label-'+k}>{k===value?render(k):null}</Tabs.Panel>)}
  </Tabs.Root>
}
