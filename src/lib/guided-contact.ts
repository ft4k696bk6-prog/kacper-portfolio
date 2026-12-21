// Client transport shared by the portfolio and the B-AI contact sheet.
const ENDPOINT = '/api/contact/send?guided=1';
// Keep both forms within the guided-contact service's detail field limit.
export const CONTACT_DETAIL_LIMIT = 500;
type Phase='capture'|'category'|'details';
type Proof={nonce:string;expiresAt:number;signature:string;difficulty:number;solution:number};
export type Session={requestId:string;editToken:string;startedAt:number};
export const newSession=():Session=>({requestId:crypto.randomUUID(),editToken:Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join(''),startedAt:Date.now()});
export async function proof():Promise<Proof>{
 const r=await fetch(ENDPOINT+'&challenge=1',{cache:'no-store'});
 if(!r.ok)throw Error('challenge_unavailable');
 const v=await r.json() as Partial<Proof>;
 if(typeof v.nonce!=='string'||!/^[a-f0-9]{32}$/.test(v.nonce)||typeof v.expiresAt!=='number'||typeof v.signature!=='string'||!/^[a-f0-9]{64}$/.test(v.signature)||v.difficulty!==14)throw Error('challenge_invalid');
 const enc=new TextEncoder();
 for(let solution=0;solution<=500000;solution++){
  const d=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(v.nonce+':'+solution)));
  if(d[0]===0&&(d[1]&0xfc)===0)return {...v,solution} as Proof;
 }
 throw Error('challenge_failed');
}
export async function post(phase:Phase,session:Session,payload:Record<string,unknown>){
 const r=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({phase,requestId:session.requestId,editToken:session.editToken,...payload})});
 const data=await r.json().catch(()=>null);
 if(!r.ok||data?.ok!==true||data?.saved!==true)throw Error('not_saved');
 return data;
}
