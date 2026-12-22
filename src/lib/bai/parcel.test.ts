import {describe,expect,it} from 'vitest'
import {assessShipments,historySample,cartons,contract,fit,shipmentPlan,quote} from './parcel'

describe('Order history to carton recommendation',()=>{
  it('groups matching shipments, only prices verified matches, and counts every exception once',()=>{
    const result=shipmentPlan
    expect(result.summary).toEqual({matched:240,weightOrSize:36,protection:14,incomplete:10})
    expect(result.share).toBe(80)
    expect(result.recommendation?.carton.outside).toEqual([46,35,26])
    expect(result.recommendation).toMatchObject({delta:395,subtotal:94800})
    expect(result.current.total).toBe(2340)
    expect(result.recommendation?.price.total).toBe(1945)
  })
  it('respects interior dimensions, padding, orientation and strict tariff cutoffs',()=>{
    expect(fit([42,31,22],cartons[0])).toBe(true)
    expect(fit([42,31,22],cartons[1])).toBe(false)
    expect(fit([42,31,22],cartons[2])).toBe(true)
    expect(fit([22,31,42],cartons[2])).toBe(false)
    expect(quote({...cartons[0],outside:[50,36,26]},contract).fee).toBe(0)
    expect(quote({...cartons[0],outside:[50.1,36,26]},contract).fee).toBe(340)
  })
  it('deduplicates shipments, excludes repeats with conflicting measurements and ignores unverifiable inputs',()=>{
    const first=historySample[0]
    const incoming=[first,{...first}, {...first,id:'missing',load:null},{...first,id:'bad',load:[-12,31,22] as const}]
    expect(assessShipments(incoming).summary).toMatchObject({matched:1,incomplete:2})
    const conflict=assessShipments([...incoming,{...first,load:[41,33,23]}])
    expect(conflict.summary).toMatchObject({matched:0,incomplete:3})
    expect(conflict.recommendation).toBeNull()
  })
  it('recomputes the decision when another load becomes dominant, or the costs change',()=>{
    const other=historySample.filter(s=>s.load?.[0]===50)
    expect(other).toHaveLength(36)
    expect(assessShipments(other).recommendation).toBeNull()
    expect(assessShipments([]).share).toBe(0)
    expect(assessShipments(historySample,{...contract,fee:0}).recommendation?.delta).toBe(55)
    expect(assessShipments(historySample,contract,[cartons[0],cartons[1]])?.recommendation).toBeNull()
    expect(assessShipments(historySample,contract,cartons.map((c,i)=>i?{...c,material:2000}:c)).recommendation).toBeNull()
  })
})
