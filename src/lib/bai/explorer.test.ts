import {describe,expect,it} from 'vitest'
import {teams,toolCount} from '@/content/bai-teams'
import {areaKeys} from '@/content/operations'
import {findTeams,questionFor,requestedTeam} from './explorer'
import {advice} from './journey'

describe('Business examples and system finder',()=>{
  it('finds the right teams from products, tasks, spelling and Polish characters',()=>{
    expect(findTeams('LOGISTYKA').map(r=>r.team.id)).toEqual(expect.arrayContaining(['warehouse','transport']))
    expect(findTeams('baselinker')[0].tool).toBe('Base.com (BaseLinker)')
    expect(findTeams('InPost')[0].team.id).toBe('warehouse')
    expect(findTeams('SłUżBa nieistniejąca')).toHaveLength(0)
    expect(teams).toHaveLength(21)
    expect(toolCount).toBe(210)
    expect(new Set(teams.map(t=>t.id)).size).toBe(teams.length)
  })
  it('uses only published examples for questions, never private search text',()=>{
    for(const en of [false,true])for(const team of teams){
      expect(areaKeys).toContain(team.guide)
      expect(questionFor(team,en,'private@email.invalid')).toBe(team.ask[en?1:0])
      expect(requestedTeam(team.ask[en?1:0]+' secret',en)).toBeUndefined()
      for(const tool of team.tools){
        const prompt=questionFor(team,en,tool)
        expect(findTeams(tool).find(k=>k.team.id===team.id)?.tool).toBe(tool)
        expect(requestedTeam(prompt,en)?.tool).toBe(tool)
        expect(advice(prompt,en)?.context?.area,prompt).toBe(team.guide)
      }
    }
  })
})

describe('Common buying questions in chat',()=>{
  const questions=[
    ['acquisition','Chcę pozyskiwać klientów B2B','How do we generate B2B leads?'],
    ['transport','Program do zleceń transportowych','Transport order management software'],
    ['routes','Program do planowania tras','Route planning software'],
    ['packaging','Optymalizacja kosztów wysyłki','How to cut shipping costs?'],
    ['quotes','Program do ofertowania','Sales quoting software'],
    ['production','Program do planowania produkcji','Production scheduling software'],
    ['field','Planowanie pracy techników','Field service software'],
    ['appointments','Program do rezerwacji wizyt','Appointment scheduling software'],
    ['hr','Program do onboardingu pracowników','Employee onboarding'],
    ['documentation','Wyszukiwanie w dokumentacji','Search internal documents'],
    ['projects','Program do zarządzania projektami','Project management software'],
    ['reporting','Program do raportowania','Business reporting software'],
    ['loyalty','Program lojalnościowy dla sklepu','Customer loyalty software'],
    ['calls','Automatyczna recepcja telefoniczna','Virtual receptionist'],
    ['design','Projektowanie części do druku 3D','3D design for printing'],
  ]
  for(const [id,pl,english] of questions)it(id+' routes short product questions in two languages',()=>{
    for(const en of [false,true]){
      const q=en?english:pl,reply=advice(q,en)
      expect(reply?.context?.area,q).toBe(id)
      expect(reply?.answer,q).toContain('?')
      expect(reply?.choices?.length).toBeGreaterThanOrEqual(2)
    }
  })
})
