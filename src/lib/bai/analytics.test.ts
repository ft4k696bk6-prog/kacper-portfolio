import {afterEach, describe, expect, it, vi} from 'vitest'
import {baiEvent} from './analytics'
import {episodes} from './factory'

const gtag=vi.fn()
function setup(value='accepted',hostname='bernecki.dev',local=false){
  vi.stubGlobal('localStorage',{getItem:()=>value})
  vi.stubGlobal('window',{gtag})
  vi.stubGlobal('document',{documentElement:{hasAttribute:()=>local}})
  vi.stubGlobal('location',{hostname,pathname:'/en/case-studies/b-ai',search:'?q=secret',hash:'#ask-work-claims'})
}
afterEach(()=>{vi.unstubAllGlobals();gtag.mockClear()})
describe('consent and event minimisation',()=>{
  it('measures overview choices, never the draft or URL parameters',()=>{
    for(const action of ['bai_intro_chat','bai_intro_select','bai_intro_explore'] as const) {
      setup('rejected')
      expect(baiEvent(action,'bill')).toBeFalsy()
      setup()
      expect(baiEvent(action,'client name' as never)).toBeFalsy()
      expect(baiEvent(action,'packing')).toBe(true)
      expect(gtag).toHaveBeenLastCalledWith('event',action,{page_path:'/en/case-studies/b-ai',language:'en',content_id:'packing'})
    }
    expect(gtag).toHaveBeenCalledTimes(3)
  })
  it('only confirms delivery to a present tag after opt-in',()=>{
    setup('rejected')
    expect(baiEvent('bai_canvas_view')).toBeFalsy()
    setup()
    vi.stubGlobal('window',{})
    expect(baiEvent('bai_dashboard_view')).toBeFalsy()
    setup()
    gtag.mockImplementationOnce(()=>{throw new Error('adblock')})
    expect(baiEvent('bai_canvas_view')).toBeFalsy()
    expect(baiEvent('bai_canvas_view')).toBe(true)
    expect(gtag).toHaveBeenCalledTimes(2)
  })
  it('tracks a 3D demo without contact or symptom fields and only after consent',()=>{
    for(const action of ['bai_service_view','bai_service_note'] as const){
      setup('rejected')
      baiEvent(action)
      setup('accepted','bernecki.dev',true)
      baiEvent(action)
      setup()
      baiEvent(action)
    }
    expect(gtag.mock.calls).toEqual(['bai_service_view','bai_service_note'].map(name=>['event',name,{page_path:'/en/case-studies/b-ai',language:'en'}]))
  })
  it('only emits a pre-defined action and non-personal identifier on production after opt-in',()=>{
    for(const consent of ['','rejected','true','pending']){
      setup(consent)
      baiEvent('bai_map_open')
    }
    setup('accepted','preview.chatgpt.site')
    baiEvent('bai_chart_pin','mailroom')
    setup('accepted','bernecki.dev',true)
    baiEvent('bai_canvas_view')
    setup()
    baiEvent('bai_chart_pin','personal text' as never)
    baiEvent('free chat' as never)
    expect(gtag).not.toHaveBeenCalled()
    baiEvent('bai_workflow_open','cases')
    expect(gtag.mock.calls).toEqual([['event','bai_workflow_open',{page_path:'/en/case-studies/b-ai',language:'en',content_id:'cases'}]])
  })
  it('keeps the fixed set in sync with all examples and excludes search, hash and calculator inputs',()=>{
    setup()
    const ids=Object.keys(episodes(false)) as (keyof ReturnType<typeof episodes>)[]
    for(const id of ids)baiEvent('bai_workflow_open',id)
    for(const name of ['bai_gallery_open','bai_calc_start','bai_plan_download','bai_work_trial','bai_map_open','bai_canvas_view','bai_technical_view'] as const)baiEvent(name)
    expect(gtag).toHaveBeenCalledTimes(ids.length+7)
    expect(JSON.stringify(gtag.mock.calls)).not.toMatch(/secret|ask-work-/)
    gtag.mockImplementationOnce(()=>{throw new Error('adblock')})
    expect(()=>baiEvent('bai_chart_pin','campaign')).not.toThrow()
  })
})
