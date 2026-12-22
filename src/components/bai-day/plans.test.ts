import { afterEach, describe, expect, it, vi } from 'vitest'
import { baiEvent } from '../../lib/bai/analytics'
import { localPlan, plans, sequence } from './plans'
import { read, subjects, type Subject } from './model'

describe('private pilot plan',()=>{
  afterEach(()=>vi.unstubAllGlobals())
  for(const en of [false,true])for(const key of Object.keys(subjects) as Subject[]){
    it('saves only the approved plan '+key+' in '+(en?'English':'Polish'),()=>{
      const note=localPlan(en,key)
      expect(note).toContain(read(en,subjects[key]))
      for(const [field] of sequence) expect(note).toContain(read(en,plans[key][field]))
      expect(note).toContain(en?'Implementation plan':'Plan wdrożenia')
      expect(note).not.toMatch(/pilot|piloci|trial|10–20/i)
      expect(note).not.toMatch(/RMA-024|IT-shop|FV-78|https?:|@/i)
      for(const other of Object.keys(subjects) as Subject[])if(other!==key)expect(note).not.toContain(read(en,plans[other].title))
    })
  }
  it.each([
    ['localhost','accepted',false],
    ['private-preview.example','accepted',false],
    ['bernecki.dev','rejected',false],
    ['bernecki.dev','',false],
    ['bernecki.dev','accepted',true],
  ] as const)('gates only the fixed download event on %s with consent %s',(hostname,consent,enabled)=>{
    const gtag=vi.fn()
    const pathname='/en/case-studies/b-ai'
    vi.stubGlobal('localStorage',{getItem:()=>consent})
    vi.stubGlobal('location',{hostname,pathname,search:'?q=private-query',hash:'#pilot'})
    vi.stubGlobal('window',{gtag})
    baiEvent('bai_setup_download','setup')
    expect(gtag).toHaveBeenCalledTimes(enabled?1:0)
    if(enabled)expect(gtag.mock.calls[0]).toEqual(['event','bai_setup_download',{page_path:pathname,language:'en',content_id:'setup'}])
  })
})
