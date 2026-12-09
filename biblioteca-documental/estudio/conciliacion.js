"use strict";
(function(root){
 const M=root.SNBDA08,books=new Map(M.books.map(b=>[b.code,b]));
 const target=new Set(["JOB:39","JOB:40","PSA:1","PSA:12","PSA:17","PSA:70","PSA:108","PSA:129","PSA:139","PSA:141","PSA:144","PSA:146","OBA:1","2JN:1","3JN:1","JUD:1"]);
 const norm=s=>String(s??"").normalize("NFD").replace(/\p{M}/gu,"").replace(/\s+/g," ").trim().toUpperCase().replace(/[.:]+$/,"");
 function title(b){
  if(!b.bookBoundary)return null;
  const t=norm(b.text);
  if(t==="JOB"||t==="EL LIBRO DE JOB")return "JOB";
  if(/^(?:(?:EL )?LIBRO DE (?:LOS )?)?SALMOS$/.test(t))return "PSA";
  if(/^(?:(?:EL )?LIBRO DE |(?:LA )?PROFECIA DE |(?:EL )?PROFETA |(?:EL )?LIBRO DEL PROFETA )?ABDIAS$/.test(t))return "OBA";
  if(/^(?:LA )?(?:SEGUNDA|2|II) (?:EPISTOLA|CARTA)(?: GENERAL)? (?:DE |DEL APOSTOL |DEL APOSTOL SAN )?(?:SAN )?JUAN$/.test(t)||/^(?:2|II) JUAN$/.test(t))return "2JN";
  if(/^(?:LA )?(?:TERCERA|3|III) (?:EPISTOLA|CARTA)(?: GENERAL)? (?:DE |DEL APOSTOL |DEL APOSTOL SAN )?(?:SAN )?JUAN$/.test(t)||/^(?:3|III) JUAN$/.test(t))return "3JN";
  if(/^(?:(?:LA )?(?:EPISTOLA|CARTA)(?: GENERAL)? DE (?:SAN )?)?JUDAS$/.test(t))return "JUD";
  return null
 }
 function groups(blocks){
  let declared=null,group=null;const out=[];
  function flush(){if(group)out.push(group);group=null}
  for(const b of blocks){
   const t=norm(b.text);
   if(b.bookBoundary){flush();declared=title(b);continue}
   if(b.boundary){flush();continue}
   const ps=b.center&&/^SALMO\s+(\d{1,3})$/.exec(t),cap=b.center&&/^CAPITULO\s+(\d{1,3})$/.exec(t);
   if(ps||cap||b.center&&/^(?:CAPITULO|CAPITULO UNICO)$/.test(t)){
    flush();const book=ps?"PSA":declared,chapter=ps?Number(ps[1]):cap?Number(cap[1]):books.get(book)?.chapters===1?1:null;
    group={header:b,book,chapter,kind:ps?"salmo-explicito":cap?"capitulo-numerado":"capitulo-unico",body:[]};continue
   }
   // Unrecognized chapter-range/heading is a boundary, never part of the previous chapter.
   if(b.center&&/^(?:CAPITULOS?|SALMOS?)\b/.test(t)){flush();continue}
   if(group)group.body.push(b)
  }
  flush();return out
 }
 function locMatches(l,key){return l&&l.book+":"+l.chapter===key&&l.endChapter===l.chapter}
 function stalePsalmContext(r,g,key){
  // SALMO n is an independent explicit editorial boundary, not a continuation
  // of the previous psalm. Only contextual (never explicit verse) placements
  // can be corrected; the original paragraph and links remain unchanged.
  return g.kind==="salmo-explicito"&&r?.loc&&!locMatches(r.loc,key)&&r.loc.book==="PSA"&&r.loc.chapter===r.loc.endChapter&&!r.loc.first&&!r.loc.last&&["continuacion-contextual","comentario-contextual-capitulo","subtitulo-capitulo"].includes(r.reason)
 }
 function reconcile(samples,parsed,missing){
  const pending=new Set(missing.filter(x=>target.has(x))),lookup=new Map(parsed.map(r=>[r.file+"\0"+r.ordinal,r])),candidates=[],proposals=[];
  for(const sample of samples){
   for(const g of groups(sample.blocks)){
    const key=g.book&&g.chapter?g.book+":"+g.chapter:null;
    const body=g.body.filter(x=>!x.center&&norm(x.text).length>0);
    const marks=new Set(),refs=new Set();
    for(const p of g.body){
     for(const link of p.links){const r=M.coord(link.href);if(r&&pending.has(r.book+":"+r.chapter))refs.add(r.book+":"+r.chapter);const m=M.verseMarker(link);if(m)marks.add(m.book+":"+m.chapter)}
     const l=M.leading(p);if(l)marks.add(l.book+":"+l.chapter)
    }
    const related=[...pending].filter(k=>k===key||refs.has(k)||marks.has(k));
    if(!related.length)continue;
    const records=[g.header,...g.body].map(x=>lookup.get(sample.file+"\0"+x.ordinal));
    const stale=records.filter(r=>stalePsalmContext(r,g,key));const conflict=records.some(r=>!r||r.loc&&!locMatches(r.loc,key)&&!stalePsalmContext(r,g,key))||[...marks].some(k=>k!==key);
    const eligible=!!key&&pending.has(key)&&books.get(g.book)?.testament===sample.testament&&g.chapter<=books.get(g.book).chapters&&body.length>0&&!conflict;
    const info={file:sample.file,ordinal:g.header.ordinal,headingKind:g.kind,declaredBook:g.book,chapter:g.chapter,bodyParagraphs:body.length,related,editorialMarks:[...marks].slice(0,80),referencedPending:[...refs],conflict,eligible,contextualBefore:stale.map(r=>({ordinal:r.ordinal,chapter:r.loc.book+":"+r.loc.chapter,reason:r.reason})),conflictingAssignments:records.filter(r=>r?.loc&&!locMatches(r.loc,key)&&!stalePsalmContext(r,g,key)).map(r=>({ordinal:r.ordinal,loc:r.loc,reason:r.reason})).slice(0,20)};
    candidates.push(info);
    if(eligible)proposals.push({key,g,records,info});
   }
  }
  const recovered=[],correctedContext=[];
  for(const p of proposals){
   const {key,g,records,info}=p,loc={book:g.book,chapter:g.chapter,endChapter:g.chapter,first:"",last:""};
   // Keep existing assignments intact. Promote only records without coordinates and
   // existing chapter-level contextual records, never replace explicit verse ranges.
   for(const [i,r] of records.entries()){
    if(stalePsalmContext(r,g,key)){correctedContext.push({file:r.file,ordinal:r.ordinal,from:r.loc.book+":"+r.loc.chapter,to:key,reason:r.reason});r.loc=null}if(i===0){if(!r.loc){r.loc={...loc};r.reason="encabezado-confirmado"}continue}
    const b=g.body[i-1];if(r.loc&&(!locMatches(r.loc,key)||r.loc.first||r.loc.last))continue;
    if(!r.loc||r.reason==="comentario-contextual-capitulo"||r.reason==="continuacion-contextual"){
     r.loc={...loc};r.reason=b.center?"subtitulo-capitulo":"comentario-por-encabezado"
    }
   }
   if(records.some(r=>r.reason==="comentario-por-encabezado"&&locMatches(r.loc,key)))recovered.push({chapter:key,file:info.file,ordinal:info.ordinal,bodyParagraphs:info.bodyParagraphs})
  }
  return {schema:"SN-BDA-08-CONCILIACION-2",baselineMissing:[...missing],recovered,correctedContext,candidates,profiles:profiles(samples,missing)}
 }
 function profiles(samples,missing){
  // Diagnostic only. Filenames select evidence for review, never coordinates.
  const keys=new Set(missing),out=[];
  const selected={"estudio-biblico-13.html":["JOB:39"],"estudio-biblico-22.html":["OBA:1"],"estudio-biblico-43.html":["2JN:1","3JN:1","JUD:1"]};
  for(const s of samples){const wanted=(selected[s.file]||[]).filter(k=>keys.has(k));if(!wanted.length)continue;
   const headings=[],markers=[];
   for(const b of s.blocks){
    if(b.center&&b.text.trim().length<=160){headings.push({ordinal:b.ordinal,heading:b.text.trim(),bookBoundary:!!b.bookBoundary,boundary:!!b.boundary})}
    const own=[];for(const l of b.links){const r=M.coord(l.href);if(r&&wanted.includes(r.book+":"+r.chapter)&&l.bold)own.push({href:l.href,label:l.text.trim().slice(0,40)})}
    if(own.length)markers.push({ordinal:b.ordinal,markers:own.slice(0,12)})
   }
   out.push({file:s.file,wanted,headings:headings.slice(0,180),markers:markers.slice(0,80)})
  }
  return out
 }
 root.SNBDA08Reconcile={title,groups,reconcile};
})(typeof window==="undefined"?globalThis:window);
