import {teams,type Team} from '@/content/bai-teams'
import {plain} from './intent'

const clean=(value:string)=>plain(value).replace(/[^\p{L}\d]+/gu,' ').trim()
const aliases:Partial<Record<string,string>>={
  demand:'leady lead generation sprzedaż b2b pozyskiwanie nowych klientów marketing kampania',
  transport:'logistyka transport przewozy transportowe spedycja przewoźnik flota ciężarówki freight TMS GPS route planning trasy transportowa',
  warehouse:'logistyka wysyłka zamówień paczki magazynowy dostawy kurier paczkomat shipping logistics wms',
  shop:'handel e commerce marketplace sklep sprzedaż wielokanałowa webshop',
  appointments:'telefon rozmowy infolinia',calendar:'hotel recepcja rezerwacje gabinet wizyty terminarz przypomnienia salon booking reception calls',
  field:'serwisanci serwisantów dojazdy usługi harmonogram harmonogramowanie instalacja visits',
  projects:'projekty kosztorys budowlane budowa roboty dodatkowe projekty budownictwo jobs construction',
  strategy:'zarządzanie raporty koszty analiza analityka marża rentowność zarząd reporting management BI',
  people:'rekrutacja pracownik pracownicy HR onboarding uprawnienia',
  service:'rma reklamacje naprawy obsługa klienta agd warsztat claims warranty repair',
  help:'obsługa klienta odpowiedzi wiadomości poczta bot kontakty social media',
  operations:'maszyny produkcja produkcyjna fabryka harmonogram planowanie ERP MES industry production',
  sales:'pozyskiwanie klientów crm zapytania obsługa leadów b2b wyceny oferty follow up sales',
  technology:'programy integracje oprogramowanie software developer system API IT',
}
const searchable=teams.map(team=>({team,
  pool:clean([team.title,team.tools,team.question,team.scope,team.event,team.insight,team.ask,aliases[team.id]].flat().join(' ')),
  tags:team.tools.map(name=>({name,alias:clean(name)}))
}))
export function findTeams(value:string){
  const q=clean(value),parts=q.split(' ').filter(Boolean)
  const result=searchable.filter(({pool})=>parts.every(term=>pool.includes(term))).map(({team,tags})=>{
    const match=q?tags.find(t=>t.alias===q)??tags.find(t=>t.alias.includes(q)):undefined
    return {team,tool:match?.name,rank:match?.alias===q?0:match?1:2}
  })
  return result.sort((a,b)=>a.rank-b.rank)
}
export function questionFor(team:Team,en:boolean,tool?:string){
  const question=team.ask[en?1:0]
  if(!tool||!team.tools.includes(tool))return question
  return question+(en?' We use ':' Korzystamy z ')+tool+'.'
}
export function requestedTeam(question:string,en:boolean) {
  const cleanQuestion=plain(question)
  for(const item of teams){
    const base=questionFor(item,en)
    if(!cleanQuestion.startsWith(plain(base)))continue
    if(cleanQuestion===plain(base))return {item}
    const tool=item.tools.find(k=>plain(questionFor(item,en,k))===cleanQuestion)
    if(tool)return {item,tool}
  }
}
