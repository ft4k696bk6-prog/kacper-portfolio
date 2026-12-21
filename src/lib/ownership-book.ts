import { strToU8,zipSync } from "fflate";
import { compareOwnership, costLabels, currencies, feeLimit, monthLimit, ownershipNames, seatLimit, type Currency } from "./ownership";

const excel = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const documentRels = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const packageRels = "http://schemas.openxmlformats.org/package/2006/relationships";
function escapeXML(v:string) {
  return v.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
}
function cell(ref:string, value:string|number, style=0, formula?:string) {
  const open = '<c r="'+ref+'" s="'+style+'"';
  if (typeof value === "number") return open+'>'+(formula ? '<f>'+escapeXML(formula)+'</f>' : "")+'<v>'+value+'</v></c>';
  return open+' t="inlineStr"><is><t>'+escapeXML(value)+'</t></is></c>';
}
function row(id:number,cells:string[],ht=23) {
  return '<row r="'+id+'" ht="'+ht+'" customHeight="1">'+cells.join("")+'</row>';
}
function rel(id:number,type:string,target:string) {
  return '<Relationship Id="rId'+id+'" Type="'+documentRels+'/'+type+'" Target="'+target+'"/>';
}

const styles = '<styleSheet xmlns="'+excel+'">'+
  '<fonts count="5">'+[["1D2931",11],["FFFFFF",16],["FFFFFF",11],["10468B",12],["133A31",12]].map(([color,size],i) =>
    '<font>'+(i?'<b/>':'')+'<sz val="'+size+'"/><color rgb="FF'+color+'"/><name val="Calibri"/></font>').join("")+'</fonts>'+
  '<fills count="7"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+
    ["15232F","294052","E5F0FF","CEEDDF","EFF3F5"].map(color =>
      '<fill><patternFill patternType="solid"><fgColor rgb="FF'+color+'"/><bgColor indexed="64"/></patternFill></fill>').join("")+'</fills>'+
  '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>'+
  '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'+
  '<cellXfs count="10">'+[
    [0,0,0],[1,2,0],[2,3,0],[3,4,0],[3,4,4],[4,5,4],[0,6,4],[0,6,0],[0,0,4],[4,5,0],
  ].map(([font,fill,num])=>'<xf numFmtId="'+num+'" fontId="'+font+'" fillId="'+fill+'" borderId="0" xfId="0" applyFont="1" applyFill="1" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="'+(num?"right":"left")+'" vertical="center" indent="1" wrapText="1"/></xf>').join("")+
  '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

function sheet(options:{rows:string[]; widths:number[]; freeze:number; merged:string[]; validations?:string}) {
  const { rows,widths,freeze,merged,validations }=options;
  return '<worksheet xmlns="'+excel+'"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>'+
    '<sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="'+freeze+'" topLeftCell="A'+(freeze+1)+'" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'+
    '<sheetFormatPr defaultRowHeight="23"/><cols>'+widths.map((w,j)=>'<col min="'+(j+1)+'" max="'+(j+1)+'" width="'+w+'" customWidth="1"/>').join("")+'</cols>'+
    '<sheetData>'+rows.join("")+'</sheetData>'+
    '<mergeCells count="'+merged.length+'">'+merged.map(ref=>'<mergeCell ref="'+ref+'"/>').join("")+'</mergeCells>'+
    (validations||"")+'<pageMargins left="0.35" right="0.35" top="0.4" bottom="0.4" header="0.2" footer="0.2"/>'+
    '<pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="1"/></worksheet>';
}

