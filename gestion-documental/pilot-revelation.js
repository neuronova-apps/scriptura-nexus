"use strict";
(function(root){
 const PINS={"LBLA":["89","fcb7543a6888d06583be554ac8a08008100bbc927ee9e8bb7d8cd6763bbfef67","19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6","1abc66a4-11b3-4c0c-aabd-f54af8ad4f52"],"NBLA":["103","8310b6ab08d34f3bfeecee1d985d99de73bdfc9a737c149042606c77b6a74231","d7da3e2c0afa5f3ee11111d1b27babd28e3ba26fa8c637cf8d4e069b244c050a","d5183e7c-b519-4e82-b8e8-9ecd9017264f"],"RVR1960":["149","b1572e3e82ccd1f30bb2ac425d3f10eaf710185e54609443d2cb8296112d3575","16fc642cbcc17700466de296a4700b55bcb7078821d9471dfdb47890ff518bd0","daf84186-dbe1-4e9f-9d36-0913ccc8b906"],"RVC":["146","6eb0ab3a461e61666d115f7d18f82158bfa745f2d0c8fc979795c1d26ad94864","9f65456ae1fac29228f3233585bd3e72fd1072f62fa4049448c2d980d808623f","98797003-4511-4f12-9baa-340c0d2de2a7"],"RVA2015":["1782","64020cc88c75d2b995784132e95d7ad82d0c61555e61db7e9200644e1c8b037d","996f09ab745912e04c0008bd486f67f6cb9f69d0abffee67864611b8613c0c9e","4877d978-0db6-4256-a8f6-ea8c232cd655"],"NVI":["128","82a472aeb4ad8054451c3f99679bde5493cb9a4bb2851d37a3b031d22bdc8feb","20701cebfb7a9bf507e4cf59ee8c0abd27671f3a67032f0bd70531d4903cd989","779eb474-0e7d-4caa-80b1-f0d8a479967c"],"NTV":["127","a13d50257dadb4280b1ae0fe73baaa9d9ec07e80d0d34a5f7e5d013951c18e93","2eb1d1412042cbef47aa8306ed56cc456609bbc878c6b01da55bad5225b59af4","d1fd8680-cf2d-4619-b386-1d54b7ccbf76"],"TLA":["176","00f1a11b59a8e08f796c398a582e898f9717d953fc95b4baec154da6164a4a91","97134c816f5a21b239763d677159baedf521df0b81a9db92e4828c67d43af2ee","40ab1561-fd7c-4199-9832-968711bcae07"],"DHH94I":["52","b3815d08aba776ff71d17966027ce5debefa6785c7889c83a1f10f650080118e","3c9564d50363543e0d8a60fec163a0b9726e2b4a8a2d918b024ea233cad307d8","3d5d7f09-4f94-41dd-b9f0-05c9ae8ad42d"],"DHHS94":["1846","6636e49b32a98056c7fa1cb8f2fa8200700fd3a891516ab55b95c0420d8e58bf","304906e19273887aba69d9c186bcc2d6cf47309f4afb23ac1b31c0540cb395ab","e4676ff7-35ad-4f48-a9fc-cfe7a6dd82ab"]},EDITIONS=Object.keys(PINS),STATES=["exists","absent","partial","ambiguous","pending"];

 const MASTERS=Object.freeze({"APOCALIPSIS":{"name":"Apocalipsis","n":2422,"sha":"5f32715106d619fceca4288e4b7a8a33b7b6857bd6c565e40a6f725a089d06fb","w":2353,"scope":1242}});
 const COMPLETED=new Set(Object.keys(MASTERS));
 const ARCHIVE=Object.freeze({APOCALIPSIS:{version:"75f7dfd8b2fbae76e315bf5061545ce2b96a84d4174a34fc02e38cdfa90baa71",sha:"02161d4858b6a4ab17c89faee5d7f659fe0c1194ba84c4253e84dbeae78dfb86",bytes:400980,source:"5f32715106d619fceca4288e4b7a8a33b7b6857bd6c565e40a6f725a089d06fb",structure:"aafcf149c5c56e928dac2e0f2db4a82a2614525dad91fb0f3ba416152cb9c4ca",reference:"1f6b87cfef6b8eb934bc0048b58cfa503345a53d0246ecf8b6ed3ae30bb2e2c6",n:2422}});
 // Pins reproduced in the exact deployed Render image (Python 3.12.16, zlib 1.3.1).
 const PREPARATION=Object.freeze({structure_sha256:"aafcf149c5c56e928dac2e0f2db4a82a2614525dad91fb0f3ba416152cb9c4ca",reference_sha256:"1f6b87cfef6b8eb934bc0048b58cfa503345a53d0246ecf8b6ed3ae30bb2e2c6"});
 function verifyPreparationPins(payload){return payload?.structure_sha256===PREPARATION.structure_sha256&&payload?.reference_sha256===PREPARATION.reference_sha256;}
 const check=(x,m)=>{if(!x)throw Error(m)},hex=/^[a-f0-9]{64}$/;
 async function sha(bytes,cryptoImpl){return Array.from(new Uint8Array(await cryptoImpl.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("")}
 async function product(p,cryptoImpl){
  check(p?.encoding==="base64-gzip"&&hex.test(p.sha256)&&Number.isInteger(p.size_bytes)&&p.size_bytes>0&&p.size_bytes<=8388608&&typeof p.content==="string"&&p.content.length<=11184812,"Producto incompatible.");
  const bytes=Uint8Array.from(atob(p.content),c=>c.charCodeAt(0));check(bytes.length===p.size_bytes&&bytes[0]===31&&bytes[1]===139&&await sha(bytes,cryptoImpl)===p.sha256,"Integridad de producto incorrecta.");
 }
 async function verify(r,identity,part,source=null,cryptoImpl=root.crypto){
  const m=MASTERS[identity];check(m&&r?.identity===identity&&r.source_sha256===m.sha&&r.candidate_count===m.n&&r.production_writes===0&&r.production_authorized===false&&r.approved===false&&r.active===false&&hex.test(r.structure_sha256)&&hex.test(r.reference_sha256),"Identidad incompatible.");
  check(Object.keys(r.products||{}).length===2,"Productos incompletos.");
  if(part==="source"){
   check(r.schema==="snp-w33f10-source-v1"&&r.counts?.candidate_count===m.n&&r.counts.remaining_flags===m.w&&r.counts.scope_review===m.scope&&r.products.A?.sha256===r.structure_sha256&&r.products.C?.sha256===r.reference_sha256,"Fuente incompatible.");
   await product(r.products.A,cryptoImpl);await product(r.products.C,cryptoImpl);
  }else{
   const p=PINS[part],e=r.edition;
   check(source&&source.identity===identity&&r.structure_sha256===source.structure_sha256&&r.reference_sha256===source.reference_sha256,"Procedencia incompatible.");
   check(p&&r.schema==="snp-w33f10-edition-v1"&&r.real_coordinate_reprocessing===true&&r.evaluations===m.n&&e?.edition===part&&e.version_id===p[0]&&e.sha256===p[1]&&e.source_sha256===p[2]&&e.artifact_id===p[3],"Edición incompatible.");
   check(Object.keys(r.counts||{}).length===5&&STATES.every(k=>Number.isInteger(r.counts[k])&&r.counts[k]>=0)&&STATES.reduce((s,k)=>s+r.counts[k],0)===m.n,"Recuento incompatible.");
   check(r.review_counts?.documentary_scope_review===m.scope&&Object.values(r.review_counts).every(x=>Number.isInteger(x)&&x>=0&&x<=m.n),"Revisión incompatible.");
   await product(r.products.D,cryptoImpl);await product(r.products.E,cryptoImpl);
  }return r;
 }
 async function assemble(identity,source,parts,cryptoImpl=root.crypto){
  await verify(source,identity,"source",null,cryptoImpl);
  check(Object.keys(parts).length===10&&EDITIONS.every(e=>parts[e]),"Faltan ediciones.");
  const entries=[],products={},counts=Object.fromEntries(STATES.map(k=>[k,0]));
  for(const k of ["A","C"])products[k]={sha256:source.products[k].sha256,size_bytes:source.products[k].size_bytes};
  for(const e of EDITIONS){const p=await verify(parts[e],identity,e,source,cryptoImpl);entries.push(p);for(const k of STATES)counts[k]+=p.counts[k];for(const k of ["D","E"])products[e+"."+k]={sha256:p.products[k].sha256,size_bytes:p.products[k].size_bytes}}
  const manifest={schema:"snp-revelation-sharded-manifest-v1",identity,source_sha256:source.source_sha256,structure_sha256:source.structure_sha256,reference_sha256:source.reference_sha256,candidate_count:MASTERS[identity].n,evaluations:MASTERS[identity].n*10,edition_snapshot:entries.map(x=>x.edition),products,active:false,production_authorized:false};
  manifest.version_id=await sha(new TextEncoder().encode(JSON.stringify(manifest)),cryptoImpl);
  return {schema:"snp-w33f10-private-result-v1",identity,source,editions:entries,counts,manifest,evaluations:manifest.evaluations,real_coordinate_reprocessing:true,production_writes:0,production_authorized:false,approved:false,active:false};
 }

 function validArchive(row,identity,owner){
  const p=ARCHIVE[identity];
  return !!p&&row?.identity===identity&&row.owner_id===owner&&row.file_name==="SN_"+identity+"_W33F10_privado.json"&&row.version_id===p.version&&row.export_sha256===p.sha&&row.size_bytes===p.bytes&&row.source_sha256===p.source&&row.structure_sha256===p.structure&&row.reference_sha256===p.reference&&row.candidate_count===p.n&&row.evaluations===p.n*10&&row.product_count===22&&row.edition_count===10&&row.state==="conserved_experimental"&&row.active===false&&row.approved===false&&row.production_authorized===false&&row.production_writes===0;
 }
 async function verifyArchive(row,identity,owner,cryptoImpl=root.crypto){
  check(validArchive(row,identity,owner),"Metadatos privados no coincidentes.");
  let hex=row.export_bytes;
  check(typeof hex==="string","Formato bytea no válido.");
  if(hex.startsWith("\\\\x"))hex=hex.slice(3);else if(hex.startsWith("\\x"))hex=hex.slice(2);
  check(hex.length===row.size_bytes*2&&/^[0-9a-f]+$/i.test(hex),"Tamaño o formato no válido.");
  const bytes=new Uint8Array(hex.length/2);for(let i=0;i<bytes.length;i++)bytes[i]=parseInt(hex.slice(i*2,i*2+2),16);
  check(await sha(bytes,cryptoImpl)===row.export_sha256,"SHA-256 no coincidente.");
  const q=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes)),m=q.manifest;
  check(q.schema==="snp-w33f10-private-result-v1"&&q.identity===identity&&q.active===false&&q.approved===false&&q.production_authorized===false&&q.production_writes===0&&q.real_coordinate_reprocessing===true&&q.evaluations===row.evaluations&&m?.schema==="snp-revelation-sharded-manifest-v1"&&m.identity===identity&&m.version_id===row.version_id&&m.source_sha256===row.source_sha256&&m.structure_sha256===row.structure_sha256&&m.reference_sha256===row.reference_sha256&&m.candidate_count===row.candidate_count&&m.evaluations===row.evaluations&&m.active===false&&m.production_authorized===false&&Object.keys(m.products||{}).length===22,"Manifiesto no coincidente.");
  return bytes;
 }
 function mount(client){
  const by=id=>document.getElementById(id),select=by("revelationMaster"),run=by("revelationRun"),save=by("revelationExport"),status=by("revelationStatus"),rows=by("revelationRows");
  let user=null,generation=0,busy=false;
  const chosen=()=>select.value;
  function sync(){run.disabled=true;run.textContent="Maestro conservado · no reprocesar";select.disabled=!user||busy;save.disabled=!user||busy||!Object.hasOwn(ARCHIVE,chosen())}
  function setUser(next){if(user?.id!==next?.id){generation++;busy=false;rows.replaceChildren()}user=next||null;status.textContent=user?"Apocalipsis conservado. Descarga el original con verificación SHA-256.":"Inicia sesión.";sync()}
  select.addEventListener("change",()=>{status.textContent=user?"Original conservado · descarga privada de solo lectura.":"Inicia sesión.";sync()});
  save.addEventListener("click",async()=>{
   if(!user||busy||!Object.hasOwn(ARCHIVE,chosen()))return;
   const owner=user.id,identity=chosen(),g=++generation,current=()=>g===generation&&user?.id===owner&&chosen()===identity;
   busy=true;sync();status.textContent="Recuperando original conservado…";
   try{
    const session=await client.auth.getSession();check(!session.error&&session.data?.session?.user?.id===owner&&current(),"Sesión no disponible.");
    const {data,error}=await client.from("snp_w33f10_owner_exports").select("owner_id,identity,file_name,version_id,source_sha256,structure_sha256,reference_sha256,export_sha256,size_bytes,candidate_count,evaluations,product_count,edition_count,state,active,approved,production_authorized,production_writes,export_bytes").eq("owner_id",owner).eq("identity",identity).eq("version_id",ARCHIVE[identity].version).single();
    if(!current())return;check(!error&&data,"No se recuperó el original.");
    const bytes=await verifyArchive(data,identity,owner);if(!current())return;
    const url=URL.createObjectURL(new Blob([bytes],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download=data.file_name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    status.textContent="SHA-256 y tamaño conformes. Descarga iniciada: "+data.file_name;
   }catch{if(current())status.textContent="No se descargó el original: falló la consulta o la verificación de integridad."}
   finally{if(current()){busy=false;sync()}}
  });
  sync();return{setUser};
 }
 root.mountSNPRevelation=mount;
 if(typeof module!=="undefined"&&module.exports)module.exports={MASTERS,EDITIONS,PINS,verify,assemble,COMPLETED,PREPARATION,verifyPreparationPins,ARCHIVE,validArchive,verifyArchive};
})(typeof window!=="undefined"?window:globalThis);
