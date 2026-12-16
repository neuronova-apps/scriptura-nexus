"use strict";
(function(){
const $=id=>document.getElementById(id),V=SNPBibleVault("documentos-locales-v1"),S=SNBDASession,P=SNBDA09Custody,E=SNBDA09Profile,C=SNBDA09IndexCache,M=SNBDA09Catalog,X=SNBDA09Cross,R=SNBDA0963,T=SNBDA0963Store,Q=SNBDA0964,U=SNBDA09View,W=SNBDA0965;
const bookCodes="GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" "),names="Génesis|Éxodo|Levítico|Números|Deuteronomio|Josué|Jueces|Rut|1 Samuel|2 Samuel|1 Reyes|2 Reyes|1 Crónicas|2 Crónicas|Esdras|Nehemías|Ester|Job|Salmos|Proverbios|Eclesiastés|Cantares|Isaías|Jeremías|Lamentaciones|Ezequiel|Daniel|Oseas|Joel|Amós|Abdías|Jonás|Miqueas|Nahúm|Habacuc|Sofonías|Hageo|Zacarías|Malaquías|Mateo|Marcos|Lucas|Juan|Hechos|Romanos|1 Corintios|2 Corintios|Gálatas|Efesios|Filipenses|Colosenses|1 Tesalonicenses|2 Tesalonicenses|1 Timoteo|2 Timoteo|Tito|Filemón|Hebreos|Santiago|1 Pedro|2 Pedro|1 Juan|2 Juan|3 Juan|Judas|Apocalipsis".split("|");
const controls=["GEN.1.1","GEN.14.1","GEN.31.47","LEV.19.28","PSA.23.1","EZR.4.8","DAN.2.4","MAT.1.1","JHN.1.1","ROM.8.1","HEB.1.1","REV.22.21"],bhash="19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6";
let epoch=0,busy=false,ctx=null,cache=null,report=null,last=null;
const status=s=>$("status").textContent=s,guard=m=>{if(m!==epoch||!V.isUnlocked())throw Error("Sesión cerrada.")};
function add(p,t,s){const e=document.createElement(t);e.textContent=s;p.append(e);return e}
function locked(){epoch++;V.lock();$("snIa01Export")?.dispatchEvent(new Event("sn-ia-reset"));ctx=cache=report=last=null;$("result").replaceChildren();$("validation").textContent="";$("coverage").textContent="";$("download").disabled=true;$("content").hidden=true;$("lock").hidden=true;$("access").hidden=false;$("pass").value=$("otherPass").value="";$("sessionInfo").textContent="";$("reader").href="../";$("strongLink").href="../strong/";$("old").href="consulta-0943.html?v=9&historico=1";status("Vista privada cerrada.")}
$("lock").onclick=locked;
async function op(fn){if(busy)return;busy=true;const m=epoch;for(const id of ["unlock","validate","openReserve","prev","next"])$(id).disabled=true;try{await fn(m)}catch(e){if(m===epoch){$("result").replaceChildren();status("No completado: "+SNBDA110Compat.error(e));if(!ctx){V.lock();cache=null;$("content").hidden=true;$("access").hidden=false;$("lock").hidden=true}}}finally{busy=false;for(const id of ["unlock","validate","openReserve"])$(id).disabled=false;nav()}}
function nav(){const i=ctx?.coords.indexOf($("verse").value)??-1;$("prev").disabled=busy||i<=0;$("next").disabled=busy||i<0||i>=ctx.coords.length-1}
function opts(id,vs,selected){const s=$(id);s.replaceChildren();for(const [v,label] of vs){const o=add(s,"option",label);o.value=v}if(selected&&vs.some(x=>x[0]===selected))s.value=selected}
function chapters(ch){const b=$("book").value;opts("chapter",[...new Set(ctx.coords.filter(c=>c.startsWith(b+".")).map(c=>c.split(".")[1]))].map(c=>[c,c]),ch)}
function verses(v){const prefix=$("book").value+"."+$("chapter").value+".";opts("verse",ctx.coords.filter(c=>c.startsWith(prefix)).map(c=>[c,c.split(".")[2]]),v);nav()}
function select(c){const a=U.coordinate(c);if(!a||!ctx.byCoord.has(a.id))return false;$("book").value=a.book;chapters(a.chapter);verses(a.id);return true}
function initialPassage(c,coords){if(c&&select(c))return $("verse").value;select("GEN.1.1")||select(coords[0]);return null}
async function storageInfo(){const v=SNPBibleVault("documentos-locales-v1");try{const x=await v.inspect();let persisted="no comprobado";try{if(navigator.storage?.persisted)persisted=(await navigator.storage.persisted())?"concedido":"no concedido"}catch{}$("storageInfo").textContent="Acceso 11.0.4 · Biblioteca documental: "+(x.configured?"configurada":"sin perfil")+" · "+x.files+" documentos locales · Almacenamiento persistente: "+persisted;return x}finally{v.lock()}}
async function load(m){guard(m);const key=V.sessionKey(),blob=await P.read();if(!blob)throw Error("Originales locales no disponibles.");const o=await P.open(key,blob),sealed=await C.read(o.m.id+"|09.3-index-3");if(!sealed)throw Error("Catálogo local no disponible.");const rows=await C.unseal(key,o.m.id+"|09.3-index-3",sealed);guard(m);
const ch=await T.hash(new TextEncoder().encode(JSON.stringify(rows))),prefix=o.m.id+"|"+ch+"|"+R.VERSION,mr=await T.read(prefix+"|manifest");if(!mr)throw Error("Falta la colección 09.6.3 en este navegador. Usa Recuperar interlineal privado; no repitas el procesamiento.");const manifest=await T.unseal(key,prefix+"|manifest",mr);
if(manifest.schema!==R.REPORT||manifest.engine!==R.ENGINE||manifest.catalogHash!==ch||manifest.files.length!==188||!Object.values(manifest.checks).every(Boolean))throw Error("Manifiesto candidato incompatible.");
const dictionary=(await SNBDA110Compat.read(key,prefix,T))||await X.readDictionary(key,SNStrongES.validate,()=>guard(m)),outPrefix=prefix+"|"+Q.VERSION+"|"+mr.digest+"|"+dictionary.identity.sha256+"|"+bhash,qr=await T.read(outPrefix+"|manifest");if(!qr)throw Error("Falta el cotejo 09.6.4 correspondiente al diccionario local.");const audit=await T.unseal(key,outPrefix+"|manifest",qr);guard(m);
if(audit.schema!==Q.REPORT||audit.collection!==o.m.id||audit.catalogHash!==ch||audit.sourceManifestSha256!==mr.digest||audit.dictionary.sha256!==dictionary.identity.sha256||audit.files.length!==188||!Object.values(audit.checks).every(Boolean)||audit.counts.resolutionProposals!==0||audit.counts.coordinateProposedMarkers!==0)throw Error("Cotejo no coincide con la línea aceptada.");
const byCoord=new Map();for(const r of rows){if(!Number.isInteger(r.file)||r.file<0||r.file>=188||!Number.isInteger(r.start)||!Number.isInteger(r.end)||r.start<0||r.end<r.start||!Array.isArray(r.coords))throw Error("Bloque inválido.");for(const c of r.coords){if(!U.coordinate(c))throw Error("Coordenada inválida.");const a=byCoord.get(c)||[];a.push(r);byCoord.set(c,a)}}
const coords=[...byCoord.keys()].sort((a,b)=>{const x=a.split("."),y=b.split(".");return bookCodes.indexOf(x[0])-bookCodes.indexOf(y[0])||+x[1]-+y[1]||parseInt(x[2])-parseInt(y[2])||x[2].localeCompare(y[2])}),reserves=rows.filter(r=>!r.coords.length);
if(coords.length!==31005||reserves.length!==244)throw Error("Cobertura incompatible.");
ctx={blob,o,rows,ch,prefix,outPrefix,manifest,audit,dictionary,byCoord,coords,reserves,manifestHash:mr.digest,auditHash:qr.digest};opts("book",bookCodes.filter(b=>coords.some(c=>c.startsWith(b+"."))).map(b=>[b,names[bookCodes.indexOf(b)]]));opts("reserve",reserves.map((r,i)=>[String(i),"Archivo "+(r.file+1)+" · párrafos "+r.start+"–"+r.end+" · "+r.groups+" marcadores"]));const c=new URLSearchParams(location.hash.slice(1)).get("pasaje"),requested=initialPassage(c,coords);
$("coverage").textContent="31.005 coordenadas catalogadas · 677.840 marcadores · "+(audit.states.exact+audit.states.normalized).toLocaleString("es-PE")+" coincidencias únicas de código y lema. 244 bloques en reserva; 98 coordenadas de referencia no catalogadas.";
$("access").hidden=true;$("content").hidden=false;$("lock").hidden=false;if(requested)await display(m,{coord:requested});else{last=null;$("result").replaceChildren();status("");nav()}}
async function file(m,i){guard(m);if(cache?.i===i)return cache;const c=ctx,key=V.sessionKey(),raw=await P.original(key,c.blob,c.o,i),r=await T.read(c.prefix+"|"+i),a=await T.read(c.outPrefix+"|"+i),mf=c.manifest.files[i],af=c.audit.files[i];guard(m);
if(!r||!a||mf.file!==i||af.file!==i||mf.originalSha256!==c.o.m.files[i].sha256||af.sourceSha256!==mf.originalSha256||r.digest!==mf.candidateSha256||a.digest!==af.cotejoSha256||af.candidateSha256!==r.digest)throw Error("Fragmento no coincide con los manifiestos.");
const data=await T.unseal(key,c.prefix+"|"+i,r),audit=await T.unseal(key,c.outPrefix+"|"+i,a);guard(m);
if(data.schema!==R.SCHEMA||data.file!==i||data.engine!==R.ENGINE||data.sourceSha256!==mf.originalSha256||audit.schema!==Q.SCHEMA||audit.file!==i||audit.candidateSha256!==r.digest||audit.dictionarySha256!==c.dictionary.identity.sha256)throw Error("Identidad de fragmento incorrecta.");
const parsed=E.capture(new TextDecoder("utf-8",{fatal:true}).decode(raw),document);guard(m);return cache={i,parsed,q:new Map(data.paragraphs.map(p=>[p.paragraph,p])),a:new Map(audit.results.map(p=>[p.paragraph,p]))}}
async function getBlock(m,r){const f=await file(m,r.file),out=[];guard(m);if(r.end>=f.parsed.length)throw Error("Bloque fuera del original.");for(const p of f.parsed.slice(r.start,r.end+1)){if(!p.nodes.some(n=>n.role==="ordinal-marker"))continue;const q=f.q.get(p.ordinal);if(!q||JSON.stringify(q.coordinates)!==JSON.stringify(r.coords)){if(!q||!r.coords.every(c=>q.coordinates.includes(c))||!r.coords.length&&q.coordinates.length)throw Error("Coordenadas de párrafo no conciliadas.")}out.push({p,view:W.hydrate(p,q,f.a.get(p.ordinal))})}if(out.reduce((n,x)=>n+x.view.items.length,0)!==r.groups)throw Error("Marcadores del bloque no coinciden.");return out}
async function display(m,target){guard(m);last=target;const root=$("result");root.replaceChildren();status("Abriendo fuentes verificadas…");const coord=target.coord||"",rs=coord?(ctx.byCoord.get(coord)||[]):[ctx.reserves[target.reserve]];
if(!rs.length||!rs[0])throw Error("Sin bloque catalogado.");if(coord){location.hash=new URLSearchParams({pasaje:coord}).toString();$("reader").href=U.readerHref(coord);$("strongLink").href=U.strongHref(coord);$("old").href="consulta-0943.html?v=9&historico=1"+U.hash(coord)}else{$("reader").href="../";$("strongLink").href="../strong/";$("old").href="consulta-0943.html?v=9&historico=1";}
const frag=document.createDocumentFragment();for(const [i,r] of rs.entries()){const blocks=await getBlock(m,r);guard(m);const a=add(frag,"article","");add(a,"h2",coord?names[bookCodes.indexOf(coord.split(".")[0])]+" "+coord.split(".").slice(1).join(":")+(rs.length>1?" · aparición "+(i+1):""):"Bloque sin coordenada · archivo "+(r.file+1));add(a,"p","Archivo "+(r.file+1)+" · párrafos "+r.start+"–"+r.end+" · "+r.groups+" marcadores · "+r.state).className="il-note";if(r.state!=="normalized-text-and-label")add(a,"p","Correspondencia contextual o en reserva; no se afirma equivalencia textual exacta.").className="il-note";
for(const {p,view} of blocks)W.render(document,a,p,view,$("order").value,coord,ctx.dictionary.pack,U,M)}
guard(m);root.append(frag);status(rs.length+" aparición(es) · consulta candidata, originales conservados.");nav()}
$("unlock").onclick=()=>op(async m=>{const pass=$("pass").value;try{const s=await S.resume(V,"documentos-locales-v1");const local=await storageInfo();if(!s&&!local.configured)throw Error("No se encuentra el perfil documental en este almacenamiento del navegador. Si acabas de recuperar, comprueba que estás en el mismo navegador y perfil; no crees otra caché.");if(s)S.watch(locked);else{if(!pass)throw Error("Introduce la frase documental existente.");const started=await S.startIndependent(V,"documentos-locales-v1",pass,$("otherPass").value,$("remember").checked);if(started.mode!=="manual")S.watch(locked);$("sessionInfo").textContent=started.warning|| (started.mode==="trusted"?"Sesión recordada en este dispositivo.":started.mode==="tab"?"Sesión iniciada en esta pestaña.":"Acceso local sin sesión recordada.")}guard(m);await load(m)}finally{$("pass").value=$("otherPass").value=""}});
$("book").onchange=()=>{if(!ctx)return;chapters();verses()};$("chapter").onchange=()=>{if(ctx)verses()};$("verse").onchange=nav;
$("lookup").onsubmit=e=>{e.preventDefault();op(m=>display(m,{coord:$("verse").value}))};$("order").onchange=()=>{if(ctx&&last)op(m=>display(m,last))};
for(const [id,step] of [["prev",-1],["next",1]])$(id).onclick=()=>{if(!ctx)return;const c=ctx.coords[ctx.coords.indexOf($("verse").value)+step];if(c&&select(c))op(m=>display(m,{coord:c}))};
$("openReserve").onclick=()=>{if(ctx)op(m=>display(m,{reserve:Number($("reserve").value)}))};
$("validate").onclick=()=>op(async m=>{report=null;$("download").disabled=true;$("validation").textContent="";const hits=[];for(const c of controls){const rs=ctx.byCoord.get(c)||[];let count=0,fields=0,ordered=true,heb=null;for(const r of rs){for(const {view} of await getBlock(m,r)){count+=view.items.length;fields+=view.items.reduce((n,g)=>n+g.fields.length,0);const numeric=W.order(view.items,"numeric"),doc=W.order(view.items,"document");ordered=ordered&&numeric.every((x,i)=>!i||numeric[i-1].marker<=x.marker)&&doc.every((x,i)=>!i||doc[i-1].markerNode<x.markerNode);if(c==="HEB.1.1"){const x=(marker,kind,val)=>view.items.filter(g=>g.marker===marker).length===1&&view.items.find(g=>g.marker===marker).fields.some(f=>f.kind===kind&&(f.code||f.text.trim()).normalize("NFC")===val.normalize("NFC"));heb={article:x(5,"surface","ὁ")&&x(5,"strong","G3588"),god:x(6,"surface","θεὸς")&&x(6,"strong","G2316"),spoken:x(7,"surface","λαλήσας")&&x(7,"lemma","λαλέω")&&x(7,"strong","G2980")}}}}hits.push({coordinate:c,appearances:rs.length,markers:count,fields,ordersPreserved:ordered,hebrews:heb});status("Controles: "+hits.length+" / 12");await new Promise(ok=>setTimeout(ok,0))}guard(m);report={schema:"SN-BDA-09.6.5-UI-1",version:W.VERSION,createdAt:new Date().toISOString(),manifestHash:ctx.manifestHash,auditHash:ctx.auditHash,hits,allFound:hits.every(x=>x.appearances>0&&x.markers>0),allOrdersPreserved:hits.every(x=>x.ordersPreserved),hebrewsPassed:hits.some(x=>x.hebrews&&Object.values(x.hebrews).every(Boolean)),noCorpusWrites:true,limitations:["Comprobación de datos y órdenes; no certifica visualización física ni alineación individual."]};if(report.allFound&&report.allOrdersPreserved&&report.hebrewsPassed){const id=ctx.prefix+"|09.6.5-validation",old=await T.read(id);guard(m);if(old){const prev=await T.unseal(V.sessionKey(),id,old);if(prev.manifestHash!==report.manifestHash||prev.auditHash!==report.auditHash||!prev.allFound||!prev.allOrdersPreserved||!prev.hebrewsPassed)throw Error("Validación previa incompatible.")}else{const rec=await T.seal(V.sessionKey(),id,report);guard(m);await T.add(id,rec,()=>guard(m))}}$("validation").textContent="Pasajes: "+hits.filter(x=>x.markers>0).length+"/12\nÓrdenes: "+(report.allOrdersPreserved?"conservados":"discrepancias")+"\nHebreos 1:1: "+(report.hebrewsPassed?"coincide":"pendiente");$("download").disabled=false;status("Controles terminados. Revisa visualmente los pasajes.");});
$("download").onclick=()=>{if(!report||!V.isUnlocked())return;const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download="SN_BDA_09_6_5_VALIDACION_CONSULTA.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
function parseResearchCoordinates(raw,selected,known){
 const value=raw.trim()||selected;
 const codes=[...new Set(value.split(/[\s,;]+/u).filter(Boolean).map(s=>s.toUpperCase()))];
 if(!codes.length||codes.length>20)throw Error("Selecciona entre 1 y 20 versículos por expediente.");
 if(codes.some(c=>!known.has(c)))throw Error("Coordenada no catalogada: "+codes.find(c=>!known.has(c)));
 return codes;
}
function researchBlock(r,blocks,pack,spanishSequence){
 return {coordinates:r.coords,source:{file:r.file,start:r.start,end:r.end,state:r.state},paragraphs:blocks.map(({p,view})=>({paragraph:p.ordinal,sourceSequence:spanishSequence(p),issues:view.issues,reserves:view.reserves.map(n=>({node:n.ordinal,role:n.role,language:n.lang,text:n.text})),markers:view.items.map(item=>({marker:item.marker,language:item.language,complete:item.complete,fields:item.fields.map(f=>({kind:f.kind,node:f.node,language:f.lang,text:f.text,...(f.code?{code:f.code}:{})})),strongChecks:item.checks,definitions:[...new Set(item.fields.filter(f=>f.kind==="strong").map(f=>f.code))].map(code=>({code,entries:(pack?.entries?.[code]||[]).map(e=>({lemma:e.lemma,text:e.text}))})),cluster:{markers:item.cluster.markers,rule:item.cluster.rule}}))}))};
}
function installResearchExport(){
 const panel=add($("content"),"details","");panel.id="snIa01Export";
 $("lookup").after(panel);
 add(panel,"summary","Exportar pasajes para investigación");
 add(panel,"p","Genera un JSON local del interlineal y Strong. No se envía automáticamente a ChatGPT ni a GitHub. El archivo contiene texto descifrado: compártelo solo si tienes autorización.");
 const label=add(panel,"label","Coordenadas (opcional; vacío = versículo seleccionado)");
 const input=add(label,"textarea","");input.rows=3;input.maxLength=300;input.placeholder="1CO.6.19, 1CO.6.20";input.autocomplete="off";
 const example=add(panel,"button","Preparar selección SN-001 (seis pasajes)");example.type="button";
 const button=add(panel,"button","Generar expediente de investigación");button.type="button";
 const notice=add(panel,"p","");notice.setAttribute("role","status");
 const actions=add(panel,"div","");actions.className="actions";actions.hidden=true;
 const download=add(actions,"a","Descargar JSON");download.className="primary-action";
 const share=add(actions,"button","Compartir JSON");share.type="button";share.hidden=true;
 const copy=add(actions,"button","Copiar JSON");copy.type="button";
 const manual=add(panel,"details","");manual.hidden=true;add(manual,"summary","Ver JSON para copiar manualmente");
 const output=add(manual,"textarea","");output.readOnly=true;output.rows=6;output.spellcheck=false;output.setAttribute("aria-label","Expediente JSON generado");
 let url=null,blob=null,name="",generation=0;
 function clear(){generation++;if(url)URL.revokeObjectURL(url);url=blob=null;name="";output.value="";download.removeAttribute("href");download.removeAttribute("download");actions.hidden=manual.hidden=share.hidden=true;manual.open=false;notice.textContent=""}
 const permitted=()=>!!blob&&!!ctx&&V.isUnlocked()&&!$("content").hidden;
 panel.addEventListener("sn-ia-reset",clear);
 input.addEventListener("input",clear);
 for(const id of ["book","chapter","verse"])$(id).addEventListener("change",clear);
 for(const id of ["prev","next","lookup"])$(id).addEventListener(id==="lookup"?"submit":"click",clear);
 window.addEventListener("pagehide",clear);
 example.onclick=()=>{clear();input.value="1CO.6.19, 1CO.6.20, 1CO.3.16, 1CO.3.17, ROM.12.1, 2CO.6.16, 1CO.6.13, 1TH.5.23"};
 download.onclick=e=>{if(!permitted()){e.preventDefault();clear()}else notice.textContent="Si tu navegador guarda la página en vez del JSON, usa Compartir JSON o Copiar JSON."};
 share.onclick=async()=>{if(!permitted()){clear();return}try{const file=new File([blob],name,{type:"application/json"});await navigator.share({files:[file]})}catch(e){if(e.name!=="AbortError"&&permitted())notice.textContent="No se pudo compartir el archivo. Usa Descargar JSON o Copiar JSON."}};
 copy.onclick=async()=>{if(!permitted()){clear();return}try{await navigator.clipboard.writeText(output.value);if(permitted())notice.textContent="JSON copiado. Pégalo en el chat de investigación."}catch{if(permitted()){manual.open=true;output.focus();output.select();notice.textContent="Selecciona y copia el JSON manualmente."}}};
 button.onclick=()=>{
  if(busy||!ctx||!V.isUnlocked()||$("content").hidden)return;
  if(!window.confirm("Se generará un expediente sin cifrar. Confirma que estás autorizado a exportar estos recursos para tu investigación privada."))return;
  clear();const g=generation;
  button.disabled=true;
  op(async m=>{
   try{
    guard(m);const codes=parseResearchCoordinates(input.value,$("verse").value,ctx.byCoord);
    notice.textContent="Preparando "+codes.length+" versículo(s)…";
    const passages=[];
    for(const coordinate of codes){
     const appearances=[];
     for(const r of ctx.byCoord.get(coordinate)){const blocks=await getBlock(m,r);guard(m);if(g!==generation)return;appearances.push(researchBlock(r,blocks,ctx.dictionary.pack,p=>W.sourceSequence(p,M.spanish)))}
     passages.push({coordinate,appearances});
    }
    guard(m);if(g!==generation)return;
    const data={schema:"SN-IA-01-INTERLINEAL-1",source:"Scriptura Nexus / Interlineal LBLA 09.6.5 / Strong español",createdAt:new Date().toISOString(),manifestSha256:ctx.manifestHash,auditSha256:ctx.auditHash,limitations:["Campos lingüísticos candidatos; alineación individual no certificada.","Una aparición puede corresponder a varias coordenadas; no se separa artificialmente.","Las definiciones léxicas no determinan el significado contextual."],passages};
    output.value=JSON.stringify(data,null,2);
    blob=new Blob([output.value],{type:"application/json"});name="SN_IA_01_INTERLINEAL_"+codes.length+"_versiculos.json";url=URL.createObjectURL(blob);
    download.href=url;download.download=name;actions.hidden=false;manual.hidden=false;
    try{share.hidden=!(typeof navigator.share==="function"&&typeof navigator.canShare==="function"&&navigator.canShare({files:[new File([blob],name,{type:"application/json"})]}))}catch{share.hidden=true}
    notice.textContent="Expediente listo: "+name+" ("+blob.size.toLocaleString("es-PE")+" bytes). Pulsa Descargar JSON o Compartir JSON. Si no funciona, usa Copiar JSON.";
   }catch(e){if(g===generation){clear();notice.textContent="No completado: "+SNBDA110Compat.error(e)}}finally{button.disabled=false}
  });
 };
}
installResearchExport();
op(async m=>{await storageInfo();if(await S.resume(V,"documentos-locales-v1")){S.watch(locked);await load(m)}else status("Abre la colección privada existente.")});
})();