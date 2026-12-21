/** Accept either decimal separator and plain or grouped digits pasted from a table. */
export function readParameter(raw:string, decimals:number) {
  const clean = raw.trim().replace(/[\u00A0\u202F]/g," ");
  if(!/^(?:\d+|\d{1,3}(?: \d{3})+)(?:[,.]\d+)?$/.test(clean)) return NaN;
  if((clean.split(/[,.]/)[1]?.length ?? 0) > decimals) return NaN;
  return Number(clean.replace(/ /g,"").replace(",","."));
}
