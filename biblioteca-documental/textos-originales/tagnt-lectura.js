"use strict";
(function(root){
 // TAGNT is an amalgamated resource, not a reconstruction of any one witness.
 // Keep the stored text byte-for-byte and reserve unused annotations. Exact
 // NFC matches forced in every optimal monotonic alignment are the only
 // partial links; no accent removal, approximate spelling, or variant choice.
 const spans=s=>[...String(s).matchAll(/(?:(?=\p{Script=Greek})\p{L}|\p{M})+/gu)].filter(m=>/\p{Script=Greek}/u.test(m[0])).map(m=>({text:m[0],at:m.index,end:m.index+m[0].length,key:m[0].normalize("NFC")}));
 function key(t,L){
  const s=L.surface(t),p=spans(s);
  return p.length===1&&!/[\p{L}\p{M}\p{N}]/u.test(s.slice(0,p[0].at)+s.slice(p[0].end))?p[0].key:""
 }
 function partial(text,tokens,L){
  const ws=spans(text),ts=Array.isArray(tokens)?tokens.filter(t=>L.surface(t)):[],n=ws.length,m=ts.length;
  const result=(pairs,mode)=>{
   const parts=[],used=new Set(),positions=new Map(pairs);let offset=0;
   for(let i=0;i<n;i++){
    const w=ws[i],j=positions.get(i);
    if(w.at>offset)parts.push({text:text.slice(offset,w.at)});
    if(j===undefined)parts.push({text:w.text});else{parts.push({text:w.text,token:ts[j]});used.add(j)}
    offset=w.end
   }
   if(offset<text.length)parts.push({text:text.slice(offset)});
   return {mode,parts,tokens:ts,unmatched:ts.filter((_,j)=>!used.has(j)),words:n,linked:used.size,unmatchedWords:n-used.size}
  };
  if(!n||!m||n>512||m>512)return result([],"reserved");
  const keys=ts.map(t=>key(t,L)),width=m+1,pre=new Uint16Array((n+1)*width),suf=new Uint16Array((n+1)*width);
  const at=(i,j)=>i*width+j,eq=(i,j)=>keys[j]&&ws[i].key===keys[j];
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)pre[at(i,j)]=eq(i-1,j-1)?pre[at(i-1,j-1)]+1:Math.max(pre[at(i-1,j)],pre[at(i,j-1)]);
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)suf[at(i,j)]=eq(i,j)?suf[at(i+1,j+1)]+1:Math.max(suf[at(i+1,j)],suf[at(i,j+1)]);
  const length=pre[at(n,m)],ranks=Array.from({length},()=>[]);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)if(eq(i,j)&&pre[at(i,j)]+1+suf[at(i+1,j+1)]===length)ranks[pre[at(i,j)]].push([i,j]);
  // Each optimal alignment includes exactly one pair per rank. A pair is
  // forced iff it is the sole feasible pair at that rank. Repetitions and
  // competing variants remain unlinked when the choice is not unique.
  const pairs=ranks.filter(r=>r.length===1).map(r=>r[0]);
  // A token annotated with alternative readings can still be opened when the
  // exact surface is unique; its variants remain in the original ficha.
  return result(pairs,pairs.length?"partial_exact":"reserved")
 }
 function presentation(text,tokens,ed,L,projection=L.project(text,tokens,ed)){
  if(ed.id!=="TAGNT"||projection.aligned)return null;
  return partial(text,tokens,L)
 }
 async function audit(reader,M,L,guard=()=>{},progress=()=>{}){
  const ed=M.edition("TAGNT"),out={schema:"SN-TO-COR-01-LOCAL-1",generatedAt:new Date().toISOString(),scope:"Presentación TAGNT sobre el paquete privado existente. Comparación exacta NFC de formas, alineación parcial obligatoria en todas las secuencias óptimas; no reconstrucción de edición ni certificación contra los ficheros STEP originales. No modifica el texto ni exporta palabras.",books:0,chapters:0,coordinates:0,originalAligned:0,originalUnaligned:0,fullyLinkedAfter:0,partiallyLinkedAfter:0,unlinkedAfter:0,recoveredLinks:0,unlinkedWords:0,reservedAnnotations:0,changedText:0,missingText:0,omissions:0,bookResults:[],samples:[],errors:[]};
  const counters=["coordinates","originalAligned","originalUnaligned","fullyLinkedAfter","partiallyLinkedAfter","unlinkedAfter","recoveredLinks","unlinkedWords","reservedAnnotations","changedText","missingText","omissions"];
  for(const book of ed.books){
   guard();try{
    const b=await M.load(reader,ed.id,book);guard();
    const r={book,chapters:b.chapters.size,...Object.fromEntries(counters.map(k=>[k,0]))};
    for(const rows of b.chapters.values())for(const row of rows){
     guard();r.coordinates++;if(row.omitted){r.omissions++;continue}if(!row.text.trim()){r.missingText++;continue}
     const profile={...ed,book,chapter:row.chapter,verse:row.verse},p=L.project(row.text,row.tokens,profile);
     if(p.aligned){r.originalAligned++;if(p.parts.map(x=>x.text).join("")!==row.text)r.changedText++;continue}
     r.originalUnaligned++;
     const q=presentation(row.text,row.tokens,profile,L,p);
     const unchanged=q.parts.map(x=>x.text).join("")===row.text;
     if(!unchanged)r.changedText++;
     r.recoveredLinks+=q.linked;r.unlinkedWords+=q.unmatchedWords;r.reservedAnnotations+=q.unmatched.length;
     const status=q.words>0&&q.unmatchedWords===0?"fullyLinkedAfter":q.linked>0?"partiallyLinkedAfter":"unlinkedAfter";r[status]++;
     if(book==="2JN"||book==="MAT"&&row.chapter==="1"&&row.verse==="20")out.samples.push({book,chapter:row.chapter,verse:row.verse,words:q.words,linked:q.linked,unlinkedWords:q.unmatchedWords,reservedAnnotations:q.unmatched.length,unchanged,status})
    }
    out.books++;out.chapters+=r.chapters;for(const k of counters)out[k]+=r[k];out.bookResults.push(r)
   }catch{guard();out.errors.push({book,code:"LECTURA_NO_DISPONIBLE"})}
   progress(out.books+out.errors.length,ed.books.length,book)
  }
  guard();out.complete=out.books===27&&out.chapters===260&&out.coordinates===7958&&!out.errors.length&&!out.missingText&&!out.changedText&&!out.omissions;
  return out
 }
 const api={partial,presentation,audit};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNTOCOR01=api
})(globalThis);
