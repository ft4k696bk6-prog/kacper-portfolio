import type { AnchorHTMLAttributes } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {prefetch?:boolean; scroll?:boolean; replace?:boolean}
export default function Link({href='',prefetch,scroll,replace,...props}:Props){
  const {lang} = useLanguage()
  if (/^\/(?:en\/?)?#contact$/.test(href))href=lang==='en'?'/en/contact':'/kontakt'
  if (lang==='en' && !(typeof props.children==='string' && /polish/i.test(props.children))) {
    if(href==='/') href='/en/'
    if(['/realizacje/starcars','/en/projects/starcars'].includes(href))href='/en/case-studies/starcars'
    if(['/realizacje/motomizer','/en/projects/motomizer'].includes(href))href='/en/case-studies/motomizer'
    href=href.replace(/^\/kontakt\b/, '/en/contact').replace(/^\/en\/contact\?usluga=/,'/en/contact?service=')
      .replace(/^\/partner-w-rozwoju-biznesu$/, '/en/services/business-growth-partner')
      .replace(/^\/realizacje\//,'/en/projects/')
       .replace(/^\/case-studies\/(b-crm|starcars|beatmarket|berni-rush|interactive-portfolio|portfolio|kalkulator-leasingu|motomizer|unreal-gameplay-prototype)$/, '/en/case-studies/$1')
      .replace(/^\/case-studies\/(b-ai|cardevo|re-energy-meta-ads|isto-kebab)$/, '/en/case-studies/$1')
  }
  return <a href={href} {...props}/>
}
