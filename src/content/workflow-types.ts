import type { AreaKey } from "./operations"

export type Trial={
  verdict:"check"|"pass"|"hold"
  label:string
  input:string
  reaction:string
}
export type Story={
  title:string
  description:string
  question:string
  reply:string
  scope:string
  source:string
  owner:string
  measure:string
  skip:string
  trials:Trial[]
  examples:[string,string][]
  faq:[string,string][]
  related:AreaKey[]
}
