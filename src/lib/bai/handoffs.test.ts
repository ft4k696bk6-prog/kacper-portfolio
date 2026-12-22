import { describe,expect,it } from 'vitest'
import { handoffs } from './handoffs'
import { include,modules,readSelection,removeFrom,selectionParams,type Selection } from './selection'

describe('public B-AI workspace',()=>{
  it('connects each of the 1,013 possible groups without permission leaks or click-order effects',()=>{
    let count=0
    for(let n=1;n<2**modules.length;n++){
      const group=modules.filter((_,i)=>n&(1<<i))
      if(group.length<2)continue
      const pl=handoffs(group,false)
      const en=handoffs([...group].reverse(),true)
      const all=new Set(pl.flatMap(({from,to})=>from?[from,to]:[to]))
      expect(all).toEqual(new Set(group))
      expect(en.map(({from,to,field})=>[from,to,field])).toEqual(pl.map(({from,to,field})=>[from,to,field]))
      expect(pl.every(({message,from,to},i)=>from!==to&&from!=='hiring'&&message!==en[i].message)).toBe(true)
      if(all.has('hiring'))expect(pl.at(-1)).toMatchObject({to:'hiring',private:true,from:all.has('mailroom')?'mailroom':undefined})
      count++
    }
    expect(count).toBe(1013)
  })
  it('links one order across the five relevant teams and explains the invoice',()=>{
    const team=handoffs(['cases','mailroom','packing','bill','quality'],false)
    expect(team.map(step=>[step.from,step.to])).toEqual([['mailroom','cases'],['cases','quality'],['quality','packing'],['packing','bill']])
    expect(team[0].message).toContain('RMA-024')
    expect(team[3].message).toContain('3,40 zł')
  })
  it('keeps focus and selection separate in both locales',()=>{
    let selection:Selection={ids:[]}
    for(const key of modules)selection=include(selection,key)
    selection=include(selection,'quote',true)
    expect(selection.ids).toHaveLength(10)
    for(const english of [false,true]){
      const params=selectionParams('quote',selection,true,english)
      expect(readSelection(params.toString(),'quote')).toEqual(selection)
      expect(params.get('view')).toBe('engineering')
      expect(params.get(english?'workflow':'example')).toBe('quote')
    }
    const result=removeFrom(selection,'quote','quote')
    expect(result.selection.ids).toHaveLength(9)
    expect(result.key).toBe('payments')
    expect(result.selection.detail).toBe(false)
    expect(removeFrom({ids:['bill']},'bill','bill').key).toBe('map')
  })
  it('decodes only known public ids and deduplicates all entries',()=>{
    expect(readSelection('?modules=cases,cases,finance,__proto__,%3Csvg%3E,hiring,&mode=detail','packing'))
      .toEqual({ids:['cases','hiring','packing'],detail:true})
  })
})
