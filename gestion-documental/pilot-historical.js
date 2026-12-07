"use strict";
(function(root){
 const PINS={"LBLA":["89","fcb7543a6888d06583be554ac8a08008100bbc927ee9e8bb7d8cd6763bbfef67","19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6","1abc66a4-11b3-4c0c-aabd-f54af8ad4f52"],"NBLA":["103","8310b6ab08d34f3bfeecee1d985d99de73bdfc9a737c149042606c77b6a74231","d7da3e2c0afa5f3ee11111d1b27babd28e3ba26fa8c637cf8d4e069b244c050a","d5183e7c-b519-4e82-b8e8-9ecd9017264f"],"RVR1960":["149","b1572e3e82ccd1f30bb2ac425d3f10eaf710185e54609443d2cb8296112d3575","16fc642cbcc17700466de296a4700b55bcb7078821d9471dfdb47890ff518bd0","daf84186-dbe1-4e9f-9d36-0913ccc8b906"],"RVC":["146","6eb0ab3a461e61666d115f7d18f82158bfa745f2d0c8fc979795c1d26ad94864","9f65456ae1fac29228f3233585bd3e72fd1072f62fa4049448c2d980d808623f","98797003-4511-4f12-9baa-340c0d2de2a7"],"RVA2015":["1782","64020cc88c75d2b995784132e95d7ad82d0c61555e61db7e9200644e1c8b037d","996f09ab745912e04c0008bd486f67f6cb9f69d0abffee67864611b8613c0c9e","4877d978-0db6-4256-a8f6-ea8c232cd655"],"NVI":["128","82a472aeb4ad8054451c3f99679bde5493cb9a4bb2851d37a3b031d22bdc8feb","20701cebfb7a9bf507e4cf59ee8c0abd27671f3a67032f0bd70531d4903cd989","779eb474-0e7d-4caa-80b1-f0d8a479967c"],"NTV":["127","a13d50257dadb4280b1ae0fe73baaa9d9ec07e80d0d34a5f7e5d013951c18e93","2eb1d1412042cbef47aa8306ed56cc456609bbc878c6b01da55bad5225b59af4","d1fd8680-cf2d-4619-b386-1d54b7ccbf76"],"TLA":["176","00f1a11b59a8e08f796c398a582e898f9717d953fc95b4baec154da6164a4a91","97134c816f5a21b239763d677159baedf521df0b81a9db92e4828c67d43af2ee","40ab1561-fd7c-4199-9832-968711bcae07"],"DHH94I":["52","b3815d08aba776ff71d17966027ce5debefa6785c7889c83a1f10f650080118e","3c9564d50363543e0d8a60fec163a0b9726e2b4a8a2d918b024ea233cad307d8","3d5d7f09-4f94-41dd-b9f0-05c9ae8ad42d"],"DHHS94":["1846","6636e49b32a98056c7fa1cb8f2fa8200700fd3a891516ab55b95c0420d8e58bf","304906e19273887aba69d9c186bcc2d6cf47309f4afb23ac1b31c0540cb395ab","e4676ff7-35ad-4f48-a9fc-cfe7a6dd82ab"]},EDITIONS=Object.keys(PINS),STATES=["exists","absent","partial","ambiguous","pending"];

 const MASTERS=Object.freeze({"JOSUE":{"name":"Josué","n":425,"sha":"653708f03ef270e51fba5583e7001b7d485ef76458cf909849580d763ce83cfb","w":103,"scope":13},"JUECES":{"name":"Jueces","n":400,"sha":"955ede936c05124058b4e5da541cd8e86015775a1518e93a8bf18c6f26c6f677","w":164,"scope":4},"RUT":{"name":"Rut","n":756,"sha":"2224793230b0f4546c7f98ea073cdc766f620ef627bf8b96024d8e2158aabaa6","w":167,"scope":29},"1_SAMUEL":{"name":"1 Samuel","n":1061,"sha":"e1d223e1b5be4fbacc6c9bdfa10e5b809628975eccca989ea7c1e484fa93bffc","w":267,"scope":50},"2_SAMUEL":{"name":"2 Samuel","n":1343,"sha":"ef6b1710799a08deabb0b7a8145846eb3a3d637af7980ba4b2d8ce983d7337ef","w":353,"scope":100},"1_REYES":{"name":"1 Reyes","n":1350,"sha":"b3278db8f6b246728a1611a147a836a384ba0d27494aeac6a8b1ee607babbf55","w":144,"scope":92},"2_REYES":{"name":"2 Reyes","n":1569,"sha":"7fbb5d1210b8fd8c2c19fdcfc9c3ec87d58727bd776490b95cfcc29aec98ca35","w":238,"scope":106},"1_CRONICAS":{"name":"1 Crónicas","n":2651,"sha":"56ac80f419667d94f25d5cd65315feac2c480f20a9710be7b7a1389be8f3ecec","w":328,"scope":180},"2_CRONICAS":{"name":"2 Crónicas","n":1966,"sha":"7b7225c8c388093a2ae48337b6df0940eae7de751719bfcc65e85aefe632f7ee","w":274,"scope":446},"ESDRAS":{"name":"Esdras","n":1428,"sha":"5889e99eac4cab213de3100ab010b6bf147d36c5a76a8cd50806e30494198b81","w":301,"scope":97},"NEHEMIAS":{"name":"Nehemías","n":1421,"sha":"017905aad208e380b38af95e73b937e75eea87037c28542cc85310df2f44088a","w":650,"scope":179},"ESTER":{"name":"Ester","n":720,"sha":"f64c7ad3c22dd940af4b7d26f8f2796a9015f19b7ce1747508c0ceee29bf6ddc","w":217,"scope":58},"HISTORICOS":{"name":"Históricos (bloque)","n":318,"sha":"1302f13c7a39f478fb03b32d02cc81a8bbb793a25ae04c3cf5b0f732888244b8","w":39,"scope":6}});
 const COMPLETED=new Set(["JOSUE","JUECES","RUT","1_SAMUEL","2_SAMUEL","1_REYES","2_REYES","1_CRONICAS","2_CRONICAS","ESDRAS","NEHEMIAS","ESTER","HISTORICOS"]);
 const check=(x,m)=>{if(!x)throw Error(m)},hex=/^[a-f0-9]{64}$/;
 async function sha(bytes,cryptoImpl){return Array.from(new Uint8Array(await cryptoImpl.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("")}
 async function product(p,cryptoImpl){
  check(p?.encoding==="base64-gzip"&&hex.test(p.sha256)&&Number.isInteger(p.size_bytes)&&p.size_bytes>0&&p.size_bytes<=8388608&&typeof p.content==="string"&&p.content.length<=11184812,"Producto incompatible.");
  const bytes=Uint8Array.from(atob(p.content),c=>c.charCodeAt(0));check(bytes.length===p.size_bytes&&bytes[0]===31&&bytes[1]===139&&await sha(bytes,cryptoImpl)===p.sha256,"Integridad de producto incorrecta.");
 }
 async function verify(r,identity,part,source=null,cryptoImpl=root.crypto){
  const m=MASTERS[identity];check(m&&r?.identity===identity&&r.source_sha256===m.sha&&r.candidate_count===m.n&&r.production_writes===0&&r.approved===false&&r.active===false&&hex.test(r.structure_sha256)&&hex.test(r.reference_sha256),"Identidad incompatible.");
  check(Object.keys(r.products||{}).length===2,"Productos incompletos.");
  if(part==="source"){
   check(r.schema==="snp-w33e38-3-source-v1"&&r.counts?.candidate_count===m.n&&r.counts.remaining_flags===m.w&&r.counts.scope_review===m.scope&&r.products.A?.sha256===r.structure_sha256&&r.products.C?.sha256===r.reference_sha256,"Fuente incompatible.");
   await product(r.products.A,cryptoImpl);await product(r.products.C,cryptoImpl);
  }else{
   const p=PINS[part],e=r.edition;
   check(source&&source.identity===identity&&r.structure_sha256===source.structure_sha256&&r.reference_sha256===source.reference_sha256,"Procedencia incompatible.");
   check(p&&r.schema==="snp-w33e38-3-edition-v1"&&r.real_coordinate_reprocessing===true&&r.evaluations===m.n&&e?.edition===part&&e.version_id===p[0]&&e.sha256===p[1]&&e.source_sha256===p[2]&&e.artifact_id===p[3],"Edición incompatible.");
   check(Object.keys(r.counts||{}).length===5&&STATES.every(k=>Number.isInteger(r.counts[k])&&r.counts[k]>=0)&&STATES.reduce((s,k)=>s+r.counts[k],0)===m.n,"Recuento incompatible.");
   check(r.review_counts&&Object.values(r.review_counts).every(x=>Number.isInteger(x)&&x>=0&&x<=m.n),"Revisión incompatible.");
   await product(r.products.D,cryptoImpl);await product(r.products.E,cryptoImpl);
  }return r;
 }
 async function assemble(identity,source,parts,cryptoImpl=root.crypto){
  await verify(source,identity,"source",null,cryptoImpl);
  check(Object.keys(parts).length===10&&EDITIONS.every(e=>parts[e]),"Faltan ediciones.");
  const entries=[],products={},counts=Object.fromEntries(STATES.map(k=>[k,0]));
  for(const k of ["A","C"])products[k]={sha256:source.products[k].sha256,size_bytes:source.products[k].size_bytes};
  for(const e of EDITIONS){const p=await verify(parts[e],identity,e,source,cryptoImpl);entries.push(p);for(const k of STATES)counts[k]+=p.counts[k];for(const k of ["D","E"])products[e+"."+k]={sha256:p.products[k].sha256,size_bytes:p.products[k].size_bytes}}
  const manifest={schema:"snp-historical-sharded-manifest-v1",identity,source_sha256:source.source_sha256,structure_sha256:source.structure_sha256,reference_sha256:source.reference_sha256,candidate_count:MASTERS[identity].n,evaluations:MASTERS[identity].n*10,edition_snapshot:entries.map(x=>x.edition),products,active:false,production_authorized:false};
  manifest.version_id=await sha(new TextEncoder().encode(JSON.stringify(manifest)),cryptoImpl);
  return {schema:"snp-w33e38-3-private-result-v1",identity,source,editions:entries,counts,manifest,evaluations:manifest.evaluations,real_coordinate_reprocessing:true,production_writes:0,approved:false,active:false};
 }

 function mount(client){
  const by=id=>document.getElementById(id),select=by("histMaster"),run=by("histRun"),save=by("histExport"),status=by("histStatus"),rows=by("histRows");
  let user=null,generation=0,busy=false,cache={};
  const chosen=()=>select.value;
  function sync(){const completed=COMPLETED.has(chosen());run.textContent=completed?"Maestro conservado · no reprocesar":"Procesar maestro";select.disabled=!user||busy;run.disabled=!user||busy||completed||!!cache[chosen()]?.result;save.disabled=!user||busy||!cache[chosen()]?.result}
  function render(){rows.replaceChildren();const s=cache[chosen()];for(const e of EDITIONS){if(!s?.parts[e])continue;const p=document.createElement("p"),c=s.parts[e].counts;p.textContent=e+" · "+c.exists+" existentes · "+c.ambiguous+" ambiguas · "+c.pending+" pendientes · "+c.absent+" ausentes · "+c.partial+" parciales";rows.append(p)}}
  function setUser(next){if(user?.id!==next?.id){generation++;busy=false;cache={};rows.replaceChildren();status.textContent=next?"Selecciona un maestro.":"Inicia sesión."}user=next||null;sync()}
  select.addEventListener("change",()=>{render();status.textContent=cache[chosen()]?.result?"Versión verificada; exporta el resultado.":COMPLETED.has(chosen())?"Maestro procesado y conservado en W3.3E.3.8.4. No reprocesar; recupera el JSON en Exportaciones históricas conservadas.":"Selecciona Procesar maestro.";sync()});
  run.addEventListener("click",async()=>{
   if(!user||busy||COMPLETED.has(chosen())||cache[chosen()]?.result)return;
   const id=user.id,g=++generation,identity=chosen();busy=true;sync();
   const current=()=>g===generation&&user?.id===id;
   const s=cache[identity]??={source:null,parts:{},result:null};
   async function request(part){
    const {data,error}=await client.auth.getSession();check(!error&&data.session?.user.id===id&&current(),"Sesión no disponible.");
    const r=await fetch("https://scriptura-nexus-worker.onrender.com/pilot-historical-"+identity.toLowerCase()+"-"+part.toLowerCase(),{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token},credentials:"omit",cache:"no-store",redirect:"error"});
    check(current(),"Sesión modificada.");check(r.ok,"No se confirmó "+part+" ("+r.status+"). Reintenta sin cerrar la página.");
    return verify(await r.json(),identity,part,s.source);
   }
   try{
    if(!s.source){status.textContent="Verificando fuente…";const src=await request("source");if(!current())return;s.source=src}
    for(const e of EDITIONS){if(s.parts[e])continue;status.textContent="Procesando "+e+" · "+Object.keys(s.parts).length+"/10";const p=await request(e);if(!current())return;s.parts[e]=p;render()}
    const result=await assemble(identity,s.source,s.parts);if(!current())return;s.result=result;status.textContent="10/10 ediciones · "+result.evaluations+" evaluaciones · 22/22 productos íntegros · no activo. Exporta el resultado.";
   }catch(e){if(current())status.textContent=e.message+" · "+Object.keys(s.parts).length+"/10 ediciones en esta sesión."}
   finally{if(current()){busy=false;sync()}}
  });
  save.addEventListener("click",()=>{const r=cache[chosen()]?.result;if(!user||busy||!r)return;const url=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_"+chosen()+"_W33E383_privado.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
  sync();return{setUser};
 }
 root.mountSNPHistorical=mount;
 if(typeof module!=="undefined"&&module.exports)module.exports={MASTERS,EDITIONS,PINS,verify,assemble,COMPLETED};
})(typeof window!=="undefined"?window:globalThis);
