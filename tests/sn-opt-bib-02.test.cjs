const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..","estudios");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const corpus=Object.assign({},...[1,2,3,4].map(i=>JSON.parse(read("textos-rv1909/parte-"+i+".json"))));
const codes=["GEN","EXO","LEV","NUM","DEU","JOS","JDG","RUT","1SA","2SA","1KI","2KI","1CH","2CH","EZR","NEH","EST","JOB","PSA","PRO","ECC","SNG","ISA","JER","LAM","EZK","DAN","HOS","JOL","AMO","OBA","JON","MIC","NAM","HAB","ZEP","HAG","ZEC","MAL","MAT","MRK","LUK","JHN","ACT","ROM","1CO","2CO","GAL","EPH","PHP","COL","1TH","2TH","1TI","2TI","TIT","PHM","HEB","JAS","1PE","2PE","1JN","2JN","3JN","JUD","REV"];
const decode=s=>s.replace(/&(?:amp|lt|gt|quot|#39|#x27|#34|apos|nbsp);/g,x=>({"&amp;":"&","&lt;":"<","&gt;":">","&quot;":'"',"&#39;":"'","&#x27;":"'","&#34;":'"',"&apos;":"'","&nbsp;":" "}[x]));
const parse=s=>[...s.matchAll(/<p class="sn-scripture-verse(?: sn-scripture-selected)?"[^>]*><strong>(\d+)<\/strong>\s*([\s\S]*?)<\/p>/g)].map(m=>[+m[1],decode(m[2])]);
const loadRefs=()=>Function(read("referencias.js").replace(/export const /g,"const ")+";return {books,verseCoverage};")();
for(const [id,count,chapters] of [[1,202,46],[2,87,27],[3,86,24]])test("SN-00"+id+" cobertura, literal, clasificación y capítulos",()=>{
 const html=read("sn-00"+id+"/index.html"),{books,verseCoverage}=loadRefs();
 const study="SN-00"+id,expected=new Set(),seen=new Set();
 for(const p of verseCoverage.filter(p=>p.study===study&&p.status==="analyzed"))for(let n=p.verse;n<=(p.endVerse??p.verse);n++)expected.add(p.book+"|"+p.chapter+"|"+n);
 assert.equal(expected.size,count);
 const matches=[...html.matchAll(/(<details(?: open)? class="sn-scripture-chapter"[^>]*>)([\s\S]*?<\/details>[\s\S]*?<\/details>)/g)];
 assert.equal(matches.length,chapters);assert.ok(matches[0][1].includes(" open "));
 const classified=new Set();
 for(const m of matches){
  const ix=m[1].match(/id="texto-biblico-(\d+)-(\d+)"/),i=+ix[1]-1,ch=+ix[2],key=books[i][0]+"|"+ch,source=corpus[key].verses;
  for(const [n,t] of parse(m[2]))assert.equal(t,source[n],key+":"+n);
  for(const a of m[2].matchAll(/<div data-analyzed-verses data-pertinence="(directa|indirecta|contextual)">[\s\S]*?<div data-sn-bible-passage data-book="([^"]+)" data-chapter="([^"]+)" data-verses="([^"]+)"><div class="sn-scripture-text" data-sn-bible-public>([\s\S]*?)<\/div><\/div><\/div>/g)){
    classified.add(a[1]);assert.equal(a[2],codes[i]);assert.equal(+a[3],ch);const verses=parse(a[5]);assert.equal(a[4],verses.map(v=>v[0]).join(","));
    for(const [n] of verses){const k=key+"|"+n;assert.ok(expected.has(k)&&!seen.has(k),k);seen.add(k)}
  }
  const f=m[2].match(/<details class="sn-full-chapter">[\s\S]*?<div class="sn-scripture-text" data-sn-bible-public>([\s\S]*?)<\/div>/);assert.ok(f,key);
  const full=parse(f[1]);assert.equal(full.length,Object.keys(source).length);assert.ok(full.every(([n],j)=>n===j+1));
 }
 assert.deepEqual(seen,expected);assert.ok(classified.has("directa")&&classified.has("indirecta"));
 const table=JSON.parse(html.match(/<script type="application\/json" id="textos-tablas-datos">([\s\S]*?)<\/script>/)[1]);
 for(const g of Object.values(table).flat()){
  const m=g.href.match(/#texto-biblico-(\d+)-(\d+)$/),key=books[+m[1]-1][0]+"|"+m[2];
  for(const [n,t] of g.verses)assert.equal(t,corpus[key].verses[n],key+":"+n);
 }
 assert.ok(html.includes("data-sn-bible-edition")&&html.includes("lectura-biblica-001-003.js")&&html.includes("lectura-biblica-integrada.js"));
});
