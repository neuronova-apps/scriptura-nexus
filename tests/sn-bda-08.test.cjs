const test=require("node:test"),assert=require("node:assert/strict");
require("../biblioteca-documental/diccionario/enlaces.js");require("../biblioteca-documental/estudio/modelo.js");const M=globalThis.SNBDA08;
const block=(ordinal,text,href,label,prefix="",boundary=false)=>({ordinal,text,links:href?[{href,text:label,prefix}]:[],images:0,boundary});
test("SN-BDA-08: identificación bibliográfica y referencia de 66 libros",()=>{
 assert.equal(M.books.length,66);assert.equal(M.books.reduce((n,b)=>n+b.chapters,0),1189);
 assert.equal(M.classify("Jamieson, R., Fausset, A. R., & Brown, D. (2003). Comentario exegético y explicativo de la Biblia - tomo 1: El Antiguo Testamento. Casa Bautista de Publicaciones."),"AT");
 assert.equal(M.classify("Jamieson, R., Fausset, A. R., & Brown, D. (2002). Comentario exegético y explicativo de la Biblia - tomo 2: El Nuevo Testamento. Casa Bautista de Publicaciones."),"NT");assert.equal(M.classify("estudio-biblico-1.html"),"unknown")
});
test("SN-BDA-08: dos capítulos 9 en un archivo no se confunden",()=>{
 const raw=[block(0,"CAPITULO 9"),block(1,"Vers. 1–8. Ejemplo.","https://ref.ly/Mt9.1-8","1–8","Vers."),block(2,"CAPITULO 9"),block(3,"Vers. 1–5. Ejemplo.","https://ref.ly/Heb9.1-5","1–5","Vers.")];
 const rows=M.extract(raw,"NT","hebreos.html"),cat=M.catalog(rows);
 assert.equal(M.query(cat,"MAT",9).length,2);assert.equal(M.query(cat,"HEB",9).length,2);assert.equal(M.audit([],cat).counts.chapters,2)
});
test("SN-BDA-08: referencias internas no equivalen a asignación y límites conservados",()=>{
 const raw=[block(0,"Introducción con referencia 2.","https://ref.ly/Jdg1.2","2","Introducción con referencia"),block(1,"CAPITULO 1"),block(2,"Vers. 1–3.","https://ref.ly/Jdg1.1-3","1–3","Vers."),block(3,"Continuación con cita 3.","https://ref.ly/Mt2.3","3","Continuación con cita"),block(4,"CAPITULO 2"),block(5,"Vers. 1–3.","https://ref.ly/Jdg1.1-3","1–3","Vers.")];
 const rows=M.extract(raw,"AT","jueces.html");assert.equal(rows[0].loc,null);assert.equal(rows.find(r=>r.ordinal===3).reason,"continuacion-contextual");assert.equal(rows.find(r=>r.ordinal===5).loc,null);
 const cross=M.coord("https://ref.ly/Mt9.35-10.5");assert.deepEqual(cross,{book:"MAT",chapter:9,first:"35",last:"5",endChapter:10});assert.equal(M.coord("https://ref.ly/Mt99.1"),null)
});
test("SN-BDA-08: deduplicación exacta conserva procedencia y variantes",()=>{
 const a=M.extract([block(0,"1. Ejemplo","https://ref.ly/Jdg1.1","1")],"AT","a.html"),b=M.extract([block(0,"1. Ejemplo","https://ref.ly/Jdg1.1","1"),block(1,"1. Otra lectura","https://ref.ly/Jdg1.1","1")],"AT","b.html"),c=M.catalog([...a,...b]);assert.equal(c.length,2);assert.equal(c[0].sources.length,2);assert.equal(M.audit([],c).counts.overlaps,1)
});
test("SN-BDA-08: página local sin transmisión y sintaxis",()=>{const fs=require("node:fs"),vm=require("node:vm"),html=fs.readFileSync("biblioteca-documental/estudio/index.html","utf8"),app=fs.readFileSync("biblioteca-documental/estudio/app.js","utf8");assert.match(html,/connect-src https:\/\/api\.github\.com/);assert.match(fs.readFileSync("biblioteca-documental/catalogos-consulta.js","utf8"),/t\.innerHTML=text/);assert.doesNotMatch(app,/\bfetch\(/);assert.doesNotThrow(()=>new vm.Script(app))});

test("SN-BDA-08: capítulos de Habacuc, Sofonías y Hageo",()=>{assert.equal(M.books.find(b=>b.code==="HAB").chapters,3);assert.equal(M.books.find(b=>b.code==="ZEP").chapters,3);assert.equal(M.books.find(b=>b.code==="HAG").chapters,2);assert.equal(M.coord("https://ref.ly/Hab4.1"),null);assert.equal(M.coord("https://ref.ly/Zep3.1").chapter,3);assert.equal(M.coord("https://ref.ly/Hag2.1").chapter,2);assert.equal(M.audit([],[]).missing.length,1189)});

test("SN-BDA-08: UTF-8 con daño aislado no altera la bibliografía",()=>{
 const text="Comentario exegético y explicativo de la Biblia",bytes=new Uint8Array([...new TextEncoder().encode(text),255,254]);const d=M.decode(bytes);assert.ok(d.text.startsWith(text));assert.equal(d.replacements,2)
});
test("SN-BDA-08: abreviatura Vv. y puntuación final",()=>{
 const r=M.leading(block(0,"Vv. 1–49.","https://ref.ly/Da2.1-49","1–49.","Vv."));assert.equal(r.book,"DAN");assert.equal(r.chapter,2)
});
const marked=(ordinal,text,marks)=>({ordinal,text,images:0,links:marks.map(([href,text,bold])=>({href,text,bold,prefix:"Título o cita precedente"}))});
test("SN-BDA-08: título temático y cita incidental antes de las marcas propias",()=>{
 const rows=M.extract([block(0,"CAPITULO 16"),marked(1,"Título temático. Texto sintético.",[["https://ref.ly/Re8.5","8:5",false],["https://ref.ly/Re16.1","1",true],["https://ref.ly/Re16.2","2",true]])],"NT","a.html");
 assert.equal(rows.length,2);assert.equal(rows[1].reason,"comentario-capitulo");assert.deepEqual(rows[1].loc,{book:"REV",chapter:16,endChapter:16,first:"",last:""});assert.equal(M.audit([],M.catalog(rows)).counts.chapters,1)
});
test("SN-BDA-08: capítulo único, ambigüedad y cita ordinaria",()=>{
 const x=M.extract([block(0,"CAPITULO"),block(1,"Vers. 1–25.","https://ref.ly/Phm1-25","1–25","Vers.")],"NT","a.html");assert.equal(x[1].loc.book,"PHM");assert.equal(x[1].loc.chapter,1);
 const y=M.extract([block(0,"CAPITULO 1"),marked(1,"Texto",[["https://ref.ly/Mt1.1","1",true],["https://ref.ly/Lk1.1","1",true]])],"NT","a.html");assert.ok(y.every(r=>!r.loc));
 const z=M.extract([block(0,"CAPITULO 1"),marked(1,"Texto",[["https://ref.ly/Mt1.1","1",false]])],"NT","a.html");assert.ok(z.every(r=>!r.loc))
});

require("../biblioteca-documental/estudio/privado.js");require("../biblioteca-documental/estudio/cache.js");
const P=globalThis.SNBDA08Private,C=globalThis.SNBDA08Cache;
test("SN-BDA-08: paquete privado independiente, copia íntegra y autenticación",async()=>{
 const files=Array.from({length:48},(_,i)=>new File(["synthetic "+i],"source-"+i+".html"));
 const manifest=await Promise.all(files.map(async(f,i)=>({name:f.name,testament:i<26?"AT":"NT",bytes:f.size,sha256:await P.sha(await f.arrayBuffer())})));
 assert.throws(()=>P.manifest(manifest.slice(0,47)));assert.throws(()=>P.manifest([...manifest.slice(0,47),{...manifest[47],name:manifest[0].name}]));
 const key=await crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
 const cipher=await P.seal(key,await P.pack(manifest,files)),unpacked=await P.unpack(await P.unseal(key,cipher));
 assert.deepEqual(unpacked.rows,manifest);assert.equal(await unpacked.files[47].text(),"synthetic 47");const bad=cipher.slice();bad[bad.length-1]^=1;await assert.rejects(P.unseal(key,bad));
 const records=M.catalog(M.extract([block(0,"1. Ejemplo","https://ref.ly/Ge1.1","1")],"AT",files[0].name)),report=M.audit(manifest,records),binding=await P.sha(cipher),saved=await C.encode(key,binding,report,records);assert.deepEqual((await C.decode(key,binding,saved)).rows,records);await assert.rejects(C.decode(key,"0".repeat(64),saved))
});
test("SN-BDA-08: destino privado separado y sin sobrescritura",async()=>{
 const requests=[],transport=async(url,opts)=>{requests.push([url,opts.method]);return {ok:true,status:200,json:async()=>url.endsWith("scriptura-nexus-biblioteca-privada")?{full_name:"neuronova-apps/scriptura-nexus-biblioteca-privada",private:true,visibility:"private",default_branch:"main"}:{sha:"a".repeat(40),size:100}}};
 const remote=P.remote("github_pat_synthetic",transport);await assert.rejects(remote.publish(new Uint8Array(100)),/sobrescribirá/);assert.ok(requests.some(([u])=>u.includes("/contents/biblia-estudio/coleccion.bin")));assert.ok(requests.every(([,m])=>m==="GET"))
});

require("../biblioteca-documental/estudio/conciliacion.js");const R=globalThis.SNBDA08Reconcile;
const heading=(ordinal,text,bookBoundary=false)=>({...block(ordinal,text),center:true,bookBoundary,boundary:bookBoundary});
test("SN-BDA-08: resumen de salmo con encabezado explícito, sin rango fabricado",()=>{
 const blocks=[heading(0,"SALMO 139"),block(1,"Resumen sintético del capítulo.")],rows=M.extract(blocks,"AT","a.html");
 const q=R.reconcile([{file:"a.html",testament:"AT",blocks}],rows,["PSA:139"]);
 assert.equal(q.recovered.length,1);assert.equal(rows[1].reason,"comentario-por-encabezado");assert.deepEqual(rows[1].loc,{book:"PSA",chapter:139,endChapter:139,first:"",last:""});assert.equal(M.audit([],M.catalog(rows)).counts.chapters,1)
});
test("SN-BDA-08: libro de capítulo único requiere título y cuerpo",()=>{
 const blocks=[heading(0,"LA SEGUNDA EPISTOLA GENERAL DE SAN JUAN",true),heading(1,"CAPITULO"),block(2,"Comentario sintético.")],rows=M.extract(blocks,"NT","a.html");
 const q=R.reconcile([{file:"a.html",testament:"NT",blocks}],rows,["2JN:1","3JN:1"]);assert.equal(q.recovered[0].chapter,"2JN:1");assert.equal(rows.find(r=>r.ordinal===2).loc.book,"2JN");
 const empty=[heading(0,"SALMO 139")],r=M.extract(empty,"AT","a.html");assert.equal(R.reconcile([{file:"a.html",testament:"AT",blocks:empty}],r,["PSA:139"]).recovered.length,0)
});
test("SN-BDA-08: no se asigna por cita incidental, capítulo ambiguo ni título previo ajeno",()=>{
 const blocks=[heading(0,"CAPITULO 39"),block(1,"Cita secundaria.","https://ref.ly/Job39.1","1","véase")],rows=M.extract(blocks,"AT","a.html");
 const q=R.reconcile([{file:"a.html",testament:"AT",blocks}],rows,["JOB:39"]);assert.equal(q.recovered.length,0);assert.ok(q.candidates.length>0);assert.ok(rows.every(r=>!r.loc));
 const bad=[heading(0,"SALMO 139"),marked(1,"Texto sintético",[["https://ref.ly/Job39.1","1",true]])],r=M.extract(bad,"AT","a.html");assert.equal(R.reconcile([{file:"a.html",testament:"AT",blocks:bad}],r,["PSA:139"]).recovered.length,0)
});

test("SN-BDA-08: límite de salmo corrige únicamente contexto arrastrado, no rangos",()=>{
 const blocks=[heading(0,"SALMO 138"),block(1,"1. Comentario sintético","https://ref.ly/Ps138.1","1"),heading(2,"SALMO 139"),block(3,"Resumen sintético")],rows=M.extract(blocks,"AT","a.html");
 assert.equal(rows.find(r=>r.ordinal===3).loc.chapter,138);
 const q=R.reconcile([{file:"a.html",testament:"AT",blocks}],rows,["PSA:139"]);assert.equal(q.recovered.length,1);assert.equal(q.correctedContext.length,2);assert.equal(rows.find(r=>r.ordinal===1).loc.chapter,138);assert.equal(rows.find(r=>r.ordinal===3).loc.chapter,139);assert.equal(rows.find(r=>r.ordinal===3).loc.first,"");
 const wrong=rows.map(r=>({...r,loc:r.loc&&{...r.loc}}));wrong[3].loc={book:"PSA",chapter:138,endChapter:138,first:"2",last:""};wrong[3].reason="referencia-inicial";const rejected=R.reconcile([{file:"a.html",testament:"AT",blocks}],wrong,["PSA:139"]);assert.equal(rejected.recovered.length,0);assert.equal(wrong[3].loc.chapter,138)
});
test("SN-BDA-08: capítulo único explícito, no inferido del archivo",()=>{
 const blocks=[heading(0,"LA EPISTOLA GENERAL DE SAN JUDAS",true),heading(1,"CAPITULO UNICO"),block(2,"Comentario sintético.")],rows=M.extract(blocks,"NT","a.html");
 const q=R.reconcile([{file:"a.html",testament:"NT",blocks}],rows,["JUD:1"]);assert.equal(q.recovered[0].chapter,"JUD:1")
});

test("SN-BDA-08: libro único sin CAPITULO, título y marcas concordantes",()=>{
 const b=[heading(0,"EL LIBRO DE ABDIAS",true),heading(1,"INTRODUCCION"),block(2,"Introducción sintética"),marked(3,"Comentario sintético",[[ "https://ref.ly/Ob1","1",true],["https://ref.ly/Ob2","2",true],["https://ref.ly/Ob3","3",true]]),heading(4,"LIBRO DE JONAS",true)];
 const rows=M.extract(b,"AT","a.html"),q=R.reconcile([{file:"a.html",testament:"AT",blocks:b}],rows,["OBA:1"]);assert.equal(q.special.decisions.length,1);assert.equal(rows.find(r=>r.ordinal===3).loc.book,"OBA");assert.equal(rows.find(r=>r.ordinal===2).loc,null);
 const negative=b.map(x=>({...x}));negative[0]=heading(0,"LIBRO DE JONAS",true);const n=M.extract(negative,"AT","a.html");assert.equal(R.reconcile([{file:"a.html",testament:"AT",blocks:negative}],n,["OBA:1"]).special.decisions.length,0)
});
test("SN-BDA-08: epístolas breves sin encabezado capitular",()=>{
 for(const [name,code,alias] of [["LA SEGUNDA EPISTOLA DE JUAN","2JN","2Jn"],["LA TERCERA EPISTOLA DE JUAN","3JN","3Jn"],["EPISTOLA GENERAL DE JUDAS","JUD","Jud"]]){
  const b=[heading(0,name,true),marked(1,"Comentario sintético",Array.from({length:4},(_,i)=>["https://ref.ly/"+alias+(i+1),String(i+1),true]))];const r=M.extract(b,"NT","a.html");const q=R.reconcile([{file:"a.html",testament:"NT",blocks:b}],r,[code+":1"]);assert.equal(q.special.decisions[0].chapter,code+":1");assert.equal(r[1].loc.first,"")
 }
});
test("SN-BDA-08: Job 39 con desfase impreso, reserva y enlaces originales",()=>{
 const b=[heading(0,"EL LIBRO DE JOB",true),heading(1,"CAPITULO 39"),marked(2,"Comentario sintético", [["https://ref.ly/Job38.39","39",true],...Array.from({length:8},(_,i)=>["https://ref.ly/Job39."+(i+1),String(i+4),true])]),heading(3,"CAPITULO 40")];const r=M.extract(b,"AT","a.html"),before=JSON.stringify(r.find(x=>x.ordinal===2).links),q=R.reconcile([{file:"a.html",testament:"AT",blocks:b}],r,["JOB:39"]);assert.equal(q.special.versificationReservations.length,1);assert.equal(r.find(x=>x.ordinal===2).loc.chapter,39);assert.equal(r.find(x=>x.ordinal===2).loc.first,"");assert.equal(JSON.stringify(r.find(x=>x.ordinal===2).links),before);
 const short=[b[0],b[1],marked(2,"Cita aislada",[["https://ref.ly/Job39.1","4",true]])],n=M.extract(short,"AT","a.html");assert.equal(R.reconcile([{file:"a.html",testament:"AT",blocks:short}],n,["JOB:39"]).special.decisions.length,0)
});

test("SN-BDA-08: interfaz 108 conserva catálogo 107 y gestión plegable",()=>{
 const fs=require("node:fs"),vm=require("node:vm"),html=fs.readFileSync("biblioteca-documental/estudio/index.html","utf8"),app=fs.readFileSync("biblioteca-documental/estudio/app.js","utf8");
 assert.match(html,/modelo\.js\?v=108/);assert.match(html,/conciliacion\.js\?v=107/);assert.match(html,/cache\.js\?v=107/);assert.match(html,/app\.js\?v=111/);
 assert.match(html,/id="manage" open><summary>Gestionar mi Biblia de estudio<\/summary><details id="setup"/);
 assert.ok(html.indexOf("Fuentes y alcance")<html.indexOf('id="manage"'));assert.match(app,/\$\("manage"\)\.open=false/);
 assert.match(app,/\$\("setup"\)\.hidden=stored&&!report/);assert.match(app,/function readyText\(\)/);assert.doesNotThrow(()=>new vm.Script(app))
});

test("los fragmentos sin coordenada se conservan plegados dentro de la gestión técnica",()=>{const fs=require("node:fs"),html=fs.readFileSync("biblioteca-documental/estudio/index.html","utf8"),app=fs.readFileSync("biblioteca-documental/estudio/app.js","utf8");const main=html.slice(html.indexOf("<main>"),html.indexOf("</section>")),manage=html.slice(html.indexOf('<details id="manage"'),html.indexOf("</main>"));assert.doesNotMatch(main,/id="reserved"|id="fragmentFile"|id="showFragments"/);assert.match(manage,/<details id="reserved" hidden><summary>Fragmentos sin coordenada confirmada/);for(const id of ["reserved","fragmentFile","showFragments","fragmentOutput"])assert.equal((html.match(new RegExp('id="'+id+'"','g'))||[]).length,1);assert.match(app,/\$\("showFragments"\)\.onclick/);assert.match(app,/rows\.filter\(r=>!r\.loc/);assert.match(app,/\$\("manage"\)\.open=false/)});

test("consulta opcional por versículo utiliza rangos explícitos y no atribuye comentarios capitulares ni citas incidentales",()=>{
 const make=(book,chapter,first,last="",endChapter=chapter,reason="referencia-inicial")=>({loc:{book,chapter,first,last,endChapter},reason,text:"sintético",links:[{href:"https://ref.ly/Ge1.3",text:"3"}]});
 const single=make("GEN",1,"3"),range=make("GEN",1,"1","5"),part=make("GEN",1,"3b"),other=make("GEN",1,"6"),chapter=make("GEN",1,"","","1","comentario-capitulo");chapter.loc.endChapter=1;
 const continuation=make("GEN",1,"","","1","continuacion-contextual");continuation.loc.endChapter=1;
 const cross=make("GEN",1,"30","4",3),wrong=make("JHN",1,"3"),bad=make("GEN",1,"9","2"),unassigned={loc:null};
 const rows=[single,range,part,other,chapter,continuation,cross,wrong,bad,unassigned],before=JSON.stringify(rows);
 assert.deepEqual(M.queryVerse(rows,"GEN",1,3),[single,range,part]);assert.deepEqual(M.queryVerse(rows,"GEN",1,30),[cross]);assert.deepEqual(M.queryVerse(rows,"GEN",2,1),[cross]);assert.deepEqual(M.queryVerse(rows,"GEN",3,4),[cross]);assert.deepEqual(M.queryVerse(rows,"GEN",3,5),[]);assert.deepEqual(M.queryVerse(rows,"GEN",1,29),[]);assert.deepEqual(M.queryVerse(rows,"GEN",1,0),[]);assert.deepEqual(M.queryVerse(rows,"GEN",1,1.5),[]);assert.ok(M.query(rows,"GEN",1).includes(chapter));assert.ok(M.query(rows,"GEN",1).includes(continuation));assert.equal(JSON.stringify(rows),before);
});
test("selector opcional y enlace bíblico conservan consulta de capítulo sin cambiar la caché",()=>{const fs=require("node:fs"),vm=require("node:vm"),h=fs.readFileSync("biblioteca-documental/estudio/index.html","utf8"),a=fs.readFileSync("biblioteca-documental/estudio/app.js","utf8");assert.match(h,/id="verse" type="number" min="1" max="999" step="1"/);assert.doesNotMatch(h,/id="verse"[^>]*required/);assert.match(a,/verse\?M\.queryVerse\(rows,book,c,Number\(verse\)\):M\.query\(rows,book,c\)/);assert.match(h,/cache\.js\?v=107/);assert.match(a,/inicio:String\(verse\)/);assert.doesNotThrow(()=>new vm.Script(a))});

test("Biblia de estudio conserva un único acceso general a Biblia y su contexto sin enlace redundante",()=>{const fs=require("node:fs"),vm=require("node:vm"),h=fs.readFileSync("biblioteca-documental/estudio/index.html","utf8"),a=fs.readFileSync("biblioteca-documental/estudio/app.js","utf8"),nav=h.match(/<nav class="module-nav"[^>]*>[\s\S]*?<\/nav>/)[0],form=h.match(/<form id="lookup"[^>]*>[\s\S]*?<\/form>/)[0];assert.match(nav,/<a href="\.\.\/" id="reader">Biblia<\/a>/);assert.equal((h.match(/id="reader"/g)||[]).length,1);assert.doesNotMatch(form,/<a\b/);assert.doesNotMatch(h,/Leer capítulo bíblico|Leer versículo bíblico/);assert.doesNotMatch(a,/\$\("reader"\)\.textContent/);assert.match(a,/\$\("reader"\)\.href=coordHref/);assert.match(a,/function clear\(\).*?\$\("reader"\)\.href="\.\.\/"/);assert.doesNotThrow(()=>new vm.Script(a))});

