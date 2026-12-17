"use strict";
(function(){
const $=id=>document.getElementById(id),V=SNPBibleVault("documentos-locales-v1"),S=SNBDASession,P=SNBDA09Custody,E=SNBDA09Profile,C=SNBDA09IndexCache,M=SNBDA09Catalog,X=SNBDA09Cross,R=SNBDA0963,T=SNBDA0963Store,Q=SNBDA0964,U=SNBDA09View,W=SNBDA0965;

const bhash="19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6";
function analyzeItem(item) {
 const kinds=["surface","surfaceTranslit","lemma","lemmaTranslit","morph","strong","louw"], have=new Set(item.fields.map(f=>f.kind));
 let mask=0; for(let j=0;j<kinds.length;j++){if(!have.has(kinds[j])&&!(kinds[j]==="morph"&&have.has("morphAdditional")))mask|=1<<j;}
 const states=item.checks.map(c=>c.state);
 const suspicious=states.some(s=>s!=="exact"&&s!=="normalized");
 return {mask,states,suspicious,incident:!item.complete||Boolean(mask&63)||suspicious};
}
async function load(m){guard(m);const key=V.sessionKey(),blob=await P.read();if(!blob)throw Error("Originales locales no disponibles.");const o=await P.open(key,blob),sealed=await C.read(o.m.id+"|09.3-index-3");if(!sealed)throw Error("Catálogo local no disponible.");const rows=await C.unseal(key,o.m.id+"|09.3-index-3",sealed);guard(m);
const ch=await T.hash(new TextEncoder().encode(JSON.stringify(rows))),prefix=o.m.id+"|"+ch+"|"+R.VERSION,mr=await T.read(prefix+"|manifest");if(!mr)throw Error("Falta la colección 09.6.3 en este navegador. Usa Recuperar interlineal privado; no repitas el procesamiento.");const manifest=await T.unseal(key,prefix+"|manifest",mr);
if(manifest.schema!==R.REPORT||manifest.engine!==R.ENGINE||manifest.catalogHash!==ch||manifest.files.length!==188||!Object.values(manifest.checks).every(Boolean))throw Error("Manifiesto candidato incompatible.");
const dictionary=(await SNBDA110Compat.read(key,prefix,T))||await X.readDictionary(key,SNStrongES.validate,()=>guard(m)),outPrefix=prefix+"|"+Q.VERSION+"|"+mr.digest+"|"+dictionary.identity.sha256+"|"+bhash,qr=await T.read(outPrefix+"|manifest");if(!qr)throw Error("Falta el cotejo 09.6.4 correspondiente al diccionario local.");const audit=await T.unseal(key,outPrefix+"|manifest",qr);guard(m);
if(audit.schema!==Q.REPORT||audit.collection!==o.m.id||audit.catalogHash!==ch||audit.sourceManifestSha256!==mr.digest||audit.dictionary.sha256!==dictionary.identity.sha256||audit.files.length!==188||!Object.values(audit.checks).every(Boolean)||audit.counts.resolutionProposals!==0||audit.counts.coordinateProposedMarkers!==0)throw Error("Cotejo no coincide con la línea aceptada.");
return {key,blob,o,rows,ch,prefix,outPrefix,manifest,audit,dictionary,manifestHash:mr.digest,auditHash:qr.digest};
}






let busy=false,stop=false,report=null;const status=s=>$("status").textContent=s,guard=()=>{if(stop||!V.isUnlocked())throw Error("Operación cancelada o sesión cerrada.")},Z=SNBDA_COR042,F=SNBDA_COR041,B=SNBDA_COR016,D=SNBDA_COR02,H=SNBDA_COR03,enc=new TextEncoder(),dec=new TextDecoder("utf-8",{fatal:true});
async function save(key,id,obj){const hash=await T.hash(enc.encode(JSON.stringify(obj))),old=await T.read(id);if(old){if(old.digest!==hash)throw Error("Fragmento distinto; no se sobrescribe.");await T.unseal(key,id,old);return old}const rec=await T.seal(key,id,obj);await T.add(id,rec,guard);const back=await T.read(id);if(!back||back.digest!==hash)throw Error("Persistencia no confirmada.");await T.unseal(key,id,back);return back}



const BIBLE=SNPBibleVault("biblioteca-local"),L=SNBDA_COR032,K=SNBDA_COR0521,same=K.same;
function unpackReference(data){
 const bytes=data instanceof Uint8Array?data:data instanceof ArrayBuffer?new Uint8Array(data):ArrayBuffer.isView(data)?new Uint8Array(data.buffer,data.byteOffset,data.byteLength):null;
 if(!bytes||bytes.length<5)throw Error("Paquete LBLA incompleto.");
 const n=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(0);
 if(n<1||n>=bytes.length-4)throw Error("Cabecera LBLA inválida.");
 const header=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes.subarray(4,4+n)));
 if(header?.code!=="LBLA")throw Error("El paquete no corresponde a LBLA.");
 return {code:header.code,raw:bytes.subarray(4+n)};
}
async function reference(pass){try{if(!BIBLE.isUnlocked()&&!await S.resume(BIBLE,"biblioteca-local")){if(!pass)throw Error("Se necesita acceso a LBLA 89.");await BIBLE.unlock(pass,"unlock")}guard();const entry=(await BIBLE.inspect()).entries.find(x=>x.id==="LBLA");if(!entry)throw Error("LBLA no disponible.");const data=await BIBLE.get("LBLA",entry.bytes),pack=unpackReference(data);if(pack.code!=="LBLA"||await P.sha(pack.raw)!=="19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6")throw Error("Referencia LBLA 89 distinta.");return M.refIndex(JSON.parse(dec.decode(pack.raw)))}finally{BIBLE.lock()}}

