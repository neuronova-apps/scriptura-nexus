"use strict";
(function(root){
 const PINS={"LBLA":["89","fcb7543a6888d06583be554ac8a08008100bbc927ee9e8bb7d8cd6763bbfef67","19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6","1abc66a4-11b3-4c0c-aabd-f54af8ad4f52"],"NBLA":["103","8310b6ab08d34f3bfeecee1d985d99de73bdfc9a737c149042606c77b6a74231","d7da3e2c0afa5f3ee11111d1b27babd28e3ba26fa8c637cf8d4e069b244c050a","d5183e7c-b519-4e82-b8e8-9ecd9017264f"],"RVR1960":["149","b1572e3e82ccd1f30bb2ac425d3f10eaf710185e54609443d2cb8296112d3575","16fc642cbcc17700466de296a4700b55bcb7078821d9471dfdb47890ff518bd0","daf84186-dbe1-4e9f-9d36-0913ccc8b906"],"RVC":["146","6eb0ab3a461e61666d115f7d18f82158bfa745f2d0c8fc979795c1d26ad94864","9f65456ae1fac29228f3233585bd3e72fd1072f62fa4049448c2d980d808623f","98797003-4511-4f12-9baa-340c0d2de2a7"],"RVA2015":["1782","64020cc88c75d2b995784132e95d7ad82d0c61555e61db7e9200644e1c8b037d","996f09ab745912e04c0008bd486f67f6cb9f69d0abffee67864611b8613c0c9e","4877d978-0db6-4256-a8f6-ea8c232cd655"],"NVI":["128","82a472aeb4ad8054451c3f99679bde5493cb9a4bb2851d37a3b031d22bdc8feb","20701cebfb7a9bf507e4cf59ee8c0abd27671f3a67032f0bd70531d4903cd989","779eb474-0e7d-4caa-80b1-f0d8a479967c"],"NTV":["127","a13d50257dadb4280b1ae0fe73baaa9d9ec07e80d0d34a5f7e5d013951c18e93","2eb1d1412042cbef47aa8306ed56cc456609bbc878c6b01da55bad5225b59af4","d1fd8680-cf2d-4619-b386-1d54b7ccbf76"],"TLA":["176","00f1a11b59a8e08f796c398a582e898f9717d953fc95b4baec154da6164a4a91","97134c816f5a21b239763d677159baedf521df0b81a9db92e4828c67d43af2ee","40ab1561-fd7c-4199-9832-968711bcae07"],"DHH94I":["52","b3815d08aba776ff71d17966027ce5debefa6785c7889c83a1f10f650080118e","3c9564d50363543e0d8a60fec163a0b9726e2b4a8a2d918b024ea233cad307d8","3d5d7f09-4f94-41dd-b9f0-05c9ae8ad42d"],"DHHS94":["1846","6636e49b32a98056c7fa1cb8f2fa8200700fd3a891516ab55b95c0420d8e58bf","304906e19273887aba69d9c186bcc2d6cf47309f4afb23ac1b31c0540cb395ab","e4676ff7-35ad-4f48-a9fc-cfe7a6dd82ab"]},EDITIONS=Object.keys(PINS),STATES=["exists","absent","partial","ambiguous","pending"];

 const MASTERS=Object.freeze({EXODO:{name:"Éxodo",n:801,sha:"e16814d777452ecde5f2426d321cfd087a0d98045fe71b97bfe588218c2f922e"},LEVITICO:{name:"Levítico",n:854,sha:"0ac8c20230ca24337f4543ff79397b6b7e6308efaf6da9544e81c02b4efe47f2"},NUMEROS:{name:"Números",n:716,sha:"8008192ea3f31fe699818840c4a0bf7aeb31185ab5163a4b8bad5d63a5fee0f1"},DEUTERONOMIO:{name:"Deuteronomio",n:500,sha:"4dbd3e8f15850cc8099e4c30dd3263e71d2c771bd7c704403aa9fc9b9b4dc794"}});
 const CONSERVED=Object.freeze({GENESIS:{n:676,doc:"d5d3196c-b6fb-4485-aea3-0b69bded4178",sha:"bf5497717901541681f62ef1f0642617bd2d310d0a93cae2f169e7ef7e224a91",version:"86f3b9e5b6e1a7174fdaafc1e10f5e55f3d63535934f769d873084124a75415e"},PENTATEUCO:{n:525,doc:"bdfb47db-3591-461f-ab2a-1750ab01130a",sha:"b087bfe41f0989abf1b7360a352cad0768ed7e3315a4566f067f03be9991260c",version:"6b9f6d3752af8468ed037cbedced1f226d2ef96053322ebb159221c12e7e6717"}});
 async function loadConserved(client,identity,verifyVersion=root.verifySNPConservedVersion){
  const pin=CONSERVED[identity];check(pin&&typeof verifyVersion==="function","Consulta conservada no disponible.");
  const {data,error}=await client.from("snp_pilot_versions").select("document_id,version_id,stage,source_sha256,previous_reference_sha256,manifest,candidate_count,evaluations,state,active,production_authorized,c_payload,d_payload,e_payload").eq("document_id",pin.doc).eq("version_id",pin.version).single();
  check(!error&&data&&data.document_id===pin.doc&&data.version_id===pin.version&&data.source_sha256===pin.sha&&data.stage==="D5R"&&data.candidate_count===pin.n&&data.evaluations===pin.n*10,"Versión D5R incompatible.");
  const result=await verifyVersion(data);
  const {data:prior,error:priorError}=await client.from("snp_pilot_versions").select("manifest").eq("document_id",pin.doc).eq("stage","D4B").single();
  check(!priorError&&prior?.manifest?.products?.C?.sha256===result.manifest.previous_reference_sha256,"No se confirmó la versión anterior.");
  return result;
 }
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
   check(r.schema==="snp-w33e37-4-source-v1"&&r.counts?.candidate_count===m.n&&r.products.A?.sha256===r.structure_sha256&&r.products.C?.sha256===r.reference_sha256,"Fuente incompatible.");
   await product(r.products.A,cryptoImpl);await product(r.products.C,cryptoImpl);
  }else{
   const p=PINS[part],e=r.edition;
   check(source&&source.identity===identity&&r.structure_sha256===source.structure_sha256&&r.reference_sha256===source.reference_sha256,"Procedencia incompatible.");
   check(p&&r.schema==="snp-w33e37-4-edition-v1"&&r.real_coordinate_reprocessing===true&&r.evaluations===m.n&&e?.edition===part&&e.version_id===p[0]&&e.sha256===p[1]&&e.source_sha256===p[2]&&e.artifact_id===p[3],"Edición incompatible.");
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
  const manifest={schema:"snp-pentateuch-sharded-manifest-v1",identity,source_sha256:source.source_sha256,structure_sha256:source.structure_sha256,reference_sha256:source.reference_sha256,candidate_count:MASTERS[identity].n,evaluations:MASTERS[identity].n*10,edition_snapshot:entries.map(x=>x.edition),products,active:false,production_authorized:false};
  manifest.version_id=await sha(new TextEncoder().encode(JSON.stringify(manifest)),cryptoImpl);
  return {schema:"snp-w33e37-4-private-result-v1",identity,source,editions:entries,counts,manifest,evaluations:manifest.evaluations,real_coordinate_reprocessing:true,production_writes:0,approved:false,active:false};
 }

 const REMOTE=Object.freeze({"EXODO":["a06e1af6f85fab6eff5e9032a842079b7e6a42f910a01827bbf370ca51c33be8","482dc2deba68ccfcf0f581f6002b833c619cbc66180f4598dc59cdb7fdb8eab1",275506],"LEVITICO":["70530c24b18d36f66ecb687451bb2c355399b9a68ca9e3da008fa9b6e20d9953","c1ba7814b7ca1f31274fb1424e671db5a83bc02dfb55d8d0d183da8d12532b5b",258576],"NUMEROS":["7dd58e44f52e68c7456faf7c73afb5b2ed815fee1d3f7234cf5554400737aa29","22df186eb268e427187f9cc8c4ea32af58ed6e330f508189f148cfc90d7ed67a",231919],"DEUTERONOMIO":["b3bc307e8c2059fe758490de7764ace62672e11e2dc4e041d8340e8906093ec3","0489365eb6c33ec13a1f9847936b1006db33d0c20055aa05968fbb563c1c4a63",172548]});
 function decodeStoredHex(value){
  check(typeof value==="string"&&value.startsWith("\\x")&&value.length<=16777218&&/^(?:[0-9a-f]{2})+$/i.test(value.slice(2)),"Archivo conservado incompatible.");
  return Uint8Array.from(value.slice(2).match(/../g),x=>parseInt(x,16));
 }
 async function verifyRemote(row,identity,cryptoImpl=root.crypto,pins=REMOTE){
  const pin=pins[identity],m=MASTERS[identity];
  check(pin&&m&&row?.identity===identity&&row.version_id===pin[0]&&row.export_sha256===pin[1]&&row.candidate_count===m.n&&row.evaluations===m.n*10&&row.active===false&&row.production_authorized===false,"Versión remota incompatible.");
  const bytes=decodeStoredHex(row.export_bytes);
  check(bytes.length===pin[2]&&await sha(bytes,cryptoImpl)===pin[1],"Huella del archivo conservado incompatible.");
  const stored=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
  check(stored.schema==="snp-w33e37-4-private-result-v1"&&stored.identity===identity&&stored.evaluations===m.n*10&&stored.approved===false&&stored.active===false&&stored.production_writes===0&&stored.real_coordinate_reprocessing===true&&Array.isArray(stored.editions)&&stored.editions.length===10,"Resultado incompatible.");
  const parts=Object.fromEntries(stored.editions.map(x=>[x.edition.edition,x]));
  const checked=await assemble(identity,stored.source,parts,cryptoImpl);
  check(checked.manifest.version_id===pin[0]&&JSON.stringify(checked.manifest)===JSON.stringify(stored.manifest)&&STATES.every(k=>checked.counts[k]===stored.counts[k]),"Manifiesto o recuentos incompatibles.");
  return {stored,bytes,parts};
 }
 async function loadRemote(client,identity){
  const pin=REMOTE[identity];check(pin,"Maestro no conservado.");
  const {data,error}=await client.from("snp_pentateuch_pilot_exports").select("identity,version_id,export_sha256,export_bytes,candidate_count,evaluations,active,production_authorized").eq("identity",identity).eq("version_id",pin[0]).single();
  check(!error&&data,"No se pudo recuperar la versión privada. No se ha reprocesado.");
  return verifyRemote(data,identity);
 }

 function mount(client){
  const by=id=>document.getElementById(id),select=by("pentMaster"),run=by("pentRun"),save=by("pentExport"),status=by("pentStatus"),rows=by("pentRows");
  let user=null,generation=0,busy=false,cache={};
  const chosen=()=>select.value;
  function sync(){run.textContent=(CONSERVED[chosen()]||REMOTE[chosen()])?"Consultar versión conservada":"Procesar maestro";select.disabled=!user||busy;run.disabled=!user||busy||!!cache[chosen()]?.result;save.disabled=!user||busy||!cache[chosen()]?.result}
  function render(){rows.replaceChildren();const s=cache[chosen()];if(CONSERVED[chosen()]&&s?.result){const p=document.createElement("p");p.textContent="D5R · "+s.result.candidate_count+" menciones · "+s.result.evaluations+" evaluaciones · 3/3 productos íntegros · no activa.";rows.append(p);return}for(const e of EDITIONS){if(!s?.parts[e])continue;const p=document.createElement("p"),c=s.parts[e].counts;p.textContent=e+" · "+c.exists+" existentes · "+c.ambiguous+" ambiguas · "+c.pending+" pendientes · "+c.absent+" ausentes · "+c.partial+" parciales";rows.append(p)}}
  function setUser(next){if(user?.id!==next?.id){generation++;busy=false;cache={};rows.replaceChildren();status.textContent=next?"Selecciona un maestro.":"Inicia sesión."}user=next||null;sync()}
  select.addEventListener("change",()=>{render();status.textContent=cache[chosen()]?.result?"Versión verificada; exporta el resultado.":(CONSERVED[chosen()]||REMOTE[chosen()])?"Consulta la versión conservada sin reprocesar.":"Selecciona Procesar maestro.";sync()});
  run.addEventListener("click",async()=>{
   if(!user||busy||cache[chosen()]?.result)return;
   const id=user.id,g=++generation,identity=chosen();busy=true;sync();
   const current=()=>g===generation&&user?.id===id;
   const s=cache[identity]??={source:null,parts:{},result:null};
   async function request(part){
    const {data,error}=await client.auth.getSession();check(!error&&data.session?.user.id===id&&current(),"Sesión no disponible.");
    const r=await fetch("https://scriptura-nexus-worker.onrender.com/pilot-pentateuch-"+identity.toLowerCase()+"-"+part.toLowerCase(),{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token},credentials:"omit",cache:"no-store",redirect:"error"});
    check(current(),"Sesión modificada.");check(r.ok,"No se confirmó "+part+" ("+r.status+"). Reintenta sin cerrar la página.");
    return verify(await r.json(),identity,part,s.source);
   }
   try{
    if(CONSERVED[identity]){status.textContent="Verificando versión D5R conservada…";const result=await loadConserved(client,identity);if(!current())return;s.result=result;render();status.textContent="Versión conservada verificada. Puedes exportarla sin reprocesar.";return}
    if(REMOTE[identity]){status.textContent="Recuperando archivo privado…";const recovered=await loadRemote(client,identity);if(!current())return;s.result=recovered.stored;s.parts=recovered.parts;s.bytes=recovered.bytes;render();status.textContent="Versión conservada · 10/10 ediciones · "+s.result.evaluations+" evaluaciones · 22/22 productos íntegros · no activa. Exporta el archivo original.";return}
    if(!s.source){status.textContent="Verificando fuente…";const src=await request("source");if(!current())return;s.source=src}
    for(const e of EDITIONS){if(s.parts[e])continue;status.textContent="Procesando "+e+" · "+Object.keys(s.parts).length+"/10";const p=await request(e);if(!current())return;s.parts[e]=p;render()}
    const result=await assemble(identity,s.source,s.parts);if(!current())return;s.result=result;status.textContent="10/10 ediciones · "+result.evaluations+" evaluaciones · 22/22 productos íntegros · no activo. Exporta el resultado.";
   }catch(e){if(current())status.textContent=e.message+" · "+Object.keys(s.parts).length+"/10 ediciones en esta sesión."}
   finally{if(current()){busy=false;sync()}}
  });
  save.addEventListener("click",()=>{const r=cache[chosen()]?.result;if(!user||busy||!r)return;const url=URL.createObjectURL(new Blob([cache[chosen()].bytes||JSON.stringify(r,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_"+chosen()+(CONSERVED[chosen()]?"_D5R_privado.json":"_W33E374_privado.json");document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
  sync();return{setUser};
 }
 root.mountSNPPentateuch=mount;
 if(typeof module!=="undefined"&&module.exports)module.exports={MASTERS,EDITIONS,PINS,verify,assemble,CONSERVED,loadConserved,REMOTE,decodeStoredHex,verifyRemote,loadRemote};
})(typeof window!=="undefined"?window:globalThis);
