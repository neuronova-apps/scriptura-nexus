"use strict";
(function(root){
 const PINS={"LBLA":["89","fcb7543a6888d06583be554ac8a08008100bbc927ee9e8bb7d8cd6763bbfef67","19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6","1abc66a4-11b3-4c0c-aabd-f54af8ad4f52"],"NBLA":["103","8310b6ab08d34f3bfeecee1d985d99de73bdfc9a737c149042606c77b6a74231","d7da3e2c0afa5f3ee11111d1b27babd28e3ba26fa8c637cf8d4e069b244c050a","d5183e7c-b519-4e82-b8e8-9ecd9017264f"],"RVR1960":["149","b1572e3e82ccd1f30bb2ac425d3f10eaf710185e54609443d2cb8296112d3575","16fc642cbcc17700466de296a4700b55bcb7078821d9471dfdb47890ff518bd0","daf84186-dbe1-4e9f-9d36-0913ccc8b906"],"RVC":["146","6eb0ab3a461e61666d115f7d18f82158bfa745f2d0c8fc979795c1d26ad94864","9f65456ae1fac29228f3233585bd3e72fd1072f62fa4049448c2d980d808623f","98797003-4511-4f12-9baa-340c0d2de2a7"],"RVA2015":["1782","64020cc88c75d2b995784132e95d7ad82d0c61555e61db7e9200644e1c8b037d","996f09ab745912e04c0008bd486f67f6cb9f69d0abffee67864611b8613c0c9e","4877d978-0db6-4256-a8f6-ea8c232cd655"],"NVI":["128","82a472aeb4ad8054451c3f99679bde5493cb9a4bb2851d37a3b031d22bdc8feb","20701cebfb7a9bf507e4cf59ee8c0abd27671f3a67032f0bd70531d4903cd989","779eb474-0e7d-4caa-80b1-f0d8a479967c"],"NTV":["127","a13d50257dadb4280b1ae0fe73baaa9d9ec07e80d0d34a5f7e5d013951c18e93","2eb1d1412042cbef47aa8306ed56cc456609bbc878c6b01da55bad5225b59af4","d1fd8680-cf2d-4619-b386-1d54b7ccbf76"],"TLA":["176","00f1a11b59a8e08f796c398a582e898f9717d953fc95b4baec154da6164a4a91","97134c816f5a21b239763d677159baedf521df0b81a9db92e4828c67d43af2ee","40ab1561-fd7c-4199-9832-968711bcae07"],"DHH94I":["52","b3815d08aba776ff71d17966027ce5debefa6785c7889c83a1f10f650080118e","3c9564d50363543e0d8a60fec163a0b9726e2b4a8a2d918b024ea233cad307d8","3d5d7f09-4f94-41dd-b9f0-05c9ae8ad42d"],"DHHS94":["1846","6636e49b32a98056c7fa1cb8f2fa8200700fd3a891516ab55b95c0420d8e58bf","304906e19273887aba69d9c186bcc2d6cf47309f4afb23ac1b31c0540cb395ab","e4676ff7-35ad-4f48-a9fc-cfe7a6dd82ab"]},EDITIONS=Object.keys(PINS),STATES=["exists","absent","partial","ambiguous","pending"];

 const MASTERS=Object.freeze({"ROMANOS":{"name":"Romanos","n":2485,"sha":"6882fdde132ad1cec7d23bf99928786fa74f446b1c4dc0901dc793c624ff6ebd","w":1625,"scope":1376},"1_CORINTIOS":{"name":"1 Corintios","n":2779,"sha":"37dee9f1e12546999ff2791cb67cd049d276f7f0acdd80c7183e443aed7a903c","w":1890,"scope":1567},"2_CORINTIOS":{"name":"2 Corintios","n":1498,"sha":"82e8b3c63151c9823b4a1f8971d0d5b8244dedee45ea070fd0fca8b9d7fb3f40","w":575,"scope":719},"GALATAS":{"name":"Gálatas","n":1195,"sha":"48fdfe1244f973021d9005c0c961f46083f01e590ea1513b6993c9e45747d0d4","w":675,"scope":476},"EFESIOS":{"name":"Efesios","n":1234,"sha":"07b0920c422e45e5ba77b64b9e7ac4d1bd2da39299e15313150b847e2f203463","w":744,"scope":564},"FILIPENSES":{"name":"Filipenses","n":1090,"sha":"162637b58bc31184234d47e5713c32d960492e28b65782fb08682ef2862647bd","w":621,"scope":497},"COLOSENSES":{"name":"Colosenses","n":1158,"sha":"41a26c2ed62d88476e538706c642606a9317a862b7b0edcd77b356a2538d2ac3","w":629,"scope":492},"1_TESALONICENSES":{"name":"1 Tesalonicenses","n":1080,"sha":"cfb5dcdcf6122a190761846c025393bb769a7d94b803290c65d15c6dab19a050","w":488,"scope":451},"2_TESALONICENSES":{"name":"2 Tesalonicenses","n":822,"sha":"e01441340f9218e5b3c391914d6dc25ac86d754806156232b14eb8eec013ba23","w":340,"scope":309},"1_TIMOTEO":{"name":"1 Timoteo","n":1188,"sha":"9f7ade3ffe30fab45cc43da0c6793c1a780f55f29451eed0e247798f05301ad2","w":571,"scope":555},"2_TIMOTEO":{"name":"2 Timoteo","n":1041,"sha":"32660d548c05b9412b87dcb7db32d3ce7562b6ed7c5dca0d7bdebdf65db153ec","w":450,"scope":433},"TITO":{"name":"Tito","n":811,"sha":"44a97f533975ae9589fd32b18aef7e9ce652c0ba271fb65de7fae0450dec02e8","w":360,"scope":333},"FILEMON":{"name":"Filemón","n":576,"sha":"ef69b04531772f56edb66ea7983d17454e7efa772c4ca72ee007d4dbee3afbfb","w":251,"scope":198},"EPISTOLAS_PAULINAS":{"name":"Cartas paulinas (transversal)","n":10,"sha":"869342752200c1a1f3f32930fe308bfe5b14e786d37394d3fd7bc8ed9e9d7960","w":5,"scope":10}});
 const COMPLETED=new Set();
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
   check(r.schema==="snp-w33f73-source-v1"&&r.counts?.candidate_count===m.n&&r.counts.remaining_flags===m.w&&r.counts.scope_review===m.scope&&r.products.A?.sha256===r.structure_sha256&&r.products.C?.sha256===r.reference_sha256,"Fuente incompatible.");
   await product(r.products.A,cryptoImpl);await product(r.products.C,cryptoImpl);
  }else{
   const p=PINS[part],e=r.edition;
   check(source&&source.identity===identity&&r.structure_sha256===source.structure_sha256&&r.reference_sha256===source.reference_sha256,"Procedencia incompatible.");
   check(p&&r.schema==="snp-w33f73-edition-v1"&&r.real_coordinate_reprocessing===true&&r.evaluations===m.n&&e?.edition===part&&e.version_id===p[0]&&e.sha256===p[1]&&e.source_sha256===p[2]&&e.artifact_id===p[3],"Edición incompatible.");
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
  const manifest={schema:"snp-pauline-sharded-manifest-v1",identity,source_sha256:source.source_sha256,structure_sha256:source.structure_sha256,reference_sha256:source.reference_sha256,candidate_count:MASTERS[identity].n,evaluations:MASTERS[identity].n*10,edition_snapshot:entries.map(x=>x.edition),products,active:false,production_authorized:false};
  manifest.version_id=await sha(new TextEncoder().encode(JSON.stringify(manifest)),cryptoImpl);
  return {schema:"snp-w33f73-private-result-v1",identity,source,editions:entries,counts,manifest,evaluations:manifest.evaluations,real_coordinate_reprocessing:true,production_writes:0,production_authorized:false,approved:false,active:false};
 }

 function mount(client){
  const by=id=>document.getElementById(id),select=by("paulineMaster"),run=by("paulineRun"),save=by("paulineExport"),status=by("paulineStatus"),rows=by("paulineRows");
  let user=null,generation=0,busy=false,cache={};
  const chosen=()=>select.value;
  function sync(){const completed=COMPLETED.has(chosen());run.textContent=completed?"Maestro verificado · no reprocesar":"Procesar maestro";select.disabled=!user||busy;run.disabled=!user||busy||!Object.hasOwn(MASTERS,chosen())||completed||!!cache[chosen()]?.result;save.disabled=!user||busy||!cache[chosen()]?.result}
  function render(){rows.replaceChildren();const s=cache[chosen()];for(const e of EDITIONS){if(!s?.parts[e])continue;const p=document.createElement("p"),c=s.parts[e].counts;p.textContent=e+" · "+c.exists+" existentes · "+c.ambiguous+" ambiguas · "+c.pending+" pendientes · "+c.absent+" ausentes · "+c.partial+" parciales";rows.append(p)}}
  function setUser(next){if(user?.id!==next?.id){generation++;busy=false;cache={};rows.replaceChildren();status.textContent=next?"Selecciona Procesar maestro.":"Inicia sesión."}user=next||null;sync()}
  select.addEventListener("change",()=>{render();status.textContent=cache[chosen()]?.result?"Versión verificada; exporta el resultado.":COMPLETED.has(chosen())?"Maestro conservado; consulta las exportaciones privadas. No reprocesar.":"Selecciona Procesar maestro.";sync()});
  run.addEventListener("click",async()=>{
   if(!user||busy||!Object.hasOwn(MASTERS,chosen())||COMPLETED.has(chosen())||cache[chosen()]?.result)return;
   const id=user.id,g=++generation,identity=chosen();busy=true;sync();
   const current=()=>g===generation&&user?.id===id;
   const s=cache[identity]??={source:null,parts:{},result:null};
   async function request(part){
    const {data,error}=await client.auth.getSession();check(!error&&data.session?.user.id===id&&current(),"Sesión no disponible.");
    const r=await fetch("https://scriptura-nexus-worker.onrender.com/pilot-pauline-"+identity.toLowerCase()+"-"+part.toLowerCase(),{method:"POST",headers:{Authorization:"Bearer "+data.session.access_token},credentials:"omit",cache:"no-store",redirect:"error"});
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
  save.addEventListener("click",()=>{const r=cache[chosen()]?.result;if(!user||busy||!r)return;const url=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="SN_"+chosen()+"_W33F73_privado.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
  sync();return{setUser};
 }
 root.mountSNPPauline=mount;
 if(typeof module!=="undefined"&&module.exports)module.exports={MASTERS,EDITIONS,PINS,verify,assemble,COMPLETED};
})(typeof window!=="undefined"?window:globalThis);