$("cancel").onclick=()=>{stop=true};
$("run").onclick=async()=>{if(busy)return;busy=true;stop=false;report=null;$("run").disabled=$("download").disabled=true;$("progress").value=0;let reader=null;
try{
 if(!(await V.inspect()).configured)throw Error("Recupera primero la biblioteca privada habitual.");
 const pass=$("pass").value,bpass=$("bpass").value||pass;$("pass").value=$("bpass").value="";
 if(!await S.resume(V,"documentos-locales-v1")){if(!pass)throw Error("Introduce la frase documental existente.");await V.unlock(pass,"unlock")}
 const c=await load(0);c.correction=await B.open(c.key,c,T);c.cor02=await D.open(c.key,c,T);c.cor03=await H.open(c.key,c,T);if(!c.cor03)throw Error("Falta COR-03.");
 const layer=await L.open(c.key,c.o,c.rows,P,C),parentId=c.cor03.prefix+"|"+F.VERSION,p1=await T.read(parentId+"|manifest");if(!p1)throw Error("Falta COR-04.1.");
 const prevId=parentId+"|"+p1.digest+"|"+Z.VERSION,p2=await T.read(prevId+"|manifest");if(!p2)throw Error("Falta COR-04.2.");
 const unifiedId=prevId+"|"+p2.digest+"|COR-05.1-unificacion-1",u=await T.read(unifiedId+"|manifest");if(!u||u.digest!=="c5f0a3c2220aac24db2799a4a0ef37ff7c6d3a9b771c8f77daa966ae7cc8756c")throw Error("Falta la línea base COR-05.1 aceptada.");
 const unified=await T.unseal(c.key,unifiedId+"|manifest",u);if(unified.schema!=="SN-BDA-09-COR-05.1-MANIFEST-1"||unified.collection!==c.o.m.id||unified.identity.baseSha256!==layer.baseSha256||!same(unified.identity.coordinateLayerHashes,layer.hashes)||!Object.values(unified.checks).every(Boolean))throw Error("Línea base no conciliada.");
 const ref=await reference(bpass),order=[...ref.coords],rank=new Map(order.map((x,i)=>[x,i])),covered=new Set(layer.effective.flatMap(r=>r.coords)),missing=order.filter(x=>!covered.has(x)),wanted=new Set(missing),reserves=layer.effective.filter(r=>!r.coords.length),looseMap=new Map();
 if(missing.length!==87||reserves.length!==226||reserves.reduce((s,r)=>s+r.groups,0)!==2905)throw Error("Cobertura de entrada incompatible.");
 for(const [k,items] of ref.texts){const lk=K.loose(k),a=looseMap.get(lk)||new Set();for(const x of items)for(const v of x.labels)a.add(x.chapter+"."+v);looseMap.set(lk,a)}
 const aliases=new Map(),short="Gn Ex Lv Nm Dt Jos Jue Rt 1S 2S 1R 2R 1Cr 2Cr Esd Neh Est Job Sal Pr Ec Cnt Is Jer Lm Ez Dn Os Jl Am Abd Jon Mi Nah Hab Sof Hag Zac Mal Mt Mr Lc Jn Hch Ro 1Co 2Co Gá Ef Fil Col 1Ts 2Ts 1Ti 2Ti Tit Flm He Stg 1P 2P 1Jn 2Jn 3Jn Jud Ap".split(" ");
 function alias(s,b){const k=K.loose(s);if(k){if(aliases.has(k)&&aliases.get(k)!==b)aliases.set(k,null);else aliases.set(k,b)}}
 ref.books.forEach((b,i)=>[b.code,b.name,short[i]].forEach(s=>alias(s,b.code)));for(const [s,b] of Object.entries({"Éx":"EXO","1 Sm":"1SA","2 Sm":"2SA","1 Re":"1KI","2 Re":"2KI","Jr":"JER","Gl":"GAL","Flp":"PHP","1 Tes":"1TH","2 Tes":"2TH"}))alias(s,b);
 const srcByFile=new Map();for(const r of layer.effective){const z=srcByFile.get(r.file)||[];z.push(r);srcByFile.set(r.file,z)}
 const inventory=[],cataloguedMatches=[],files=[],cache=new Map();
 reader=await SNTO04.openReader(c.key,guard);const paths=new Map(reader.list().map(x=>[x.path.replace(/\.gz$/,""),x.sha256]));
 const compare=(code,lemma)=>X.compare(code,lemma,c.dictionary.pack);
 async function witness(coordinate,target,ed){guard();const [b,ch,vs]=coordinate.split("."),edition=SNTO05.edition(ed),sameLanguage=ed!=="GRK_OT_PLUS",base={edition:ed,coordinate,sameLanguage};
 if(!edition.books.includes(b))return {...base,state:"outside-edition"};
 const sha256=paths.get(edition.dir+"/"+b+".json");if(!sha256)return {...base,state:"missing-book"};
 const ck=ed+"|"+b;let book=cache.get(ck);if(!book){book=await SNTO05.load(reader,ed,b);cache.set(ck,book);while(cache.size>6)cache.delete(cache.keys().next().value);}
 const rs=(book.chapters.get(ch)||[]).filter(x=>x.verse===vs);if(rs.length!==1)return {...base,sha256,state:rs.length?"multiple-records":"coordinate-not-found"};const row=rs[0];if(row.omitted)return {...base,sha256,verseId:row.id,state:"explicit-omission"};
 const variantTokens=row.tokens.filter(t=>{const q=SNTO06.variantRows(t.variants);return q.rows.length>0||q.limited}).length; if(!sameLanguage)return {...base,sha256,verseId:row.id,state:"different-language-textual-witness",tokens:row.tokens.length,variantTokens};if(!target.length)return {...base,sha256,verseId:row.id,state:"present-not-compared",tokens:row.tokens.length,variantTokens};
 const pr=SNTO06.project(row.text,row.tokens,{...edition,book:b,chapter:ch,verse:vs}),lang=ed==="TAGNT"||ed==="GRK_NT_WH_PLUS"?"grc":"he";
 if(!pr.aligned||pr.conflicts||!pr.tokens.length||target.some(t=>lang==="grc"?t.language!=="grc":!["he","arc"].includes(t.language)))return {...base,sha256,verseId:row.id,state:"projection-or-language-reserved"};
 return {...base,sha256,verseId:row.id,variantTokens,...K.streamCheck(target,pr.tokens,lang,SNTO06,SNBDA_COR014R02)};
 }
 for(let i=0;i<188;i++){guard();status("Cotejo documental y textual "+(i+1)+"/188");const raw=await P.original(c.key,c.blob,c.o,i),parsed=E.capture(dec.decode(raw),document),source=(srcByFile.get(i)||[]).sort((a,b)=>a.start-b.start),mf=c.manifest.files[i];
 if(mf.originalSha256!==c.o.m.files[i].sha256||mf.originalBytes!==raw.length||unified.files[i].sourceSha256!==mf.originalSha256)throw Error("Fuente distinta: "+i);
 const mr=await T.read(unifiedId+"|"+i);if(!mr||mr.digest!==unified.files[i].sha256)throw Error("Fragmento unificado no coincide: "+i);await T.unseal(c.key,unifiedId+"|"+i,mr);
 const markerCount=parsed.reduce((s,p)=>s+p.markers.filter(m=>m.role==="ordinal-marker").length,0);if(markerCount!==source.reduce((s,r)=>s+r.groups,0))throw Error("Marcadores no conservados.");
 const blocks=new Map(M.blocks(parsed).map(b=>[b.start,b])),pending=source.filter(r=>!r.coords.length);let hydrate=null;
 async function target(r){if(!hydrate){const rr=await T.read(c.prefix+"|"+i),aa=await T.read(c.outPrefix+"|"+i);if(!rr||!aa||rr.digest!==mf.candidateSha256||aa.digest!==c.audit.files[i].cotejoSha256)throw Error("Cotejo anterior incompatible.");const data=await T.unseal(c.key,c.prefix+"|"+i,rr),audit=await T.unseal(c.key,c.outPrefix+"|"+i,aa),bb=await B.fragment(c.key,c,i,T),dd=await D.fragment(c.key,c,i,T),hh=await H.fragment(c.key,c,i,T);hydrate={q:new Map(data.paragraphs.map(x=>[x.paragraph,x])),a:new Map(audit.results.map(x=>[x.paragraph,x])),bb,dd,hh};}
 const ts=[];for(const p of parsed.slice(r.start,r.end+1)){if(!p.markers.some(x=>x.role==="ordinal-marker"))continue;const q=hydrate.q.get(p.ordinal),a=hydrate.a.get(p.ordinal);if(!q||!a)throw Error("Párrafo sin cotejo.");const v=H.apply(p,D.apply(p,B.apply(p,W.hydrate(p,q,a),hydrate.bb.get(p.ordinal),compare),hydrate.dd.get(p.ordinal),compare),hydrate.hh.get(p.ordinal),compare);for(const g of v.items)ts.push({...Z.target(g),number:g.marker,paragraph:p.ordinal});}
 if(ts.length!==r.groups)throw Error("Formas no conservadas.");return ts;}
 for(let j=0;j<source.length;j++){const r=source[j],block=blocks.get(r.start),ps=parsed.slice(r.start,r.end+1),text=block&&block.end===r.end?block.text:ps.map(p=>p.nodes.map(M.spanish).join("")).join(" "),key=M.norm(text),lk=K.loose(key),exact=[...new Set((ref.texts.get(key)||[]).flatMap(x=>x.labels.map(v=>x.chapter+"."+v)))],lo=[...(looseMap.get(lk)||[])];
 if(r.coords.length){const shared=[...new Set([...exact,...lo])].filter(x=>wanted.has(x));if(shared.length)cataloguedMatches.push({file:i,start:r.start,end:r.end,coordinates:r.coords,missingMatches:shared,exact:exact.filter(x=>wanted.has(x)),state:"possible-shared-or-repeated-text"});continue;}
 const loc=ps.flatMap(p=>p.markers.filter(m=>m.role==="ordinal-marker").map(m=>[p.ordinal,m.ordinal])),numbers=loc.map(([p,n])=>{const z=parsed[p].nodes[n].sub;return z?.length===1&&/^\d+$/.test(z[0].trim())?Number(z[0]):null});
 if(loc.length!==r.groups)throw Error("Ubicaciones de reserva distintas.");
 const label=block?.label||ps[0]?.label||null,left=source.slice(0,j).reverse().find(x=>x.coords.length===1),right=source.slice(j+1).find(x=>x.coords.length===1),lr=left?rank.get(left.coords[0]):null,rr=right?rank.get(right.coords[0]):null;
 const rec={file:i,start:r.start,end:r.end,groups:r.groups,originalSha256:mf.originalSha256,markerLocations:loc,markerNumbers:numbers,completeMarkerSet:K.markerSet(numbers),label,left:left?{coordinate:left.coords[0],file:i,end:left.end}:null,right:right?{coordinate:right.coords[0],file:i,start:right.start}:null,keySha256:await P.sha(enc.encode(key)),candidates:[]};let ts=null;
 for(const coordinate of missing){const [b,ch,v]=coordinate.split("."),n=rank.get(coordinate),labelCompatible=(!label?.bookRaw||aliases.get(K.loose(label.bookRaw))===b)&&(!label?.chapterRaw||Number(label.chapterRaw)===Number(ch))&&(!label?.verseRaw||label.verseRaw===v),bounded=lr!==null&&rr!==null&&lr<n&&n<rr&&rr-lr<=25,twoAnchors=bounded&&left.state==="normalized-text-and-label"&&right.state==="normalized-text-and-label",edge=(!left&&right&&rr===n+1&&source[j+1]===right&&right.state==="normalized-text-and-label")||(!right&&left&&lr===n-1&&source[j-1]===left&&left.state==="normalized-text-and-label"),refs=ref.byCoordinate.get(coordinate)||[],singleReference=refs.length===1&&refs[0].labels.length===1,score=Math.max(0,...refs.map(x=>M.similarity(key,x.key))),uniqueExact=exact.length===1&&exact[0]===coordinate,uniqueLoose=lo.length===1&&lo[0]===coordinate;
 if(!exact.includes(coordinate)&&!lo.includes(coordinate)&&!(labelCompatible&&(bounded||edge||score>=.82))&&score<.94)continue;
 const x={coordinate,labelCompatible,explicitVerse:label?.verseRaw===v,twoAnchors,edge:Boolean(edge),anchorOK:twoAnchors||Boolean(edge),singleReference,exact:exact.includes(coordinate)&&key.length>=8,accentOnly:lo.includes(coordinate)&&!exact.includes(coordinate)&&lk.length>=8,uniqueExact,uniqueLoose,globalConflicts:exact.filter(x=>x!==coordinate).length,similarity:Math.round(score*1000)/1000,witnesses:[]};
 if(labelCompatible&&(x.anchorOK||x.exact||score>=.94)){if(!ts)ts=await target(r);const eds=SNTO05.edition("TAGNT").books.includes(b)?["TAGNT","GRK_NT_WH_PLUS"]:["TAHOT","HEB_OT_PLUS","GRK_OT_PLUS"],sorted=K.markerSet(numbers)?[...ts].sort((a,b)=>a.number-b.number):ts;for(const ed of eds){const w=await witness(coordinate,sorted,ed);x.witnesses.push(w);if(w.sameLanguage&&w.state!=="complete-anchored"&&x.anchorOK){const neighbors=order.slice(Math.max(0,n-2),n+3).filter(k=>k!==coordinate&&k.split(".")[0]===b);for(const k of neighbors){const alt=await witness(k,sorted,ed);if(alt.state==="complete-anchored"||alt.state==="stream-only")x.witnesses.push({...alt,alternateCoordinate:true});}}}}
 rec.candidates.push(x);}
 inventory.push(rec);}
 files.push({file:i,sha256:mf.originalSha256,markers:markerCount,reserveBlocks:pending.length});$("progress").value=i+1;await new Promise(ok=>setTimeout(ok,0));
 }
 const proposals=[],byCoord=new Map();for(const r of inventory){const x=K.choose(r);if(x){const z=byCoord.get(x.coordinate)||[];z.push({r,x});byCoord.set(x.coordinate,z)}}
 for(const [coordinate,z] of byCoord){if(z.length>1&&(new Set(z.map(({r})=>r.keySha256)).size!==1||new Set(z.map(({r})=>r.groups)).size!==1))continue;
 for(const {r,x} of z)proposals.push({file:r.file,start:r.start,end:r.end,groups:r.groups,originalSha256:r.originalSha256,previousCoordinates:[],coordinate,markerLocations:r.markerLocations,markerNumbers:r.markerNumbers,evidence:x});}
 const newCoords=new Set(proposals.map(x=>x.coordinate)),used=new Set(proposals.map(K.id)),locations=new Set(proposals.flatMap(x=>x.markerLocations.map(l=>x.file+":"+l.join(":")))),newMarkers=proposals.reduce((s,x)=>s+x.groups,0);
 const presence=new Map();for(const coordinate of missing){guard();const b=coordinate.split(".")[0],eds=SNTO05.edition("TAGNT").books.includes(b)?["TAGNT","GRK_NT_WH_PLUS"]:["TAHOT","HEB_OT_PLUS","GRK_OT_PLUS"];const results=[];for(const ed of eds)results.push(await witness(coordinate,[],ed));presence.set(coordinate,results)}
 const residual=missing.map(coordinate=>({coordinate,referenceWitnesses:presence.get(coordinate),status:newCoords.has(coordinate)?"verified-candidate":inventory.some(r=>r.candidates.some(c=>c.coordinate===coordinate))||cataloguedMatches.some(r=>r.missingMatches.includes(coordinate))?"review":"no-candidate-not-proof-of-absence",candidates:inventory.flatMap(r=>r.candidates.filter(c=>c.coordinate===coordinate).map(c=>({file:r.file,start:r.start,end:r.end,groups:r.groups,...c}))),cataloguedMatches:cataloguedMatches.filter(r=>r.missingMatches.includes(coordinate))}));
 const counts={files:files.length,markers:files.reduce((s,r)=>s+r.markers,0),coveredBefore:covered.size,missingBefore:missing.length,reserveBlocksBefore:inventory.length,reserveMarkersBefore:inventory.reduce((s,r)=>s+r.groups,0),recoveredCoordinates:newCoords.size,recoveredBlocks:proposals.length,recoveredMarkers:newMarkers,coveredAfterIfActivated:covered.size+newCoords.size,missingAfterIfActivated:missing.length-newCoords.size,reserveBlocksAfterIfActivated:inventory.length-proposals.length,reserveMarkersAfterIfActivated:2905-newMarkers};
 const checks={coverage:counts.files===188&&counts.markers===677840,baseline:counts.coveredBefore===31016&&counts.missingBefore===87&&counts.reserveBlocksBefore===226&&counts.reserveMarkersBefore===2905,priorPreserved:(await T.read(unifiedId+"|manifest")).digest===u.digest,uniqueBlocks:used.size===proposals.length,uniqueMarkers:locations.size===newMarkers,newCoordinates:[...newCoords].every(x=>wanted.has(x)),inventory:residual.length===87&&new Set(residual.map(x=>x.coordinate)).size===87&&residual.every(x=>x.referenceWitnesses.length>=2),conservation:counts.reserveMarkersAfterIfActivated+newMarkers===2905,priorComplements:unified.counts.eligibleComplement===2038};
 const overlay={schema:"SN-BDA-09-COR-05.2.1-COORDINATE-OVERLAY-1",collection:c.o.m.id,parentDigest:u.digest,baseSha256:layer.baseSha256,layerHashes:layer.hashes,referenceSha256:bhash,entries:proposals},overlaySha256=await L.sha(P,overlay);
 let staged=false;if(Object.values(checks).every(Boolean)){const binding=c.o.m.id+"|COR-05.2.1-coordinate-overlay-v1",old=await C.read(binding);if(old){if(await L.sha(P,await C.unseal(c.key,binding,old))!==overlaySha256)throw Error("Capa distinta; no se sobrescribe.");}else await C.write(binding,await C.seal(c.key,binding,overlay),guard);const saved=await C.read(binding);if(await L.sha(P,await C.unseal(c.key,binding,saved))!==overlaySha256)throw Error("Persistencia no confirmada.");staged=true;}
 report={schema:"SN-BDA-09-COR-05.2.1-REPORT-1",collection:c.o.m.id,parentDigest:u.digest,overlaySha256,counts,checks,files,overlay,residual,inventory,cataloguedMatches,stagedLocally:staged,activatedInReader:false,limitations:["No se presume ausencia si no hay candidato.","La Septuaginta se registra como testimonio de otra lengua; no se equipara su numeración a la hebrea. Se examinan hasta dos coordenadas vecinas cuando no coincide la secuencia directa; los desplazamientos son solo candidatos de versificación.","No se fuerza la separación de versículos agrupados ni se reasignan bloques catalogados.","Las dos ediciones disponibles no representan independencia manuscrita; falta validación semántica y activación."]};$("summary").textContent=JSON.stringify({counts,checks,stagedLocally:staged},null,2);$("download").disabled=false;status(staged?"Cotejo residual guardado. Descarga el informe.":"Controles pendientes. Descarga el informe.");
 }catch(e){status("No completado: "+e.message)}finally{reader?.close();V.lock();$("pass").value=$("bpass").value="";busy=false;$("run").disabled=false}};
$("download").onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_BDA_09_COR_05_2_1_INFORME_COORDENADAS.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
})();