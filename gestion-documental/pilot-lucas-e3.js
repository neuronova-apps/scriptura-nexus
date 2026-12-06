"use strict";
(function(root){
 const PINS={"LBLA":["89","fcb7543a6888d06583be554ac8a08008100bbc927ee9e8bb7d8cd6763bbfef67","19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6","1abc66a4-11b3-4c0c-aabd-f54af8ad4f52"],"NBLA":["103","8310b6ab08d34f3bfeecee1d985d99de73bdfc9a737c149042606c77b6a74231","d7da3e2c0afa5f3ee11111d1b27babd28e3ba26fa8c637cf8d4e069b244c050a","d5183e7c-b519-4e82-b8e8-9ecd9017264f"],"RVR1960":["149","b1572e3e82ccd1f30bb2ac425d3f10eaf710185e54609443d2cb8296112d3575","16fc642cbcc17700466de296a4700b55bcb7078821d9471dfdb47890ff518bd0","daf84186-dbe1-4e9f-9d36-0913ccc8b906"],"RVC":["146","6eb0ab3a461e61666d115f7d18f82158bfa745f2d0c8fc979795c1d26ad94864","9f65456ae1fac29228f3233585bd3e72fd1072f62fa4049448c2d980d808623f","98797003-4511-4f12-9baa-340c0d2de2a7"],"RVA2015":["1782","64020cc88c75d2b995784132e95d7ad82d0c61555e61db7e9200644e1c8b037d","996f09ab745912e04c0008bd486f67f6cb9f69d0abffee67864611b8613c0c9e","4877d978-0db6-4256-a8f6-ea8c232cd655"],"NVI":["128","82a472aeb4ad8054451c3f99679bde5493cb9a4bb2851d37a3b031d22bdc8feb","20701cebfb7a9bf507e4cf59ee8c0abd27671f3a67032f0bd70531d4903cd989","779eb474-0e7d-4caa-80b1-f0d8a479967c"],"NTV":["127","a13d50257dadb4280b1ae0fe73baaa9d9ec07e80d0d34a5f7e5d013951c18e93","2eb1d1412042cbef47aa8306ed56cc456609bbc878c6b01da55bad5225b59af4","d1fd8680-cf2d-4619-b386-1d54b7ccbf76"],"TLA":["176","00f1a11b59a8e08f796c398a582e898f9717d953fc95b4baec154da6164a4a91","97134c816f5a21b239763d677159baedf521df0b81a9db92e4828c67d43af2ee","40ab1561-fd7c-4199-9832-968711bcae07"],"DHH94I":["52","b3815d08aba776ff71d17966027ce5debefa6785c7889c83a1f10f650080118e","3c9564d50363543e0d8a60fec163a0b9726e2b4a8a2d918b024ea233cad307d8","3d5d7f09-4f94-41dd-b9f0-05c9ae8ad42d"],"DHHS94":["1846","6636e49b32a98056c7fa1cb8f2fa8200700fd3a891516ab55b95c0420d8e58bf","304906e19273887aba69d9c186bcc2d6cf47309f4afb23ac1b31c0540cb395ab","e4676ff7-35ad-4f48-a9fc-cfe7a6dd82ab"]},EDITIONS=Object.keys(PINS),STATES=["exists","absent","partial","ambiguous","pending"];
 const SHA="1f9083a4b1570b0a09eb53a13aa34d4a11949e5a936135f5e6410f9f6d9cec1f",A="96343bbef887704264189c9b6e08d4c19f4a7ac7635041a9e175ae62eaf47087",C="f928b56337a9971afe1e9a7eaf9abe8824dd50767f2955d1422be2f7d56b070f",N=4948;
 const check=(x,m)=>{if(!x)throw Error(m)},hex=/^[a-f0-9]{64}$/;
 async function sha(bytes,cryptoImpl){return Array.from(new Uint8Array(await cryptoImpl.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("")}
 async function verifyProduct(p,cryptoImpl=root.crypto){
  check(p?.encoding==="base64-gzip"&&hex.test(p.sha256)&&Number.isInteger(p.size_bytes)&&p.size_bytes>0&&p.size_bytes<=8388608&&typeof p.content==="string"&&p.content.length<=11184812,"Producto incompatible.");
  const bytes=Uint8Array.from(atob(p.content),c=>c.charCodeAt(0));
  check(bytes.length===p.size_bytes&&bytes[0]===31&&bytes[1]===139&&await sha(bytes,cryptoImpl)===p.sha256,"Integridad de producto incorrecta.");
 }
 async function verify(r,part,cryptoImpl=root.crypto){
  check(r?.identity==="lucas"&&r.source_sha256===SHA&&r.structure_sha256===A&&r.reference_sha256===C&&r.candidate_count===N&&r.production_writes===0&&r.approved===false&&r.active===false,"Identidad experimental incompatible.");
  if(part==="source"){
   check(r.schema==="snp-w33e36e3-source-v1"&&r.counts?.candidate_count===N&&r.counts.legacy_mentions===4874&&r.counts.recovered===74&&r.counts.remaining_extraction_warnings===43&&Object.keys(r.products||{}).length===2&&r.products.A?.sha256===A&&r.products.C?.sha256===C,"Insumos de Lucas incompatibles.");
   await verifyProduct(r.products.A,cryptoImpl);await verifyProduct(r.products.C,cryptoImpl);
  }else{
   const p=PINS[part],e=r.edition;
   check(p&&r.schema==="snp-w33e36e3-edition-v1"&&r.real_coordinate_reprocessing===true&&r.evaluations===N&&e?.edition===part&&e.version_id===p[0]&&e.sha256===p[1]&&e.source_sha256===p[2]&&e.artifact_id===p[3],"Edición privada incompatible.");
   check(Object.keys(r.counts||{}).length===5&&STATES.every(k=>Number.isInteger(r.counts[k])&&r.counts[k]>=0)&&STATES.reduce((s,k)=>s+r.counts[k],0)===N,"Recuento de edición incompatible.");
   check(r.review_counts&&Object.values(r.review_counts).every(x=>Number.isInteger(x)&&x>=0&&x<=N)&&Object.keys(r.products||{}).length===2,"Revisión incompleta.");
   await verifyProduct(r.products.D,cryptoImpl);await verifyProduct(r.products.E,cryptoImpl);
  }return r;
 }
 function summarize(parts){
  const total=Object.fromEntries(STATES.map(k=>[k,0]));
  for(const e of EDITIONS)if(parts[e])for(const k of STATES)total[k]+=parts[e].counts[k];
  return total;
 }
 async function assemble(source,parts,cryptoImpl=root.crypto){
  await verify(source,"source",cryptoImpl);
  check(Object.keys(parts).length===10&&EDITIONS.every(e=>parts[e]),"Faltan ediciones.");
  const products={},entries=[];
  for(const k of ["A","C"])products[k]={sha256:source.products[k].sha256,size_bytes:source.products[k].size_bytes};
  for(const e of EDITIONS){
   const p=await verify(parts[e],e,cryptoImpl);entries.push(p);
   for(const k of ["D","E"])products[e+"."+k]={sha256:p.products[k].sha256,size_bytes:p.products[k].size_bytes};
  }
  const manifest={schema:"snp-luke-sharded-manifest-v1",source_sha256:SHA,structure_sha256:A,reference_sha256:C,candidate_count:N,evaluations:N*10,edition_snapshot:entries.map(x=>x.edition),products,active:false,production_authorized:false};
  manifest.version_id=await sha(new TextEncoder().encode(JSON.stringify(manifest)),cryptoImpl);
  return {schema:"snp-w33e36e3-private-result-v1",identity:"lucas",source_sha256:SHA,candidate_count:N,evaluations:N*10,real_coordinate_reprocessing:true,production_writes:0,approved:false,active:false,counts:summarize(parts),source,editions:entries,manifest};
 }
 const CONSERVED_VERSION="2ec36be21b66e5f90fde9f99b65e44987ff03be093ce8beea90cbaa11bc65220";
 const CONSERVED_HASH="73771cd79fe47f9e8d87bb26040f3409551fa9809ecce8f084cab100aebaa275";
 function decodeStoredHex(value){
  check(typeof value==="string"&&value.startsWith("\\x")&&value.length>=6&&value.length<=16777218&&value.length%2===0&&/^[0-9a-fA-F]+$/.test(value.slice(2)),"Formato binario conservado incompatible.");
  const bytes=new Uint8Array((value.length-2)/2);
  for(let i=0;i<bytes.length;i++)bytes[i]=parseInt(value.slice(2+i*2,4+i*2),16);
  return bytes;
 }
 async function verifyConserved(row,cryptoImpl=root.crypto){
  check(row?.version_id===CONSERVED_VERSION&&row.export_sha256===CONSERVED_HASH&&row.state==="conserved_experimental"&&row.active===false&&row.production_authorized===false,"Versión conservada incompatible.");
  const bytes=decodeStoredHex(row.export_bytes);
  check(bytes.length===1243257&&await sha(bytes,cryptoImpl)===CONSERVED_HASH,"Huella del archivo conservado incompatible.");
  const stored=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
  check(stored.schema==="snp-w33e36e3-private-result-v1"&&stored.identity==="lucas"&&stored.real_coordinate_reprocessing===true&&stored.production_writes===0&&stored.approved===false&&stored.active===false&&stored.source_sha256===SHA&&stored.candidate_count===N&&stored.evaluations===N*10&&Array.isArray(stored.editions)&&stored.editions.length===10,"Exportación conservada incompatible.");
  const parts=Object.fromEntries(stored.editions.map(e=>[e.edition.edition,e]));
  const checked=await assemble(stored.source,parts,cryptoImpl);
  check(checked.manifest.version_id===CONSERVED_VERSION&&JSON.stringify(checked.manifest)===JSON.stringify(stored.manifest)&&STATES.every(k=>checked.counts[k]===stored.counts[k]),"Manifiesto o recuentos conservados incompatibles.");
  return {stored,parts,bytes};
 }
 function mount(client){
  const by=id=>document.getElementById(id),run=by("pilotLucasE3Run"),save=by("pilotLucasE3Download"),load=by("pilotLucasE3Load"),status=by("pilotLucasE3Status"),rows=by("pilotLucasE3Rows");
  let user=null,generation=0,busy=false,source=null,parts={},result=null,conservedBytes=null;
  function sync(){run.disabled=!user||busy||!!result;save.disabled=!user||busy||!result;load.disabled=!user||busy}
  function render(){rows.replaceChildren();for(const e of EDITIONS){if(!parts[e])continue;const p=document.createElement("p");p.textContent=e+" · 4.948 evaluaciones · "+parts[e].counts.exists+" existentes · "+parts[e].counts.ambiguous+" ambiguas · "+parts[e].counts.pending+" pendientes · "+parts[e].counts.absent+" ausentes · "+parts[e].counts.partial+" parciales";rows.append(p)}}
  function setUser(next){if(user?.id!==next?.id){generation++;busy=false;source=null;parts={};result=null;conservedBytes=null;rows.replaceChildren();status.textContent=next?"Selecciona Procesar Lucas.":"Inicia sesión para ejecutar el piloto."}user=next||null;sync()}
  async function process(){
   if(!user||busy||result)return;const id=user.id,g=++generation;busy=true;sync();
   const current=()=>g===generation&&user?.id===id;
   async function fetchPart(part){
    const {data,error}=await client.auth.getSession();check(!error&&data.session?.user.id===id&&current(),"Sesión no disponible.");
    const r=await fetch("https://scriptura-nexus-worker.onrender.com/pilot-lucas-e3-"+part.toLowerCase(),{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token},credentials:"omit",cache:"no-store",redirect:"error"});
    check(current(),"Sesión modificada.");
    if(r.status===401)throw Error("Acceso no autorizado. Inicia sesión de nuevo.");
    if(r.status===409)throw Error("Motor ocupado. Puedes continuar desde las ediciones restantes.");
    if(!r.ok)throw Error("No se confirmó "+part+" ("+r.status+"). Conserva esta página y vuelve a intentar.");
    return verify(await r.json(),part);
   }
   try{
    if(!source){status.textContent="Verificando estructura e índice de Lucas…";const s=await fetchPart("source");if(!current())return;source=s;}
    for(const e of EDITIONS){if(parts[e])continue;status.textContent="Procesando "+e+" · "+Object.keys(parts).length+"/10 ediciones verificadas.";const p=await fetchPart(e);if(!current())return;parts[e]=p;render()}
    const r=await assemble(source,parts);if(!current())return;result=r;status.textContent="10/10 ediciones · 49.480 evaluaciones reales · 22/22 productos íntegros. Exporta Lucas E.3.";
   }catch(e){if(current())status.textContent=(e instanceof Error?e.message:"No se confirmó la ejecución.")+" · "+Object.keys(parts).length+"/10 ediciones conservadas en esta sesión."}
   finally{if(current()){busy=false;sync()}}
  }
 async function loadConserved(){
   if(!user||busy)return;const id=user.id,g=++generation;busy=true;sync();
   const current=()=>g===generation&&user?.id===id;
   status.textContent="Consultando Lucas conservado y verificando 22 productos…";
   try{
    const {data,error}=await client.from("snp_lucas_pilot_exports").select("version_id,export_sha256,export_bytes,state,active,production_authorized").eq("version_id",CONSERVED_VERSION).single();
    if(!current())return;
    check(!error&&data,"No se pudo recuperar la versión privada de Lucas.");
    const checked=await verifyConserved(data);
    if(!current())return;
    result=checked.stored;source=result.source;parts=checked.parts;conservedBytes=checked.bytes;render();
    status.textContent="Lucas E.3 conservado · 10/10 ediciones · 49.480 evaluaciones · 22/22 productos íntegros · no activa. Puedes exportar el archivo original.";
   }catch(e){if(current())status.textContent=e instanceof Error?e.message:"No se pudo verificar la versión conservada."}
   finally{if(current()){busy=false;sync()}}
  }
  load.addEventListener("click",loadConserved);
  run.addEventListener("click",process);
  save.addEventListener("click",()=>{if(!user||busy||!result)return;const url=URL.createObjectURL(new Blob([conservedBytes||JSON.stringify(result,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_LUCAS_W33E36E3_resultado_privado.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
  sync();return{setUser};
 }
 root.mountSNPLucasE3=mount;
 if(typeof module!=="undefined"&&module.exports)module.exports={verify,verifyProduct,assemble,summarize,PINS,EDITIONS,SHA,A,C,N,decodeStoredHex,verifyConserved,CONSERVED_VERSION,CONSERVED_HASH};
})(typeof window!=="undefined"?window:globalThis);
