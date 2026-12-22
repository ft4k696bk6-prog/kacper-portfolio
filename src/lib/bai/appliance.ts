// An observation is a pair of finite IDs. No contact data, uploads, diagnosis
// or free-text input are part of the service example.
type Pair = readonly [string,string]
type Symptom={label:Pair,question:Pair}
type Component={label:Pair,position:[number,number,number],symptoms:[Symptom,Symptom]}

export const machine={
  display:{
    label:['Wyświetlacz','Display'],position:[.12,2.66,1.598],
    symptoms:[
      {label:['Na ekranie pojawia się błąd','An error appears on screen'],
        question:['Jaki dokładnie komunikat był widoczny na ekranie?','What was the exact message on the screen?']},
      {label:['Ekran pozostał ciemny','The screen stayed dark'],
        question:['Czy przed zgaśnięciem ekranu był widoczny jakiś komunikat?','Was there a message before the screen went dark?']},
    ],
  },
  outlet:{
    label:['Wylewka kawy','Coffee spout'],position:[.14,1.56,1.126],
    symptoms:[
      {label:['Kawa leci tylko z jednej strony','Coffee comes out on one side'],
        question:['Z której strony nie wypływała kawa, patrząc od przodu?','Facing the machine, which side had no flow?']},
      {label:['Kawa nie trafia do filiżanki','No coffee reaches the cup'],
        question:['Czy przy ostatniej próbie woda trafiła do tacki?','Did water collect in the tray on the last attempt?']},
    ],
  },
  steam:{
    label:['Dysza pary','Steam wand'],position:[-.631,1.282,1.155],
    symptoms:[
      {label:['Mleko się nie spienia','Milk no longer froths'],
        question:['Czy problem pojawił się nagle, czy piana stopniowo zanikała?','Did this start suddenly or did frothing get weaker over time?']},
      {label:['Z dyszy kapała woda','Water dripped from the wand'],
        question:['Czy woda kapała także po zakończeniu spieniania?','Did the dripping continue after frothing stopped?']},
    ],
  },
  tray:{
    label:['Tacka ociekowa','Drip tray'],position:[.75,.43,1.27],
    symptoms:[
      {label:['Pod ekspresem jest woda','There is water under the machine'],
        question:['Gdzie woda pojawiła się po raz pierwszy?','Where did you first see water?']},
      {label:['Tacka szybko się zapełnia','The tray fills up quickly'],
        question:['Po ilu napojach tacka była ostatnio pełna?','How many drinks had you made when the tray last filled up?']},
    ],
  },
} as const satisfies Record<string,Component>

export type LocationKey=keyof typeof machine
export const locations=Object.keys(machine) as LocationKey[]
export type Observation={part:LocationKey,index:0|1}

export function textOf(note:Observation,en:boolean){
  const area=machine[note.part]
  const problem=area.symptoms[note.index]
  const i=en?1:0
  return {part:area.label[i],symptom:problem.label[i],question:problem.question[i]}
}

export function projectPoint(id:LocationKey,width:number,height:number,angle:number,tilt:number,model:boolean){
  const [x,y,z]=machine[id].position
  const rad=angle*Math.PI/180, up=tilt*Math.PI/180
  const scale=model?Math.min(width,height)/4.85:Math.min(width,height*1.2)/5.1
  const horizontal=x*Math.cos(rad)-z*Math.sin(rad)
  const vertical=(y-1.668)*Math.cos(up)-(x*Math.sin(rad)+z*Math.cos(rad))*Math.sin(up)
  return [width/2+horizontal*scale,height/2-vertical*scale]
}
