import { describe, it, expect } from 'vitest'
import { changeBoard, metrics, type Board } from './board'
import { roles } from '@/components/bai-day/model'
import { desk } from './desks'
import { commands } from './journey'
import { directReply, matchingSubjects, plain } from './intent'

describe('toolbar labels work verbatim in chat and on the canvas',()=>{
  for (const role of roles) for (const card of desk(role).cards) for(const en of [false,true]){
    const label=metrics[card.metric].title[en?1:0]
    it(role+' / '+label,()=>{
      const board=desk(role)
      const ask=en?'Show '+label+' as bars':'Pokaż '+label+' jako słupki'
      expect(matchingSubjects(plain(ask))).toEqual([{metric:card.metric,part:0}])
      expect(directReply(ask,board,en)?.edits).toMatchObject([{op:'update',id:card.id,style:'bars'}])
      const pin=en?'Pin the '+label+' chart':'Przypnij wykres '+label
      expect(commands(pin,board)).toMatchObject({card:card.id})
    })
  }
  it.each([
    ['Pokaż marżę po zwrotach jako słupki','margin'],
    ['Show margin after returns as bars','margin'],
    ['Przypnij wykres dopłaty do paczek','surcharges'],
    ['Pokaz wykres naleznosci po terminie','outstanding'],
    ['Zmień wykres zwrotów towarów','returns'],
  ])('inflections and accents, %s',(q,metric)=>{
    expect(matchingSubjects(plain(q))).toEqual([{metric,part:0}])
  })
  it('keeps ambiguity between distinct measures',()=>{
    for(const q of ['Porównaj faktury i dopłaty do paczek','Show sales and sales enquiries as bars','Zwroty towaru i liczba przesyłek','margin after returns and parcels','Przesyłki i marża po zwrotach']){
      expect(matchingSubjects(plain(q)),q).toHaveLength(2)
    }
  })
  for(const role of roles)it('resets the current '+role+' desk for a specific period even with edits in reverse order',()=>{
    const initial=desk(role)
    const board:Board={days:30,cards:[initial.cards[1]]}
    for(const q of ['Przywróć panel z ostatnich 7 dni','Reset the dashboard for the last 7 days']){
      const reply=directReply(q,board,q.includes('days'))
      expect(reply?.answer).toMatch(/\b7\b/)
      expect(changeBoard(board,reply!.edits!,()=>desk(role))).toEqual({...initial,days:7})
      expect(changeBoard(board,[{op:'period',days:7},{op:'reset'}],()=>desk(role))).toEqual({...initial,days:7})
    }
  })
})
