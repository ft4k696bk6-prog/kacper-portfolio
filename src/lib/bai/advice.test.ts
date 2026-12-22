import {describe,it,expect} from 'vitest'
import {advice,checkContext,estimateTime} from './journey'
import {desk} from './desks'
import {directReply} from './intent'
import {choicesOf} from './guide'
import {workflowIndex} from '@/content/operations'

describe('a useful sales conversation after a business search',()=>{
  it('distinguishes issuing an invoice from matching costs',()=>{
    for(const text of ['program do faktur','AI do faktur','Szukam programu do fakturowania']){
      const reply=advice(text,false)
      expect(reply?.answer,text).toMatch(/wystawi/i)
      expect(reply?.answer,text).toMatch(/koszt/i)
      expect(reply?.context?.example).toBe('bill')
      expect(choicesOf(reply?.choices)).toHaveLength(3)
      const issue=advice(reply!.choices![0],false,reply?.context)
      expect(issue?.answer).toMatch(/zamówieni/)
      expect(issue?.answer).not.toMatch(/dopłat|kurier|16,80/)
      expect(issue?.answer.endsWith('?')).toBe(true)
      expect(issue?.edits).toBeUndefined()
    }
    const en=advice('I need invoicing software for issuing sales invoices',true)
    expect(en?.answer).toMatch(/order/i)
    expect(en?.answer).not.toMatch(/16\.80/)
    expect(advice('Jak sprawdzać duplikaty faktur kosztowych?',false)?.answer).toMatch(/faktur/i)
  })
  it.each([
    ['program do analizy kosztów w firmie','spend'],['gdzie uciekają pieniądze w mojej firmie?','spend'],
    ['program do zarządzania umowami','contracts'],['Jak zautomatyzować rejestr zwrotów?','returns'],
    ['potrzebuję integracji formularza z CRM','leads'],['system do obsługi zwrotów','returns'],
    ['program do obsługi zamówień','orders'],['program do kontroli stanów magazynowych','inventory'],
    ['program do obsługi serwisu','repairs'],['oprogramowanie do rozliczania płatności','payments'],
    ['program do windykacji miękkiej','payments'],['AI do analizy kosztów','spend'],
    ['cost analysis software','spend'],['inventory management software','inventory'],
    ['contract renewal reminders','contracts'],['order management software','orders'],['returns management software','returns'],
  ] as const)('captures the task behind %s', (q,area)=>{
    const en=/software|reminders/.test(q)
    const head=advice(q,en)
    expect(head?.context?.area,q).toBe(area)
    expect(head?.answer).toContain(workflowIndex[area].opening[en?'en':'pl'])
    expect(head?.answer.endsWith('?')).toBe(true)
    expect(directReply(q,desk('owner'),en)?.edits).toBeUndefined()
  })
  it('does not send other capabilities down a misleading workflow',()=>{
    for(const q of ['Chcę zbudować sklep od zera z opcją płatności i wysyłki','Czy zrobisz mi sklep i obsłużysz zamówienia?',
      'Wygenerujesz materiały reklamowe, filmy i zdjęcia?','Build an online store with shipping and payments','Czy mogę zaprojektować kartę Apple Wallet dla klientów?']){
      expect(advice(q,false),q).toBeUndefined()
    }
  })
  it('keeps the active case when the buyer replies with a tool or a role',()=>{
    const first=advice('Mamy problem z reklamacjami',false)!
    const second=advice('Kilka kanałów',false,first.context)!
    const third=advice('W Excelu i Gmailu',false,second.context)
    expect(third?.answer).toMatch(/arkusz|Excel/i)
    expect(third?.context?.example).toBe('cases')
    const fourth=advice('400 miesięcznie, 6 minut na każdą',false,third?.context)
    expect(fourth?.answer).toMatch(/40 godz/)
    const fifth=advice('Kierownik serwisu',false,fourth?.context)
    expect(fifth?.answer).toMatch(/zatwier|decyzj/)
    expect(fifth?.contact).toBe(true)
    expect(fifth?.context?.example).toBe('cases')
    expect(advice('Jak sprawdzić marżę z reklamy?',false,fifth?.context)?.context?.example).toBe('campaign')
  })
  it('keeps amounts grounded in the units provided',()=>{
    expect(estimateTime('400 miesięcznie, 6 minut na każdą')).toMatchObject({hours:40})
    expect(estimateTime('50 a week, 9 min per item')).toMatchObject({hours:7.5})
    expect(estimateTime('120 faktur miesięcznie, po 5 min, 60 zł za godzinę')).toMatchObject({hours:10,cost:600})
    expect(estimateTime('120 cases, 10 min each, USD 70 per hour')?.cost).toBeUndefined()
    expect(estimateTime('200 spraw dziennie, 2 minuty, 60 euro/godz.')?.cost).toBeUndefined()
    for(const q of ['200–400 spraw, 8 minut','300 spraw po 4 do 6 minut','300 + 4 minut','8 min, 200','2h i 50 zł za godzinę'])expect(estimateTime(q),q).toBeUndefined()
    expect(advice('120 faktur miesięcznie, 50 min, 22 EUR/h',false)?.answer).not.toMatch(/zł/)
  })
  it('does not let untrusted browser state introduce an invalid area',()=>{
    const valid=checkContext({example:'bill',step:2,area:'invoices'})
    expect(valid?.area).toBe('invoices')
    for(const area of ['__proto__','https://bad.invalid','constructor','leads'])expect(checkContext({example:'bill',step:1,area})?.area).toBeUndefined()
  })
})
