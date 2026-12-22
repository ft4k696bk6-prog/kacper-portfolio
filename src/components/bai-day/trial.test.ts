import {describe,expect,it} from 'vitest'
import {exercise,sampleCases,sampleManifest} from './trial'
import {quote} from './accounts'
import {queue} from './model'

describe('pilot walk-through',()=>{
  for (const en of [false,true])for(const key of ['claims','parcels','invoices'] as const){
    it('uses one local extract with 12 distinct examples '+key+' '+(en?'EN':'PL'),()=>{
      const v=exercise(en,key)
      expect(v.rows).toHaveLength(12)
      expect(new Set(v.rows.map(x=>x[0])).size).toBe(12)
      expect(v.rows.every(x=>x.length===v.columns.length)).toBe(true)
      expect(v.options[v.safe]).toBeTruthy()
      expect(v.outcomes).toHaveLength(2)
      expect(JSON.stringify(v)).not.toMatch(/https?:|@|IT-shop|Pracuj\.pl/i)
    })
  }
  it('keeps the most important deadline, an unrelated reminder and a missing date distinct',()=>{
    const v=exercise(false,'claims')
    expect(v.rows[0][0]).toBe(queue(false)[0].id)
    expect(v.rows.at(-1)?.[0]).toBe(queue(true)[0].id)
    expect(v.outcomes.map(x=>x.value)).toEqual(['12 → 1','1 / 12'])
    expect(sampleCases.find(c=>c.due===null)?.id).toBe('RMA-124')
  })
  it('excludes the unweighed parcel and keeps the discrepancy',()=>{
    expect(exercise(true,'parcels').outcomes.map(x=>x.value)).toEqual(['PLN 3.40','11 / 12'])
    expect(sampleManifest.filter(x=>!quote(x)).map(x=>x.id)).toEqual(['P-323'])
  })
  it('isolates suspect attachments and recruitment examples',()=>{
    const v=exercise(false,'invoices')
    expect(v.outcomes.map(x=>x.value)).toEqual(['3 / 12','4'])
    expect(v.rows.find(x=>x[0]==='HR-03')?.[2]).toBe('Tylko kadry')
    expect(v.rows.find(x=>x[0]==='X-31')?.[2]).toBe('Kwarantanna')
  })
})
