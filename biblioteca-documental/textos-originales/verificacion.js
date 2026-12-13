"use strict";
(function(root){
 const expected=Object.freeze({TAHOT:[39,929,23261],HEB_OT_PLUS:[39,928,23191],GRK_OT_PLUS:[39,928,22905],TAGNT:[27,260,7958],GRK_NT_WH_PLUS:[27,260,7957]});
 const samples=Object.freeze({TAHOT:[["GEN","1","1"]],HEB_OT_PLUS:[["GEN","1","1"]],GRK_OT_PLUS:[["GEN","1","1"],["GEN","1","2"],["GEN","1","3"],["GEN","1","4"],["GEN","1","6"],["EXO","1","1"],["ZEC","1","1"]],TAGNT:[["JHN","1","1"]],GRK_NT_WH_PLUS:[["MAT","1","24"],["MAT","1","25"],["JHN","1","1"]]});
 async function audit(reader,M,L,guard=()=>{},progress=()=>{}){
  const editions=[];let done=0;const total=M.editions.reduce((s,e)=>s+e.books.length,0);
  for(const ed of M.editions){
   guard();const result={id:ed.id,expected:expected[ed.id],books:0,chapters:0,coordinates:0,omissions:0,annotatedVerses:0,strongVerses:0,morphVerses:0,missingText:0,projectedVerses:0,unresolvedVerses:0,annotationConflicts:0,visibleAnnotationVerses:0,segmentedVerses:0,editorialHeadings:0,multipleAnalysisVerses:0,omissionReferences:[],unannotatedReferences:[],readingIncidences:[],bookResults:[],errors:[],samples:[]};
   let books=[];
   try{books=M.books(reader,ed)}catch{result.errors.push({stage:"inventory",code:"INVENTARIO_NO_CONFORME"})}
   for(const book of books){
    guard();
    try{
     const b=await M.load(reader,ed.id,book);guard();
     result.books++;result.chapters+=b.chapters.size;result.coordinates+=b.count;
     const br={book,chapters:b.chapters.size,coordinates:b.count,omissions:0,issues:0};result.bookResults.push(br);
     for(const rows of b.chapters.values())for(const row of rows){
      if(row.omitted){result.omissions++;br.omissions++;result.omissionReferences.push({book,chapter:row.chapter,verse:row.verse});continue}
      if(!row.text.trim()){result.missingText++;br.issues++;result.readingIncidences.push({book,chapter:row.chapter,verse:row.verse,codes:["TEXTO_AUSENTE"]});continue}
      const profile={...ed,book,chapter:row.chapter,verse:row.verse};
      const projection=L.project(row.text,row.tokens,profile);
      if(projection.mode==="docx-annotated")result.projectedVerses++;
      if(projection.mode==="segmented")result.segmentedVerses++;
      if(projection.mode==="separate"&&(/(?:[HG]\d+|[A-Z]{1,5}-[A-Z0-9]+|\b(?:PREP|CONJ|PRT)\b)/.test(row.text)||projection.tokens.length))result.unresolvedVerses++;
      result.annotationConflicts+=projection.conflicts||0;
      const issues=L.readingIssues(row.text,row.tokens,profile,projection);
      if(issues.length){br.issues++;result.readingIncidences.push({book,chapter:row.chapter,verse:row.verse,codes:issues,diagnostic:L.diagnostic(row.text,row.tokens,ed,projection)})}
      if(issues.includes("ANOTACION_VISIBLE"))result.visibleAnnotationVerses++;
      const tokens=projection.tokens;
      if(projection.editorialHeading)result.editorialHeadings++;
      if(tokens.some(t=>Array.isArray(t.source_analyses)&&t.source_analyses.length>1))result.multipleAnalysisVerses++;
      if(tokens.length)result.annotatedVerses++;else result.unannotatedReferences.push({book,chapter:row.chapter,verse:row.verse,diagnostic:L.diagnostic(row.text,row.tokens,ed,projection)});
      if(tokens.some(t=>L.codeLinks(t).length))result.strongVerses++;
      if(tokens.some(t=>L.tokenDetails(t).morph.length))result.morphVerses++;
     }
     for(const [code,ch,v] of samples[ed.id].filter(x=>x[0]===book)){
      const rows=b.chapters.get(ch)||[],matches=rows.filter(r=>r.verse===v&&!r.omitted&&r.text.trim());
      const annotated=matches.some(r=>L.project(r.text,r.tokens,{...ed,book,chapter:r.chapter,verse:r.verse}).tokens.some(t=>L.surface(t)&&L.codeLinks(t).length));
      result.samples.push({book:code,chapter:ch,verse:v,readable:matches.length>0,strong:annotated,inline:matches.some(r=>L.project(r.text,r.tokens,{...ed,book,chapter:r.chapter,verse:r.verse}).aligned)});
     }
    }catch{guard();result.errors.push({book,code:"LECTURA_NO_CONFORME"})}
    guard();progress(++done,total,ed.id,book);
   }
   const [nb,nc,nv]=result.expected;
   result.conform=result.errors.length===0&&result.books===nb&&result.chapters===nc&&result.coordinates===nv&&result.missingText===0&&result.strongVerses>0&&result.samples.length===samples[ed.id].length&&result.samples.every(s=>s.readable&&s.strong&&s.inline)&&result.annotationConflicts===0&&result.visibleAnnotationVerses===0&&result.readingIncidences.every(r=>r.codes.every(c=>!["LETRAS_LATINAS_EN_LECTURA","SIN_ESCRITURA_ESPERADA","CARACTER_REEMPLAZO"].includes(c)))&&(!["HEB_OT_PLUS","GRK_OT_PLUS","GRK_NT_WH_PLUS"].includes(ed.id)||result.unresolvedVerses===0)&&(ed.id!=="GRK_NT_WH_PLUS"||result.omissions===16);
   editions.push(result)
  }
  guard();
  const totals=Object.fromEntries(["books","chapters","coordinates","omissions","strongVerses"].map(k=>[k,editions.reduce((s,e)=>s+e[k],0)]));
  return {schema:"SN-TO-07-LOCAL-5.1",generatedAt:new Date().toISOString(),scope:"integridad, lectura y proyección local; presentación visual y recuperación en otro dispositivo no certificadas",conform:editions.every(e=>e.conform),editions,totals}
 }
 const api={audit,expected,samples};
 if(typeof module==="object"&&module.exports)module.exports=api;else root.SNTO07=api
})(globalThis);