// Only constrained numeric inputs and a currency enum reach the workbook.
// Formulas are fixed, with cached values for read-only file previews.
export function ownershipWorkbook(offers:number[][],seats:number,months:number,unit:Currency,en:boolean) {
  const model=compareOwnership(offers,seats,months);
  if(!model || !currencies.includes(unit)) throw Error("Invalid comparison");
  const i=en?1:0;
  const t=(pl:string,eng:string)=>en?eng:pl;
  const tab=t("Koszty","Costs");
  const timeline=t("Miesiące","Months");
  const label=t("Porównanie kosztów oprogramowania","Software cost comparison");
  const columns=["B","C","D"];
  const cols=(fn:(col:string,k:number)=>string)=>columns.map(fn);
  const title=(n:number,s:string,style=7,height=35)=>row(n,[cell("A"+n,s,style)],height);
  const rows=[
    title(1,label+"    /    bernecki.dev",1,42),
    title(2,t("Uzupełnij niebieskie pola kwotami netto. Wpisz 0, gdy nie ma opłaty. Wszystkie warianty powinny obejmować ten sam zakres.",
      "Edit the blue cells using amounts before tax. Enter 0 for no fee. Compare equivalent work and service levels in all three columns.")),
    row(3,[cell("A3",t("Założenia","Assumptions"),2),cell("B3",t("Miesiące","Months"),2),cell("C3",t("Użytkownicy","Users"),2),cell("D3",t("Waluta","Currency"),2)]),
    row(4,[cell("A4",t("Wspólne dla trzech ofert","Applies to all three options")),cell("B4",months,3),cell("C4",seats,3),cell("D4",unit,3)]),
    title(5,t("Zmiana waluty zmienia wyłącznie oznaczenie kwot. Wprowadź oferty przeliczone na jedną walutę.",
      "The currency field changes the label only. Enter all quotes in the same currency.")),
    row(6,[cell("A6",t("Składniki ceny","Price components"),2),...cols((col,k)=>cell(col+6,ownershipNames[k][i],2))],30),
    ...costLabels.map((label,j)=>row(j+7,[cell("A"+(j+7),label[i],j%2?7:0),...cols((col,k)=>cell(col+(j+7),offers[k][j],4))],27)),
    row(12,[cell("A12",t("Koszt miesięczny","Monthly cost"),7),...cols((c,k)=>cell(c+12,model.plans[k].monthly/100,6,
      'IF(COUNT('+c+'8:'+c+'10,$C$4)=4,ROUND('+c+'8+'+c+'9*$C$4+'+c+'10,2),"")'))]),
    row(13,[cell("A13",t("Suma za wybrany okres","Total for the selected period"),9),...cols((c,k)=>cell(c+13,model.current.amounts[k]/100,5,
      'IF(COUNT('+c+'7,'+c+'11,'+c+'12,$B$4)=4,ROUND('+c+'7+'+c+'11+'+c+'12*$B$4,2),"")'))],33),
    row(14,[cell("A14",t("Różnica do najniższej sumy","Above the lowest total"),7),...cols((c,k)=>cell(c+14,(model.current.amounts[k]-model.current.low)/100,6,
      'IF(COUNT($B13:$D13)=3,ROUND('+c+'13-MIN($B13:$D13),2),"")'))],27),
    title(16,t("Przed podpisaniem umowy","Questions before you sign"),2,27),
    title(17,t("1. Czy wdrożenie obejmuje migrację, konfigurację, szkolenie i test odbioru? Czy każda oferta zakłada tę samą liczbę stanowisk?",
      "1. Does setup include migration, configuration, training and acceptance testing? Does each quote cover the same number of users?")),
    title(18,t("2. Kto ponosi koszty serwera, płatnych połączeń z innymi systemami i poprawek? Upewnij się, że nie liczysz ich dwukrotnie.",
      "2. Who pays for hosting, metered integrations and changes? Make sure you have counted each expense only once."),0),
    title(19,t("3. W jakim formacie odbierzesz historię i załączniki? Sprawdź okres wypowiedzenia, minimalną długość umowy i cenę eksportu.",
      "3. How will you receive records and attachments? Confirm notice periods, minimum terms and exit fees.")),
    title(20,t("Arkusz Miesiące porównuje koszt zakończenia współpracy po każdym miesiącu. Zakłada stałe ceny i wielkość zespołu. Nie uwzględnia inflacji, dyskontowania ani przyszłych korzyści.",
      "The Months sheet compares ending the contract after each month. Prices and team size stay fixed. Inflation, discounting and future benefits are excluded."),0,44),
    title(21,"https://bernecki.dev"+t("/narzedzia/kalkulator-kosztow-oprogramowania","/en/tools/software-cost-comparison"),7,26),
  ];
  const valid=(ref:string,type:string,min:number,max:number)=>'<dataValidation type="'+type+'" showErrorMessage="1" sqref="'+ref+'"><formula1>'+min+'</formula1><formula2>'+max+'</formula2></dataValidation>';
  const validations='<dataValidations count="4">'+valid("B4","whole",1,monthLimit)+valid("C4","whole",1,seatLimit)+
    valid("B7:D11","decimal",0,feeLimit)+'<dataValidation type="list" showErrorMessage="1" sqref="D4"><formula1>"'+currencies.join(",")+'"</formula1></dataValidation></dataValidations>';
  const details=[
    title(1,t("Koszt po każdym miesiącu","Cost at the end of each month"),1,34),
    row(2,[cell("A2",t("Miesiąc","Month"),2),...cols((c,k)=>cell(c+2,ownershipNames[k][i],2)),cell("E2",t("Minimum","Lowest"),2)],24),
    ...model.sequence.map(({month,amounts,low})=>{
      const n=month+2,style=month%2===0?6:8;
      return row(n,[cell("A"+n,month,month%2===0?7:0),...cols((c,k)=>{
        const col=tab+"!"+c;
        return cell(c+n,amounts[k]/100,style,'IF(COUNT('+col+'7,'+col+'11,'+col+'12)=3,ROUND('+col+'7+'+col+'11+$A'+n+'*'+col+'12,2),"")');
      }),cell("E"+n,low/100,5,'IF(COUNT(B'+n+':D'+n+')=3,MIN(B'+n+':D'+n+'),"")')],16);
    }),
  ];
  const mainType='application/vnd.openxmlformats-officedocument.spreadsheetml.';
  const files:Record<string,string>={
    "[Content_Types].xml":'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+
      ["workbook","styles","worksheets/sheet1","worksheets/sheet2"].map((p,k)=>'<Override PartName="/xl/'+p+'.xml" ContentType="'+mainType+(k===0?"sheet.main":k===1?"styles":"worksheet")+'+xml"/>').join("")+'</Types>',
    "_rels/.rels":'<Relationships xmlns="'+packageRels+'">'+rel(1,"officeDocument","xl/workbook.xml")+'</Relationships>',
    "xl/workbook.xml":'<workbook xmlns="'+excel+'" xmlns:r="'+documentRels+'"><bookViews><workbookView/></bookViews><sheets><sheet name="'+tab+'" sheetId="1" r:id="rId1"/><sheet name="'+timeline+'" sheetId="2" r:id="rId2"/></sheets><calcPr calcId="190000" fullCalcOnLoad="1"/></workbook>',
    "xl/_rels/workbook.xml.rels":'<Relationships xmlns="'+packageRels+'">'+rel(1,"worksheet","worksheets/sheet1.xml")+rel(2,"worksheet","worksheets/sheet2.xml")+rel(3,"styles","styles.xml")+'</Relationships>',
    "xl/styles.xml":styles,
    "xl/worksheets/sheet1.xml":sheet({rows,widths:[37,23,23,24],freeze:4,merged:[1,2,5,16,17,18,19,20,21].map(n=>"A"+n+":D"+n),validations}),
    "xl/worksheets/sheet2.xml":sheet({rows:details,widths:[15,23,23,24,22],freeze:2,merged:["A1:E1"]}),
  };
  return zipSync(Object.fromEntries(Object.entries(files).map(([name,value])=>
    [name,strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+value)])),{ level:6, mtime:new Date(2026,11,21) });
}
