"use strict";
(function(root){
 const PINS={"LBLA":["89","fcb7543a6888d06583be554ac8a08008100bbc927ee9e8bb7d8cd6763bbfef67","19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6","1abc66a4-11b3-4c0c-aabd-f54af8ad4f52"],"NBLA":["103","8310b6ab08d34f3bfeecee1d985d99de73bdfc9a737c149042606c77b6a74231","d7da3e2c0afa5f3ee11111d1b27babd28e3ba26fa8c637cf8d4e069b244c050a","d5183e7c-b519-4e82-b8e8-9ecd9017264f"],"RVR1960":["149","b1572e3e82ccd1f30bb2ac425d3f10eaf710185e54609443d2cb8296112d3575","16fc642cbcc17700466de296a4700b55bcb7078821d9471dfdb47890ff518bd0","daf84186-dbe1-4e9f-9d36-0913ccc8b906"],"RVC":["146","6eb0ab3a461e61666d115f7d18f82158bfa745f2d0c8fc979795c1d26ad94864","9f65456ae1fac29228f3233585bd3e72fd1072f62fa4049448c2d980d808623f","98797003-4511-4f12-9baa-340c0d2de2a7"],"RVA2015":["1782","64020cc88c75d2b995784132e95d7ad82d0c61555e61db7e9200644e1c8b037d","996f09ab745912e04c0008bd486f67f6cb9f69d0abffee67864611b8613c0c9e","4877d978-0db6-4256-a8f6-ea8c232cd655"],"NVI":["128","82a472aeb4ad8054451c3f99679bde5493cb9a4bb2851d37a3b031d22bdc8feb","20701cebfb7a9bf507e4cf59ee8c0abd27671f3a67032f0bd70531d4903cd989","779eb474-0e7d-4caa-80b1-f0d8a479967c"],"NTV":["127","a13d50257dadb4280b1ae0fe73baaa9d9ec07e80d0d34a5f7e5d013951c18e93","2eb1d1412042cbef47aa8306ed56cc456609bbc878c6b01da55bad5225b59af4","d1fd8680-cf2d-4619-b386-1d54b7ccbf76"],"TLA":["176","00f1a11b59a8e08f796c398a582e898f9717d953fc95b4baec154da6164a4a91","97134c816f5a21b239763d677159baedf521df0b81a9db92e4828c67d43af2ee","40ab1561-fd7c-4199-9832-968711bcae07"],"DHH94I":["52","b3815d08aba776ff71d17966027ce5debefa6785c7889c83a1f10f650080118e","3c9564d50363543e0d8a60fec163a0b9726e2b4a8a2d918b024ea233cad307d8","3d5d7f09-4f94-41dd-b9f0-05c9ae8ad42d"],"DHHS94":["1846","6636e49b32a98056c7fa1cb8f2fa8200700fd3a891516ab55b95c0420d8e58bf","304906e19273887aba69d9c186bcc2d6cf47309f4afb23ac1b31c0540cb395ab","e4676ff7-35ad-4f48-a9fc-cfe7a6dd82ab"]},EDITIONS=Object.keys(PINS),STATES=["exists","absent","partial","ambiguous","pending"];

 const MASTERS=Object.freeze({"SANTIAGO":{"name":"Santiago","n":1294,"sha":"880ee06462730b7bf81b92bba7a9d84e5303e90e4ad261abc1e42d513a5c6458","w":802,"scope":550},"1_PEDRO":{"name":"1 Pedro","n":1256,"sha":"a8dd663035fd0a5b3d64a23df72278fc7fbbddfab1950d3868eecd206609d594","w":1138,"scope":574},"2_PEDRO":{"name":"2 Pedro","n":1106,"sha":"ba35075e4877054aba002dfca9b979082d64652922428cbfb301005e74bd65c9","w":1025,"scope":530},"1_JUAN":{"name":"1 Juan","n":1100,"sha":"cdd92314e6d28ef07e578fb60b5bcf8f758b400634469db6b598dd896f2a70e5","w":1038,"scope":463},"2_JUAN":{"name":"2 Juan","n":447,"sha":"e491aa6ebe540745d9594375dde9a60e385ed8856cdf2ed139c5ba367aef2d36","w":408,"scope":161},"3_JUAN":{"name":"3 Juan","n":549,"sha":"c78f2997e12dbef1a5117bade31b2bc4b18033924dcc9858a4f355d944867d25","w":518,"scope":217},"JUDAS":{"name":"Judas","n":404,"sha":"f504ff16cf0a66fff981d7176b8a7ebe85bdc7619f0329a588f18db35e046321","w":289,"scope":88},"EPISTOLAS_GENERALES":{"name":"Epístolas generales (transversal)","n":1470,"sha":"38c5e8e7dcf3bf01a183a5c86b2c1d07627eccdcabd435bac3eaa995d557e95a","w":819,"scope":1114}});
 const COMPLETED=new Set(Object.keys(MASTERS));
 const ARCHIVE=Object.freeze({"1_JUAN":{"version":"7e7b53c839a0b9470f17a36409c3427c1dfef67a9aedb0d10a1fb3ddb09ef166","sha":"44c7bad679d6655a8e9dcdace357d41599dcc70adc82d640ea2fab0f70eafd7b","bytes":228567,"source":"cdd92314e6d28ef07e578fb60b5bcf8f758b400634469db6b598dd896f2a70e5","structure":"ed99a68e2ed910ec43f05d15b5d33bbe96c3cc6519483610fd7a6474f8ff83a0","reference":"d7098b7b28cb1d52dd571f11ee6f498e075fc0d7639cec15984a466847004926","n":1100},"1_PEDRO":{"version":"7a2a60f0db24307b43bcd9eabb3c9414580671413736fb7dba53edd74a85e453","sha":"5db3019108a2a20c0ecdc77b5d82fe4177f888354107d736cb6a8e1856f9d4c1","bytes":255523,"source":"a8dd663035fd0a5b3d64a23df72278fc7fbbddfab1950d3868eecd206609d594","structure":"6cc47d03433a10453d8c629b7b1e880be9c0cc6d25d6b25215b91c40b6f369ee","reference":"34a1525b4bcc137b181c51465ee334fd4da8ce5eaeafa59b22b4af45259e1d1e","n":1256},"2_JUAN":{"version":"d591e4696555d2be783bdf16f1300e232ffd6e64fb0e8b6a091cde4b6a01b657","sha":"947e8ed581fde644bc5909b822e4fbb25eed2f223f3cea619596c7aa9ccf1747","bytes":124951,"source":"e491aa6ebe540745d9594375dde9a60e385ed8856cdf2ed139c5ba367aef2d36","structure":"d4dc7959f4a8e867c8be4c3ad7940c30d68077222d5c583e2499f0311d2d6186","reference":"ac565612f3e1029c4baf0164b49c403d39b76895a0a801fd215ad1c478150a81","n":447},"2_PEDRO":{"version":"80267ccc4bd90ff6b1d6e6f62a8196c0862613e455c4ccf1b96a7030a5ed9d08","sha":"cd22711c1fc046d880ef2faf6c00fba48f0b5aa4011729f9690318ce12b22591","bytes":229745,"source":"ba35075e4877054aba002dfca9b979082d64652922428cbfb301005e74bd65c9","structure":"8e88db451f879a7f266b4843c34d0ccabfc75d4f30833c42a3b0520bd9b7bfb2","reference":"e1378f5bc840e99a781b40d5759d61b3e58a0162a9335840deca4fcab1a6d74c","n":1106},"3_JUAN":{"version":"b599461f3934e67097dc6888b0b902f624959d8bf526fc5970919c3110f70d05","sha":"0eedccb774f62960ed8e80028e62ea3a960e5c63a5cc1135163aad76fd959787","bytes":138787,"source":"c78f2997e12dbef1a5117bade31b2bc4b18033924dcc9858a4f355d944867d25","structure":"b45c18c366489643273f84328983fd387ef1a125abddf14d2e8d36b99a92ad13","reference":"77b6fab670da376d8cc8d96ec2f42596f932d1370002e6104677404426a63ce5","n":549},"EPISTOLAS_GENERALES":{"version":"ea3a02efbf6ee4864b9e100acfaf8dd51d623103677e78834c476e293fea3529","sha":"2078fe2453b9b56b2fa7364cac17bf8c168a679eab7c913b58efa0a76a8d53b8","bytes":314759,"source":"38c5e8e7dcf3bf01a183a5c86b2c1d07627eccdcabd435bac3eaa995d557e95a","structure":"05a87536e11851f89e235cf19d1ae8136e6dbf13af672610878fb8e59621735a","reference":"e43d29f48ab47a59923c424502caa729c37ed329d6491dd505609dbc33c5473f","n":1470},"JUDAS":{"version":"965345185cf45ee0855f714644e22fa28bf3817dc3f58a881dbcb8e2840e0ea1","sha":"c7d09e08e2ef15b06119178a8b9295ab319e05e9cbb48b1df0045169c635452d","bytes":128596,"source":"f504ff16cf0a66fff981d7176b8a7ebe85bdc7619f0329a588f18db35e046321","structure":"d70fa6c4088eb06cd839048fb6156f999aff881edd92bae5fd9190f343a78673","reference":"3e053354fc0956befc50149d8ed381576c7a96f2b0b0bf4d8820aa3dfe706f64","n":404},"SANTIAGO":{"version":"b0729da8a8fe29590725064241e2bc7342fe2a0921662fdb274f388990c7da9b","sha":"3afd76beafb2c8baf6c2824c9dcfc303cad2b04440ba92d054342e1f9be2f6e8","bytes":300765,"source":"880ee06462730b7bf81b92bba7a9d84e5303e90e4ad261abc1e42d513a5c6458","structure":"b66cd3294d91c4bdde4fd47396bd854fa606377f8f6d171ae45d0c0fc3310e47","reference":"60085a93961327664df13f85b7b86cf1af9f20a5a5798ddad09829690bc00b25","n":1294}});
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
   check(r.schema==="snp-w33f92-source-v1"&&r.counts?.candidate_count===m.n&&r.counts.remaining_flags===m.w&&r.counts.scope_review===m.scope&&r.products.A?.sha256===r.structure_sha256&&r.products.C?.sha256===r.reference_sha256,"Fuente incompatible.");
   await product(r.products.A,cryptoImpl);await product(r.products.C,cryptoImpl);
  }else{
   const p=PINS[part],e=r.edition;
   check(source&&source.identity===identity&&r.structure_sha256===source.structure_sha256&&r.reference_sha256===source.reference_sha256,"Procedencia incompatible.");
   check(p&&r.schema==="snp-w33f92-edition-v1"&&r.real_coordinate_reprocessing===true&&r.evaluations===m.n&&e?.edition===part&&e.version_id===p[0]&&e.sha256===p[1]&&e.source_sha256===p[2]&&e.artifact_id===p[3],"Edición incompatible.");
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
  const manifest={schema:"snp-general-sharded-manifest-v1",identity,source_sha256:source.source_sha256,structure_sha256:source.structure_sha256,reference_sha256:source.reference_sha256,candidate_count:MASTERS[identity].n,evaluations:MASTERS[identity].n*10,edition_snapshot:entries.map(x=>x.edition),products,active:false,production_authorized:false};
  manifest.version_id=await sha(new TextEncoder().encode(JSON.stringify(manifest)),cryptoImpl);
  return {schema:"snp-w33f92-private-result-v1",identity,source,editions:entries,counts,manifest,evaluations:manifest.evaluations,real_coordinate_reprocessing:true,production_writes:0,production_authorized:false,approved:false,active:false};
 }

 function validArchive(row,identity,owner){
  const p=ARCHIVE[identity];
  return !!p&&row?.identity===identity&&row.owner_id===owner&&row.file_name==="SN_"+identity+"_W33F92_privado.json"&&row.version_id===p.version&&row.export_sha256===p.sha&&row.size_bytes===p.bytes&&row.source_sha256===p.source&&row.structure_sha256===p.structure&&row.reference_sha256===p.reference&&row.candidate_count===p.n&&row.evaluations===p.n*10&&row.product_count===22&&row.edition_count===10&&row.state==="conserved_experimental"&&row.active===false&&row.approved===false&&row.production_authorized===false&&row.production_writes===0;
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
  check(q.schema==="snp-w33f92-private-result-v1"&&q.identity===identity&&q.active===false&&q.approved===false&&q.production_authorized===false&&q.production_writes===0&&q.real_coordinate_reprocessing===true&&q.evaluations===row.evaluations&&m?.schema==="snp-general-sharded-manifest-v1"&&m.identity===identity&&m.version_id===row.version_id&&m.source_sha256===row.source_sha256&&m.structure_sha256===row.structure_sha256&&m.reference_sha256===row.reference_sha256&&m.candidate_count===row.candidate_count&&m.evaluations===row.evaluations&&m.active===false&&m.production_authorized===false&&Object.keys(m.products||{}).length===22,"Manifiesto no coincidente.");
  return bytes;
 }
 function mount(client){
  const by=id=>document.getElementById(id),select=by("generalMaster"),run=by("generalRun"),save=by("generalExport"),status=by("generalStatus"),rows=by("generalRows");
  let user=null,generation=0,busy=false;
  const chosen=()=>select.value;
  function sync(){run.disabled=true;run.textContent="Maestro conservado · no reprocesar";select.disabled=!user||busy;save.disabled=!user||busy||!Object.hasOwn(ARCHIVE,chosen())}
  function setUser(next){if(user?.id!==next?.id){generation++;busy=false;rows.replaceChildren()}user=next||null;status.textContent=user?"Cartas generales conservadas. Descarga el original con verificación SHA-256.":"Inicia sesión.";sync()}
  select.addEventListener("change",()=>{status.textContent=user?"Original conservado · descarga privada de solo lectura.":"Inicia sesión.";sync()});
  save.addEventListener("click",async()=>{
   if(!user||busy||!Object.hasOwn(ARCHIVE,chosen()))return;
   const owner=user.id,identity=chosen(),g=++generation,current=()=>g===generation&&user?.id===owner&&chosen()===identity;
   busy=true;sync();status.textContent="Recuperando original conservado…";
   try{
    const session=await client.auth.getSession();check(!session.error&&session.data?.session?.user?.id===owner&&current(),"Sesión no disponible.");
    const {data,error}=await client.from("snp_w33f9_owner_exports").select("owner_id,identity,file_name,version_id,source_sha256,structure_sha256,reference_sha256,export_sha256,size_bytes,candidate_count,evaluations,product_count,edition_count,state,active,approved,production_authorized,production_writes,export_bytes").eq("owner_id",owner).eq("identity",identity).eq("version_id",ARCHIVE[identity].version).single();
    if(!current())return;check(!error&&data,"No se recuperó el original.");
    const bytes=await verifyArchive(data,identity,owner);if(!current())return;
    const url=URL.createObjectURL(new Blob([bytes],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download=data.file_name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    status.textContent="SHA-256 y tamaño conformes. Descarga iniciada: "+data.file_name;
   }catch{if(current())status.textContent="No se descargó el original: falló la consulta o la verificación de integridad."}
   finally{if(current()){busy=false;sync()}}
  });
  sync();return{setUser};
 }
 root.mountSNPGeneral=mount;
 if(typeof module!=="undefined"&&module.exports)module.exports={MASTERS,EDITIONS,PINS,verify,assemble,COMPLETED,ARCHIVE,validArchive,verifyArchive};
})(typeof window!=="undefined"?window:globalThis);
