"use strict";
(function(root){
 const revision="02843f07cbb5009e00999a7c0efead6430dbb6e7",statuses=["exacta","agrupada","multiple","ausente","libroAusente"];
 function source(){
  const d=root.SNBDAStepCoordinates;
  if(d?.revision!==revision||Object.keys(d.books||{}).length!==66||d.total!==29126||d.markedReferences?.length!==2146)throw Error("Inventario de coordenadas no disponible.");
  return d
 }
 function reference(raw,data=source()){
  const s=String(raw||"").trim(),m=/^([1-3]?[A-Za-z]{2,3})\.(\d+)\.(\d+)$/.exec(s);
  if(data.markedReferences.includes(s))return {kind:"marked",source:s};
  if(!m)return {kind:"unknown",source:s};
  const book=m[1].toUpperCase(),chapter=String(+m[2]),verse=+m[3];
  if(!data.books[book]?.[chapter]?.includes(verse))return {kind:"unknown",source:s};
  return {kind:"simple",source:s,book,chapter,verse}
 }
 function labelCovers(label,verse){
  const m=/^(\d+)([a-z]?)(?:[-–](\d+)([a-z]?))?$/i.exec(label);
  if(!m)return false;
  const a=+m[1],b=m[3]?+m[3]:a;
  return a<=verse&&verse<=b
 }
 function chapterMap(index,book,chapter){
  const b=index.books[book];if(!b)return null;
  const map=new Map();
  for(const [i,cp] of (b.chapter_lookup[chapter]||[]).entries()){
   const c=b.chapters[cp];for(const [label,positions] of Object.entries(c.verses)){
    const m=/^(\d+)([a-z]?)(?:[-–](\d+)([a-z]?))?$/i.exec(label);
    if(!m)continue;const a=+m[1],z=m[3]?+m[3]:a;
    // Only build a lookup of native labels; never infer equivalence from a range.
    if(z<a||z-a>1000)continue;
    for(let v=a;v<=z;v++){const segments=map.get(v)||new Map();for(const ip of positions){const k=cp+":"+ip;let s=segments.get(k);if(!s){s={occurrence:i+1,labelSet:new Set()};segments.set(k,s)}s.labelSet.add(label)}map.set(v,segments)}
   }
  }return map
 }
 function classify(map,verse){
  if(map===null)return {status:"libroAusente",locations:[]};
  const locations=[...(map.get(verse)?.values()||[])].map(x=>({occurrence:x.occurrence,labels:[...x.labelSet]}));
  if(!locations.length)return {status:"ausente",locations};
  if(locations.length>1)return {status:"multiple",locations};
  return {status:locations[0].labels.includes(String(verse))?"exacta":"agrupada",locations}
 }
 function check(index,ref){
  if(ref.kind!=="simple")throw Error("La coordenada de la fuente requiere cotejo de versificación.");
  return classify(chapterMap(index,ref.book,ref.chapter),ref.verse)
 }
 function audit(index,data=source()){
  const counts=Object.fromEntries(statuses.map(s=>[s,0])),byBook={},examples={};
  for(const [book,chapters] of Object.entries(data.books)){
   const b=byBook[book]=Object.fromEntries(statuses.map(s=>[s,0]));
   for(const [chapter,verses] of Object.entries(chapters)){
    const map=chapterMap(index,book,chapter);
    for(const verse of verses){const r=classify(map,verse);counts[r.status]++;b[r.status]++;if(r.status!=="exacta"){const a=examples[r.status]??(examples[r.status]=[]);if(a.length<10)a.push({book,chapter,verse,labels:r.locations.flatMap(x=>x.labels)})}}
   }
  }
  const total=Object.values(counts).reduce((n,x)=>n+x,0);if(total!==data.total)throw Error("Inventario incoherente.");
  return {total,counts,byBook,examples}
 }
 root.SNBDAStepCheck={revision,source,reference,labelCovers,chapterMap,classify,check,audit,statuses};
})(window);
