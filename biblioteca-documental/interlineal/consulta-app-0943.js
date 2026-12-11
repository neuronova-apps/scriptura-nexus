"use strict";
(function(){
 const $=x=>document.getElementById(x),V=SNPBibleVault("documentos-locales-v1"),B=SNPBibleVault("biblioteca-local"),S=SNBDASession,P=SNBDA09Custody,M=SNBDA09Final,C=SNBDA09IndexCache,D=SNBDA09Diagnostic,E=SNBDA09Profile,L=SNBDA09Ling,X=SNBDA09Cross,T=SNBDA09Portable,R=SNBDA09Remote,Q=SNBDA09PortableRemote,F=SNBDA09Proof,U=SNBDA09View;
 const EXPECTED="09.3-index-3";
 if(M.VERSION!==EXPECTED){$("revision").textContent="Versión incompatible: "+M.VERSION+". Abre consulta-0933.html."; $("accessNotice").textContent=$("revision").textContent;$("accessNotice").hidden=false; $("content").hidden=true;$("access").hidden=true;return;}
 $("revision").textContent="Catálogo: "+EXPECTED+" · Copia portátil: "+T.VERSION+" · "+U.VERSION;
 let portableProof=null,dictionary=null,lingProof=null,prior=null,blob=null,opened=null,ref=null,binding=null,rows=[],report=null,byCoord=new Map(),epoch=0,busy=false;
 function status(s){$("status").textContent=s;const notice=$("accessNotice");const routine=/^(?:Índice .* disponible\. Puedes consultar el interlineal\.|Catálogo .* disponible\.|\d+ aparición\(es\) · consulta local · campos candidatos\.|Biblioteca bloqueada\.|Inicia sesión privada\.)$/.test(s);notice.textContent=routine?"":s;notice.hidden=routine||!s}
 function add(p,t,s){const e=document.createElement(t);e.textContent=s;p.append(e);return e}
 function guard(mark){if(mark!==epoch||!V.isUnlocked())throw Error("Sesión cerrada.")}
 function sync(){const on=V.isUnlocked();$("access").hidden=on;$("portable").hidden=!on;$("manage").hidden=!on;$("lock").hidden=!on;$("content").hidden=!on||!ref||!opened;$("lookup").hidden=!report;for(const e of document.querySelectorAll("button,input,select"))e.disabled=busy;$("report").disabled=busy||!report;$("lingAudit").disabled=busy||!report||!dictionary;$("lingReport").disabled=busy||!lingProof;$("build").disabled=busy||!opened||!ref;$("portableSave").disabled=busy||!report||!lingProof;$("portableRecover").disabled=busy||!on;$("portableReport").disabled=busy||!portableProof;syncVerseNavigation()}
 function locked(){epoch++;V.lock();B.lock();blob=opened=ref=binding=report=null;portableProof=null;restoredCross=null;dictionary=null;lingProof=null;prior=null;rows=[];$("portableToken").value="";$("portableStatus").textContent="";$("portable").open=false;$("technicalInfo").open=false;$("manage").open=false;byCoord.clear();$("lingSummary").textContent="";$("dictionaryStatus").textContent="";$("reserves").textContent="";$("result").replaceChildren();$("strongNotice").hidden=true;$("reader").href="../";$("strongContext").href="../strong/";$("coverage").textContent="";$("pass").value=$("otherPass").value="";status("Biblioteca bloqueada.");sync()}
 async function op(fn){if(busy)return;busy=true;sync();const mark=epoch;try{await fn(mark)}catch(e){if(mark===epoch){status("No completado: "+e.message);if($("portable").open)$("portableStatus").textContent=e.message}}finally{busy=false;$("portableToken").value="";$("pass").value=$("otherPass").value="";sync()}}
 async function loadReference(mark,pass=""){
  try{if(!B.isUnlocked()){const m=await S.resume(B,"biblioteca-local");if(!m){if(!pass)throw Error("Inicia sesión también en la biblioteca bíblica.");await B.unlock(pass,"unlock")}}guard(mark);
   const f=(await B.inspect()).entries.find(x=>x.id==="LBLA");if(!f)throw Error("Recupera primero la edición LBLA de la biblioteca bíblica.");const data=await B.get("LBLA",f.bytes);if(!data)throw Error("No se pudo abrir LBLA.");
   const pack=SNBDA.unpack(data),hash=await P.sha(pack.raw);if(pack.code!=="LBLA"||hash!=="19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6")throw Error("La edición LBLA no coincide con la referencia histórica.");guard(mark);return M.refIndex(JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(pack.raw)));
  }finally{B.lock()}
 }
 function opts(id,vals){const s=$(id);s.replaceChildren();for(const [v,l] of vals){const o=add(s,"option",l);o.value=v}}
 function chapters(){const b=$("book").value;opts("chapter",[...ref.chapters].filter(x=>x.startsWith(b+".")).map(x=>[x,x.split(".")[1]]));verses()}
 function verses(){const c=$("chapter").value;opts("verse",[...ref.coords].filter(x=>x.startsWith(c+".")).map(x=>[x,x.split(".")[2]]));$("result").replaceChildren();reader()}
 function reader(){const c=$("verse").value;$("reader").href=U.readerHref(c);$("strongContext").href=U.strongHref(c);$("strongNotice").hidden=!!dictionary;syncVerseNavigation()}
 function rememberPassage(){const h=U.hash($("verse").value);if(h&&location.hash!==h)history.replaceState(null,"",location.pathname+location.search+h);reader()}
 function adjacentVerse(coords,current,delta){
  if(!coords||![-1,1].includes(delta))return null;
  const ordered=[...coords],i=ordered.indexOf(current);
  return i<0?null:ordered[i+delta]||null
 }
 function syncVerseNavigation(){
  const c=$("verse").value,ready=V.isUnlocked()&&!busy&&!!report&&!!ref;
  $("previousVerse").disabled=!ready||!adjacentVerse(ref?.coords,c,-1);
  $("nextVerse").disabled=!ready||!adjacentVerse(ref?.coords,c,1)
 }
 function selectPassage(id=new URLSearchParams(location.hash.slice(1)).get("pasaje")){const target=U.coordinate(id);if(!target||!ref?.coords.has(target.id))return false;$("book").value=target.book;chapters();$("chapter").value=target.book+"."+target.chapter;verses();$("verse").value=target.id;reader();return true}
 async function stepVerse(delta){
  if(busy||!report||!V.isUnlocked())return;
  const target=adjacentVerse(ref?.coords,$("verse").value,delta);
  if(!target)return;
  await op(async mark=>{guard(mark);if(selectPassage(target))await showPassage(mark)})
 }
 async function openRequested(mark){if(selectPassage())await showPassage(mark)}
 function validate(a){if(!Array.isArray(a)||a.length>150000)throw Error("Índice no válido.");for(const r of a)if(!Number.isSafeInteger(r.file)||r.file<0||r.file>=188||!Number.isSafeInteger(r.start)||!Number.isSafeInteger(r.end)||r.start<0||r.end<r.start||r.end>100000||!Number.isSafeInteger(r.groups)||r.groups<1||!Array.isArray(r.coords)||r.coords.some(c=>!ref.coords.has(c))||!["no-label-or-short","unknown-book-label","ambiguous","no-exact-match","normalized-text-and-label","context-label-text","boundary-label-text"].includes(r.state)||!!r.coords.length!==["normalized-text-and-label","context-label-text","boundary-label-text"].includes(r.state)||["context-label-text","boundary-label-text"].includes(r.state)&&(r.coords.length!==1||!r.evidence||!ref.coords.has(r.evidence.left)||!ref.coords.has(r.evidence.right)||!Number.isFinite(r.evidence.similarity)||r.evidence.similarity<(r.state==="boundary-label-text"?0.90:0.78)||r.evidence.similarity>1))throw Error("Registro de índice inválido.");return a}
 function activate(a){lingProof=null;rows=validate(a);report=M.audit(rows,ref,188);if(report.version!==EXPECTED||!Array.isArray(report.contextual)||!Array.isArray(report.unresolved)||!Array.isArray(report.boundary)){report=null;throw Error("Informe incompatible con la versión activa.");}byCoord.clear();for(const r of rows)for(const c of r.coords){const l=byCoord.get(c)||[];l.push(r);byCoord.set(c,l)}$("reserves").textContent=report.missing.join(" · ");const n=report.counts;$("coverage").textContent=n.covered.toLocaleString("es-PE")+" de 31.103 coordenadas reconocidas por texto, etiqueta y, cuando corresponde, contexto acotado · "+n.missing.toLocaleString("es-PE")+" pendientes · "+n.overlaps.toLocaleString("es-PE")+" con varias apariciones. No es una validación semántica.";opts("book",ref.books.map(x=>[x.code,x.name]));chapters();$("manage").open=false;$("portable").open=false;$("technicalInfo").open=false;sync()}
 async function load(mark,pass=""){blob=await P.read();guard(mark);if(!blob){$("manage").open=true;$("portable").open=true;status("No hay originales locales. Abre Preparación y verificación documental > Copia privada y acceso desde otros navegadores.");return}opened=await P.open(V.sessionKey(),blob);ref=await loadReference(mark,pass);binding=opened.m.id+"|"+M.VERSION;guard(mark);try{const c=await C.read(binding);if(c){const a=await C.unseal(V.sessionKey(),binding,c);guard(mark);activate(a);await loadDictionary(mark);await loadPortableProof(mark);status("Índice "+EXPECTED+" disponible. Puedes consultar el interlineal.");await openRequested(mark);return}}catch{guard(mark)}prior=null;try{const oldBinding=opened.m.id+"|"+M.BASE,c=await C.read(oldBinding);if(c){const old=validate(await C.unseal(V.sessionKey(),oldBinding,c));guard(mark);if(old.some(r=>r.state==="boundary-label-text"))throw Error("Índice previo incompatible.");prior=old}}catch{guard(mark);prior=null}
 $("baseline").textContent=prior?"Índice anterior disponible. Se revisarán "+new Set(prior.filter(r=>!r.coords.length).map(r=>r.file)).size+" archivos con pendientes.":"Índice anterior no disponible en este dispositivo. Se reconstruirá desde los originales guardados, sin importarlos.";
 $("manage").open=true;status("Originales conservados. Pulsa Conciliar los registros pendientes.");sync()}
 $("unlock").onclick=()=>op(async mark=>{const [di,bi]=await Promise.all([V.inspect(),B.inspect()]);if(!di.configured||!bi.configured||!bi.entries.some(x=>x.id==="LBLA")){status("Este navegador aún necesita recuperar la biblioteca privada. Usa Recuperar biblioteca privada, con el token de lectura y las frases originales.");return}const pass=$("otherPass").value||$("pass").value;const m=await S.start(V,"documentos-locales-v1",$("pass").value,$("otherPass").value,$("remember").checked,"unlock");guard(mark);if(m.mode!=="manual")S.watch(locked);await load(mark,pass)});
 $("lock").onclick=async()=>{await S.end();locked()};
 $("build").onclick=()=>op(async mark=>{guard(mark);const all=[],byFile=new Map();if(prior)for(const r of prior){const a=byFile.get(r.file)||[];a.push(r);byFile.set(r.file,a)}
  const targets=prior?[...byFile].filter(([,a])=>a.some(r=>!r.coords.length)).map(([i])=>i):Array.from({length:188},(_,i)=>i);const selected=new Set(targets);let done=0;
  for(let i=0;i<188;i++){guard(mark);if(prior&&!selected.has(i)){all.push(...(byFile.get(i)||[]));continue}
   status("Conciliando archivo "+(++done)+" de "+targets.length+"…");const raw=await P.original(V.sessionKey(),blob,opened,i);guard(mark);const parsed=E.capture(new TextDecoder("utf-8").decode(raw),document);all.push(...(prior?M.refine(parsed,byFile.get(i),ref,i):M.scan(parsed,ref,i)));await new Promise(ok=>setTimeout(ok,0))}
  if(prior){const before=prior.flatMap(r=>r.coords),after=new Set(all.flatMap(r=>r.coords));if(before.some(c=>!after.has(c))||all.length!==prior.length||all.reduce((n,r)=>n+r.groups,0)!==prior.reduce((n,r)=>n+r.groups,0))throw Error("Conciliación no conservativa. Índice previo intacto.");}
  guard(mark);validate(all);const sealed=await C.seal(V.sessionKey(),binding,all);guard(mark);await C.write(binding,sealed,()=>guard(mark));guard(mark);activate(all);await loadDictionary(mark);status("Catálogo "+EXPECTED+" disponible.");await openRequested(mark);});
 $("book").onchange=()=>{chapters();rememberPassage()};$("chapter").onchange=()=>{verses();rememberPassage()};$("verse").onchange=()=>{$("result").replaceChildren();rememberPassage()};
 async function showPassage(mark){
  const c=$("verse").value,found=byCoord.get(c)||[],out=$("result");out.replaceChildren();rememberPassage();
  if(!found.length){add(out,"p","Sin correspondencia documental confirmada para este versículo. Se conserva como reserva.");return}
  const name=ref.books.find(b=>b.code===$("book").value)?.name||$("book").value,coord=U.coordinate(c);
  for(const r of found){guard(mark);const raw=await P.original(V.sessionKey(),blob,opened,r.file);guard(mark);const parsed=E.capture(new TextDecoder("utf-8").decode(raw),document).slice(r.start,r.end+1),section=add(out,"article","");
   add(section,"h2",name+" "+coord.chapter+":"+coord.verse+(found.length>1?" · aparición "+(found.indexOf(r)+1):""));
   if(["context-label-text","boundary-label-text"].includes(r.state)){const n=add(section,"p","Correspondencia contextual; la redacción original puede diferir de LBLA.");n.className="il-note"}
   const note=add(section,"p","Lectura interlineal por marcador. El español próximo procede del texto de la fuente; no es una traducción literal ni una alineación individual certificada.");note.className="il-note";
   for(const p of parsed){const text=p.nodes.map(M.spanish).join("").replace(/\s+/g," ").trim();if(text){const line=add(section,"p",text);line.className="il-passage"}const groups=D.groups(p);if(groups.length){U.renderInterlinear(document,section,p,groups,M.spanish,L.classify,a=>X.evaluate(a,dictionary?.pack),dictionary?.pack,c,L.labels)}}
  }
  guard(mark);status(found.length+" aparición(es) · consulta local · campos candidatos.")
 }
 $("previousVerse").onclick=()=>stepVerse(-1);$("nextVerse").onclick=()=>stepVerse(1);
 $("lookup").onsubmit=e=>{e.preventDefault();op(showPassage)};
 window.addEventListener("hashchange",()=>{if(!busy&&V.isUnlocked()&&report)op(openRequested)});
 $("report").onclick=()=>{if(!report||report.version!==EXPECTED||!V.isUnlocked())return;const u=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download="SN_BDA_09_3_catalogo_09.3-index-3.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};


 function proofId(){return opened.m.id+"|"+M.VERSION+"|"+X.VERSION+"|"+dictionary.identity.sha256}
 async function loadDictionary(mark){
  dictionary=null;lingProof=null;$("lingSummary").textContent="";
  try{dictionary=await X.readDictionary(V.sessionKey(),SNStrongES.validate,()=>guard(mark));guard(mark);
   $("dictionaryStatus").textContent="Strong español disponible · "+dictionary.identity.status+" · "+dictionary.identity.counts.H+" entradas H / "+dictionary.identity.counts.G+" entradas G.";
   const id=proofId(),b=await C.read(id);if(b){const q=await C.unseal(V.sessionKey(),id,b);guard(mark);if(q.version===X.VERSION&&q.catalogVersion===M.VERSION&&q.dictionary.sha256===dictionary.identity.sha256&&q.counts.groups===report.counts.groups){lingProof=q;showLing()}}
  }catch(e){guard(mark);if(!dictionary)$("dictionaryStatus").textContent="Strong español no disponible para cotejo local. Abre Strong y recupera su copia privada si corresponde. La consulta interlineal sigue disponible.";else $("dictionaryStatus").textContent="Diccionario disponible; informe anterior no recuperado."}
  reader();sync()
 }
 function showLing(){const n=lingProof.counts,s=n.states;$("lingSummary").textContent=n.groups.toLocaleString("es-PE")+" grupos revisados · "+n.withStrongCandidate.toLocaleString("es-PE")+" con candidatos Strong · "+((s.exact||0)+(s.normalized||0)).toLocaleString("es-PE")+" coincidencias únicas de código y lema · "+(s.different||0).toLocaleString("es-PE")+" diferencias · "+(s.missing||0).toLocaleString("es-PE")+" códigos no disponibles. No equivale a validación semántica."}
 $("lingAudit").onclick=()=>op(async mark=>{guard(mark);if(!report||!dictionary)throw Error("Catálogo o diccionario no disponible.");const acc=X.count();
  for(let i=0;i<188;i++){guard(mark);status("Cotejando Strong "+(i+1)+" de 188…");const raw=await P.original(V.sessionKey(),blob,opened,i);guard(mark);const parsed=E.capture(new TextDecoder("utf-8").decode(raw),document);for(const p of parsed)for(const g of D.groups(p))X.tally(acc,L.classify(g),dictionary.pack);await new Promise(ok=>setTimeout(ok,0))}
  guard(mark);if(acc.groups!==report.counts.groups||Object.values(acc.states).reduce((a,b)=>a+b,0)!==acc.occurrences)throw Error("Recuentos inconsistentes.");
  const proof=X.report(acc,report,dictionary.identity),id=proofId(),sealed=await C.seal(V.sessionKey(),id,proof);guard(mark);await C.write(id,sealed,()=>guard(mark));guard(mark);lingProof=proof;showLing();status("Cotejo Strong guardado. Descarga el informe de cotejo.");});
 $("lingReport").onclick=()=>{if(!lingProof||!V.isUnlocked())return;const u=URL.createObjectURL(new Blob([JSON.stringify(lingProof,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download="SN_BDA_09_4_cotejo_strong_09.4-cotejo-1.json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};

 function remoteClient(module,mark){return module.client($("portableToken").value.trim(),(url,init)=>{guard(mark);return fetch(url,init)})}
 function progress(label){return (i,n)=>{$("portableStatus").textContent=label+" "+i+" de "+n+"…"}}
 async function confirmPortable(p,action,remote,mark){
  const proof={schema:"SN-BDA-09-PORTABLE-PROOF-1",action,collection:p.collection,catalogVersion:T.CAT,counts:M.audit(p.rows,ref,188).counts,linguisticVersion:p.linguistic.version,crossVersion:p.cross.version,dictionarySHA256:p.cross.dictionary.sha256,remoteCommit:remote.commit,encryptedBytes:remote.bytes,verified:true};
  portableProof=await F.save(C,V.sessionKey(),p.collection,report.counts,proof,()=>guard(mark));
  showPortableProof();
 }
 function showPortableProof(){
  $("portableStatus").textContent=portableProof.action==="saved"?"Copia del catálogo e informes guardada y comprobada. Puedes revocar el permiso de escritura.":"Interlineal preparado recuperado. No es necesario repetir el procesamiento ni las auditorías.";
  sync()
 }
 async function loadPortableProof(mark){
  portableProof=null;try{const p=await F.read(C,V.sessionKey(),opened.m.id,report.counts,()=>guard(mark));guard(mark);if(p){portableProof=p;showPortableProof()}}catch(e){guard(mark);$("portableStatus").textContent="Constancia local no disponible o incompatible; el catálogo sigue intacto."}
  sync()
 }
 $("portableSave").onclick=()=>op(async mark=>{
  guard(mark);if(!report||!lingProof)throw Error("Se requiere el catálogo y el cotejo ya ejecutado.");
  const id=opened.m.id,lingId=id+"|"+M.VERSION+"|"+L.VERSION,lb=await C.read(lingId);if(!lb)throw Error("Falta el informe lingüístico local de este navegador.");
  const linguistic=await C.unseal(V.sessionKey(),lingId,lb);guard(mark);
  const p=T.check({schema:T.VERSION,collection:id,catalogVersion:M.VERSION,rows,linguistic,cross:lingProof},id,M,ref,validate),c=remoteClient(Q,mark);
  portableProof=null;sync();
  const staging=T.binding(id)+"|pending";let b=await C.read(staging);guard(mark);
  if(b){const q=T.check(await C.unseal(V.sessionKey(),T.binding(id),b),id,M,ref,validate);if(JSON.stringify(q)!==JSON.stringify(p))throw Error("La copia local preparada difiere de los informes actuales; no se sobrescribirá.")}
  else{b=await C.seal(V.sessionKey(),T.binding(id),p);guard(mark);await C.write(staging,b,()=>guard(mark))}
  guard(mark);$("portableStatus").textContent="Paquete cifrado conservado en este navegador. Comprobando respaldo remoto…";
  const previous=await c.availability();if(!previous.active)await c.publish(b,progress("Guardando catálogo cifrado"),s=>{$("portableStatus").textContent=s});
  const remote=await c.availability();if(!remote.active)throw Error("El manifiesto aún no se confirmó.");
  const received=await c.download(progress("Verificando catálogo remoto"),remote.commit);guard(mark);
  const q=T.check(await C.unseal(V.sessionKey(),T.binding(id),received),id,M,ref,validate);guard(mark);
  if(JSON.stringify(q)!==JSON.stringify(p))throw Error("La copia remota difiere de esta versión local. No se sobrescribió.");
  await confirmPortable(q,"saved",remote,mark)
 });
 $("portableRecover").onclick=()=>op(async mark=>{
  guard(mark);const originalClient=remoteClient(R,mark),catalogClient=remoteClient(Q,mark);
  const remote=await catalogClient.availability();if(!remote.active)throw Error("Todavía no se guardó el catálogo preparado desde el navegador de origen.");
  ref=await loadReference(mark);guard(mark);let local=await P.read();
  if(!local){const recovered=await originalClient.download(progress("Recuperando originales cifrados"));const verified=await P.verify(V.sessionKey(),recovered,progress("Comprobando huellas originales"),()=>guard(mark));guard(mark);
   // Validate the derived package against the original collection before committing any local data.
   const rb=await catalogClient.download(progress("Recuperando catálogo cifrado"),remote.commit),p=T.check(await C.unseal(V.sessionKey(),T.binding(verified.m.id),rb),verified.m.id,M,ref,validate);guard(mark);
   await P.save(recovered,()=>guard(mark));local=recovered;await restoreDerived(p,verified.m.id,mark)
  }else{const verified=await P.open(V.sessionKey(),local),rb=await catalogClient.download(progress("Recuperando catálogo cifrado"),remote.commit);guard(mark);const p=T.check(await C.unseal(V.sessionKey(),T.binding(verified.m.id),rb),verified.m.id,M,ref,validate);await restoreDerived(p,verified.m.id,mark)}
  guard(mark);await load(mark);guard(mark);try{navigator.storage?.persist?.().catch(()=>{})}catch{}
  if(!report)throw Error("No se pudo activar el catálogo recuperado.");
  const p={collection:opened.m.id,rows,linguistic:{version:L.VERSION},cross:restoredCross};await confirmPortable(p,"recovered",remote,mark)
 });
 let restoredCross=null;
 async function restoreDerived(p,id,mark){
  const entries=[[id+"|"+M.VERSION,p.rows],[id+"|"+M.VERSION+"|"+L.VERSION,p.linguistic],[id+"|"+M.VERSION+"|"+X.VERSION+"|"+p.cross.dictionary.sha256,p.cross]];
  // Existing accepted caches are never overwritten if their plaintext differs.
  const pending=[];for(const [key,value] of entries){guard(mark);const old=await C.read(key);if(old){const existing=await C.unseal(V.sessionKey(),key,old);if(JSON.stringify(existing)!==JSON.stringify(value))throw Error("Índice local diferente. No se sobrescribirá.")}else pending.push([key,await C.seal(V.sessionKey(),key,value)])}
  for(const [key,sealed] of pending){guard(mark);await C.write(key,sealed,()=>guard(mark))}
  restoredCross=p.cross
 }
 $("portableReport").onclick=()=>{if(!portableProof||!V.isUnlocked())return;const u=URL.createObjectURL(new Blob([JSON.stringify(portableProof,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=u;a.download="SN_BDA_09_4_portabilidad_"+portableProof.action+".json";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
 sync();op(async mark=>{const m=await S.resume(V,"documentos-locales-v1");if(m){S.watch(locked);await load(mark)}else status("Inicia sesión privada.")});
})();
