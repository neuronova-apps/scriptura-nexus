const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..","estudios");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const codes=["GEN","EXO","LEV","NUM","DEU","JOS","JDG","RUT","1SA","2SA","1KI","2KI","1CH","2CH","EZR","NEH","EST","JOB","PSA","PRO","ECC","SNG","ISA","JER","LAM","EZK","DAN","HOS","JOL","AMO","OBA","JON","MIC","NAM","HAB","ZEP","HAG","ZEC","MAL","MAT","MRK","LUK","JHN","ACT","ROM","1CO","2CO","GAL","EPH","PHP","COL","1TH","2TH","1TI","2TI","TIT","PHM","HEB","JAS","1PE","2PE","1JN","2JN","3JN","JUD","REV"];
const parse=s=>[...s.matchAll(/<p class="sn-scripture-verse(?: sn-scripture-selected)?"[^>]*><strong>(\d+)<\/strong>\s*([\s\S]*?)<\/p>/g)].map(m=>[+m[1],m[2]]);
const loadRefs=()=>Function(read("referencias.js").replace(/export const /g,"const ")+";return {books,verseCoverage,references};")();
for(const [i,count,chapters,totalFull,linksCount] of [[4,167,36,1084,71],[5,88,26,820,37],[6,550,44,1316,102]])test("SN-00"+i+" coordenadas, literal, capítulos, enlaces y mapa",()=>{
 const html=read("sn-00"+i+"/index.html"),{books,verseCoverage,references}=loadRefs();
 const id="SN-00"+i,expected=new Map(),seen=new Set(),fulls=new Map();
 for(const p of verseCoverage.filter(p=>p.study===id&&p.status==="analyzed"))for(let n=p.verse;n<=(p.endVerse??p.verse);n++)expected.set(p.book+"|"+p.chapter+"|"+n,p.chapterVerses);
 assert.equal(expected.size,count);
 const section=html.match(/<section class="sn-scripture-library sn-scripture-standalone"[\s\S]*?<\/section>/)[0];
 const matches=[...section.matchAll(/(<details(?: open)? class="sn-scripture-chapter"[^>]*?id="([^"]+)"[^>]*>)([\s\S]*?<\/details>[\s\S]*?<\/details>)/g)].filter(m=>m[3].includes("data-analyzed-verses"));
 assert.equal(matches.length,chapters);assert.ok(matches[0][1].includes(" open "));
 const allids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]),ids=new Set(allids);assert.equal(ids.size,allids.length);
 let fullCount=0;
 for(const m of matches){
  const [_,code,ch]=m[1].match(/data-bible-book="([^"]+)" data-bible-chapter="([^"]+)"/),b=books[codes.indexOf(code)][0],key=b+"|"+ch;
  const f=m[3].match(/<details class="sn-full-chapter" id="[^"]+"><summary>[^<]+<\/summary><div data-sn-bible-passage data-book="([^"]+)" data-chapter="([^"]+)" data-highlight-verses="([^"]+)"><div class="sn-scripture-text" data-sn-bible-public>([\s\S]*?)<\/div>/);assert.ok(f,key);assert.equal(f[1],code);assert.equal(f[2],ch);
  const full=parse(f[4]),dict=new Map(full),chapterAnalyzed=[];fulls.set(key,dict);fullCount+=full.length;assert.ok(full.every(([n],j)=>n===j+1),key);
  for(const a of m[3].matchAll(/<div data-sn-bible-passage data-book="([^"]+)" data-chapter="([^"]+)" data-verses="([^"]+)"><div class="sn-scripture-text" data-sn-bible-public>([\s\S]*?)<\/div>/g)){
   const vv=parse(a[4]);assert.equal(a[1],code);assert.equal(a[2],ch);assert.equal(a[3],vv.map(x=>x[0]).join(","));
   for(const [n,t] of vv){const k=key+"|"+n;assert.ok(expected.has(k)&&!seen.has(k),k);assert.equal(t,dict.get(n),k);assert.equal(full.length,expected.get(k));seen.add(k);chapterAnalyzed.push(n)}
  }
  assert.deepEqual(f[3].split(",").map(Number).sort((a,b)=>a-b),chapterAnalyzed.sort((a,b)=>a-b));
  for(const a of m[3].matchAll(/href="#([^"]+)"/g))assert.ok(ids.has(a[1]),a[1]);
 }
 assert.deepEqual(seen,new Set(expected.keys()));assert.equal(fullCount,totalFull);
 const refs=references.filter(r=>r.study===id);assert.equal(refs.length,linksCount);
 for(const p of refs.flatMap(r=>[r.from,r.to])){const full=fulls.get(p.book+"|"+p.chapter);for(let v=p.verse;v<=(p.endVerse??p.verse);v++)assert.ok(full?.has(v),p.label+":"+v)}
 assert.ok(html.includes("data-sn-bible-edition")&&html.includes("lectura-biblica-004-006.js")&&!html.includes("data-sn00"+i+"-reader-link"));
 assert.ok(html.includes(i===4?"textos-maquillaje-directos":i===5?"textos-cabello-cobertura":"referencias-directas"));
});
