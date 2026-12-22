import type {Design,Family} from '@/lib/bai/gallery'
export const titles:Record<Family,[string,string]>={
 area:['Obszary','Areas'],bar:['Słupki','Bars'],line:['Linie','Lines'],composed:['Mieszane','Combined'],pie:['Kołowe','Pie'],
 radial:['Radialne','Radial'],heatmap:['Mapy ciepła','Heatmaps'],radar:['Radarowe','Radar'],sankey:['Przepływy','Flows'],
}
const names:Record<string,string>={
 'animated-dashed-stroke':'Ruchoma linia przerywana','base':'Klasyczny','bg-4-pointed-star':'Gwiazdki','bg-bubbles':'Bąbelki',
 'bg-cross-hatch':'Krzyżujące się linie','bg-diagonal-lines':'Ukośne linie','bg-dots':'Tło z kropek','bg-falling-triangles':'Trójkąty',
 'bg-grid':'Siatka','bg-overlapping-circles':'Okręgi','bg-plus':'Plusy','bg-tiny-checkers':'Szachownica','bg-wiggle-lines':'Fale',
 'blocks-variant':'Segmenty','brush':'Wybór zakresu','buffer':'Margines','bump-curve':'Łuk','bump-curve-type':'Łagodny łuk',
 'chart-config-default':'Prosta legenda','chart-config-icons':'Ikony w legendzie','circle-grid':'Okrągła siatka',
 clickable:'Wybór dnia','dashed-stroke':'Linia przerywana','default-type':'Dwie serie','default-variant':'Pełny kolor',
 donut:'Pierścień','dot-border':'Obrys punktu','dot-colored-border':'Kolorowy obrys','dot-default':'Punkty','dot-ping':'Pulsujące punkty',
 dots:'Punkty danych','dotted-area-variant':'Wypełnienie kropkami','duotone-reverse-variant':'Odwrócony dwuton','duotone-variant':'Dwa odcienie',
 'expandable-variant':'Rozwijane słupki','expanded-type':'Udział w procentach',glowing:'Poświata','glowing-desktop':'Blask pierwszej serii',
 'glowing-mobile':'Blask drugiej serii','gradient-area-variant':'Cieniowanie','gradient-colors':'Wiele odcieni','gradient-colors-bump':'Wielobarwny łuk',
 'gradient-reverse-area-variant':'Odwrócony gradient','gradient-variant':'Gradient','hatched-area-variant':'Kreskowanie','hatched-variant':'Kreskowanie',
 'horizontal-layout':'Poziomo','hover-highlight':'Podświetlenie serii','hover-reveal':'Odkrywanie kursorem','labeled-nodes':'Opisane węzły',
 labels:'Etykiety','legend-circle':'Legenda z kołami','legend-circle-outline':'Legenda z okręgami','legend-horizontal-bar':'Poziome znaczniki',
 'legend-rounded-square':'Zaokrąglone pola','legend-rounded-square-outline':'Zaokrąglone obrysy','legend-square':'Kwadraty',
 'legend-vertical-bar':'Pionowe znaczniki','lines-area-variant':'Pasy','lines-variant':'Linie','loading-state':'Animacja ładowania',
 'max-highlight':'Wyróżnione maksimum','monday-start':'Od poniedziałku','monotoney-curve-type':'Wygładzona krzywa',
 'outside-labels':'Opisy na zewnątrz','overlapping-padded':'Nachodzące wycinki',padded:'Rozsunięte wycinki','percent-type':'Procenty',
 'rounded-cells':'Zaokrąglone pola','semi-variant':'Półkole','solid-area-variant':'Pełne wypełnienie','solid-labeled-nodes':'Opisane przepływy',
 'solid-link-variant':'Pełny kolor','solid-stroke':'Linia ciągła','source-link-variant':'Kolory źródeł','stacked-type':'Skumulowany',
 'step-curve-type':'Schodki','stripped-variant':'Paski','svg-renderer':'Wektorowy SVG',thresholds:'Progi kolorów',
 'tooltip-default':'Dymek z wartościami','tooltip-frosted-glass':'Matowe szkło','year-range':'Kalendarz w zakresie',
}
export function designTitle(entry:Design,en:boolean){
 if(!en&&names[entry.key])return names[entry.key]
 if(entry.key==='base')return 'Classic'
 return entry.key.replace('-variant','').replace('desktop','first series').replace('mobile','second series').replace('monotoney','smooth')
   .replace('bg-','background-').replace('stripped','striped').replace('year-range','calendar-range').replace('svg-','SVG-')
   .replaceAll('-',' ').replace(/^./,k=>k.toUpperCase())
}
