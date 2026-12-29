const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..","estudios");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const codes=["GEN","EXO","LEV","NUM","DEU","JOS","JDG","RUT","1SA","2SA","1KI","2KI","1CH","2CH","EZR","NEH","EST","JOB","PSA","PRO","ECC","SNG","ISA","JER","LAM","EZK","DAN","HOS","JOL","AMO","OBA","JON","MIC","NAM","HAB","ZEP","HAG","ZEC","MAL","MAT","MRK","LUK","JHN","ACT","ROM","1CO","2CO","GAL","EPH","PHP","COL","1TH","2TH","1TI","2TI","TIT","PHM","HEB","JAS","1PE","2PE","1JN","2JN","3JN","JUD","REV"];
const loadRefs=()=>Function(read("referencias.js").replace(/export const /g,"const ")+";return {books,verseCoverage,references};")();
const parse=s=>[...s.matchAll(/<p class="sn-scripture-verse"[^>]*><strong>(\d+)<\/strong>\s*([\s\S]*?)<\/p>/g)].map(m=>[+m[1],m[2]]);
const fullRows=s=>[...s.matchAll(/<p class="(analyzed|context|preliminary)"[^>]*><strong>(\d+(?:[–-]\d+)?)\.<\/strong>\s*([\s\S]*?)<\/p>/g)].map(m=>[m[1],m[2],m[3]]);
const expand=l=>{let [a,b]=l.split(/[–-]/).map(Number);b??=a;return Array.from({length:b-a+1},(_,j)=>a+j)};
for(const [i,count,units,chapterCount,coordinates,rowsCount,connections] of [[7,509,97,85,2661,2661,111],[8,378,57,40,1271,1270,77],[9,375,48,45,1323,1322,57]])test("SN-00"+i+" literal, capítulos, selección, anclas y mapa",()=>{
 const id="SN-00"+i,h=read("sn-00"+i+"/index.html"),c=read("sn-00"+i+"/capitulos.html"),{books,verseCoverage,references}=loadRefs();
 const expected=new Map(),seen=new Set(),fulls=new Map();
 for(const p of verseCoverage.filter(p=>p.study===id&&p.status==="analyzed"))for(let n=p.verse;n<=(p.endVerse??p.verse);n++)expected.set(p.book+"|"+p.chapter+"|"+n,p.chapterVerses);
 assert.equal(expected.size,count);
 let total=0,totalRows=0;
 for(const m of c.matchAll(/<details(?: open)? class="chapter sn-scripture-chapter" id="([^"]+)" data-bible-book="([^"]+)" data-bible-chapter="([^"]+)" data-bible-name="[^"]+"><summary>[^<]+<\/summary><div data-sn-bible-passage data-book="([^"]+)" data-chapter="([^"]+)" data-highlight-verses="([^"]+)"><div class="sn-scripture-text" data-sn-bible-public>([\s\S]*?)<\/div>/g)){
  const [_,key,code,ch,bc,cc,hi,raw]=m,b=books[codes.indexOf(code)][0],fk=b+"|"+ch,rows=fullRows(raw),coord=new Map(),mark=[];
  assert.equal(code,bc);assert.equal(ch,cc);
  for(const [kind,l,t] of rows)for(const n of expand(l)){assert.ok(!coord.has(n));coord.set(n,t);if(kind==="analyzed"){assert.ok(expected.has(fk+"|"+n));mark.push(n)}else assert.ok(!expected.has(fk+"|"+n))}
  assert.equal(mark.join(","),hi);assert.ok([...coord.keys()].every((n,j)=>n===j+1));assert.equal(coord.size,expected.get(fk+"|"+mark[0]));
  total+=coord.size;totalRows+=rows.length;fulls.set(fk,{key,coord,rows});
 }
 assert.equal(fulls.size,chapterCount);assert.equal(total,coordinates);assert.equal(totalRows,rowsCount);
 const unitMatches=[...h.matchAll(/<details(?: open)? class="sn-scripture-chapter" id="(pasaje-[^"]+)"[^>]*data-bible-book="([^"]+)" data-bible-chapter="([^"]+)" data-bible-name="[^"]+" data-bible-chapter-href="([^"]+)"><summary>[^<]+<\/summary><div data-sn-bible-passage data-book="([^"]+)" data-chapter="([^"]+)" data-verses="([^"]+)" data-analyzed-verses><div class="sn-scripture-text" data-sn-bible-public>([\s\S]*?)<\/div>/g)];
 assert.equal(unitMatches.length,units);assert.ok(unitMatches[0][0].startsWith("<details open"));
 for(const [_,key,code,ch,href,bc,cc,vs,raw] of unitMatches){
  const fk=books[codes.indexOf(code)][0]+"|"+ch,full=fulls.get(fk),vv=parse(raw);
  assert.equal(code,bc);assert.equal(ch,cc);assert.equal(vs,vv.map(v=>v[0]).join(","));
  assert.equal(href,i===9?"#capitulo-"+full.key:"capitulos.html#"+full.key);
  assert.ok((i===9?h:c).includes('id="'+(i===9?"capitulo-":"")+full.key+'"'));
  for(const [n,t] of vv){let k=fk+"|"+n;assert.ok(expected.has(k)&&!seen.has(k),k);assert.equal(t,full.coord.get(n),k);seen.add(k)}
 }
 assert.deepEqual(seen,new Set(expected.keys()));
 if(i===9){
  assert.ok(h.includes('<details open class="sn009-group" id="dones-directos-principales">'));
  const inline=[...h.matchAll(/<details class="sn-scripture-chapter sn-full-chapter" id="capitulo-([^"]+)"><summary>[^<]+<\/summary><div data-sn-bible-passage data-book="([^"]+)" data-chapter="([^"]+)" data-highlight-verses="([^"]+)"><div class="sn-scripture-text" data-sn-bible-public>([\s\S]*?)<\/div>/g)];
  assert.equal(inline.length,45);
  for(const m of inline){const f=fulls.get(books[codes.indexOf(m[2])][0]+"|"+m[3]);assert.equal(f.key,m[1]);assert.deepEqual(fullRows(m[5]),f.rows)}
 }
 const refs=references.filter(r=>r.study===id);assert.equal(refs.length,connections);
 for(const p of refs.flatMap(r=>[r.from,r.to]))for(let n=p.verse;n<=(p.endVerse??p.verse);n++)assert.ok(seen.has(p.book+"|"+p.chapter+"|"+n),p.label);
 for(const page of [h,c]){assert.ok(page.includes("data-sn-bible-edition")&&page.includes('data-sn-bible-preference="sn-research-reading-edition"'));assert.ok(!page.includes("data-sn00"+i+"-reader-link"));assert.ok(page.includes("lectura-biblica-007-009.js"))}
 assert.ok(!h.includes('class="sn-scripture-public"'));
});
