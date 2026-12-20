"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),crypto=require("node:crypto"),zlib=require("node:zlib"),fs=require("node:fs");
require("../biblioteca-documental/diccionario/enlaces.js");require("../biblioteca-documental/estudio/modelo.js");require("../biblioteca-documental/estudio/guzik-paquete.js");require("../biblioteca-documental/estudio/expositor-paquete.js");
const books=globalThis.SNBDA08.books,P=globalThis.SNExpositorPackage,ID="SN-BDA-08-EXPOSITOR-ES",pad=n=>String(n).padStart(3,"0"),id=(b,c,v)=>ID+":"+b+":"+pad(c)+":"+pad(v),json=o=>Buffer.from(JSON.stringify(o)),sha=b=>crypto.createHash("sha256").update(b).digest("hex");
function zip(entries){
 const data=[],central=[];let offset=0;
 for(const [name,raw] of entries){
  const n=Buffer.from(name),packed=zlib.deflateRawSync(raw),h=Buffer.alloc(30),c=Buffer.alloc(46);
  h.writeUInt32LE(0x04034b50);h.writeUInt16LE(8,8);h.writeUInt32LE(packed.length,18);h.writeUInt32LE(raw.length,22);h.writeUInt16LE(n.length,26);
  c.writeUInt32LE(0x02014b50);c.writeUInt16LE(8,10);c.writeUInt32LE(packed.length,20);c.writeUInt32LE(raw.length,24);c.writeUInt16LE(n.length,28);c.writeUInt32LE(offset,42);
  data.push(h,n,packed);central.push(c,n);offset+=h.length+n.length+packed.length
 }
 const dir=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50);end.writeUInt16LE(entries.length,8);end.writeUInt16LE(entries.length,10);end.writeUInt32LE(dir.length,12);end.writeUInt32LE(offset,16);return Buffer.concat([...data,dir,end])
}
function fixture(canonical=books,change=()=>{}){
 const files=[],idx=[],refs={},ref={raw:"Gén_2:1",libro:canonical[0].name,usfm:"GEN",capitulo:2,capitulo_final:null,versiculo_inicial:1,versiculo_final:1,estado:"canonica_valida"};let chapters=0,verses=0;
 for(const b of canonical){
  const list=[];let count=0;
  for(let c=1;c<=b.chapters;c++){
   const n=b.code==="GEN"&&c===1?2:1,archivo="capitulos/"+b.code+"/"+b.code+"_"+pad(c)+".json",rows=[];
   for(let v=1;v<=n;v++){
    const row={id:id(b.code,c,v),obra_id:ID,libro:b.name,usfm:b.code,capitulo:c,versiculo:v,documento_id:"TEST",parrafos_origen:[v],segmentos:[{tipo:"texto_biblico",texto:"Texto de prueba "+v}],referencias_cruzadas:[]};
    if(b.code==="GEN"&&c===1&&v===1){row.segmentos.push({tipo:"comentario_expositor",texto:" (Comentario de prueba) "},{tipo:"referencia_cruzada",texto:ref.raw},{tipo:"texto_biblico",texto:" fin de prueba"});row.referencias_cruzadas.push(ref);refs["GEN.2"]=[{origen_id:row.id,raw:ref.raw}]}
    rows.push(row)
   }
   const block={obra_id:ID,libro:b.name,usfm:b.code,capitulo:c,n_versiculos:n,versiculo_inicial:1,versiculo_final:n,versiculos:rows};
   list.push({capitulo:c,archivo,versiculos:n,primer_id:id(b.code,c,1),ultimo_id:id(b.code,c,n)});files.push([archivo,json(block)]);chapters++;count+=n
  }
  idx.push({libro:b.name,usfm:b.code,capitulos:b.chapters,versiculos:count,lista_capitulos:list});verses+=count
 }
 files.push(["indice_libros.json",json({obra_id:ID,libros:idx})],["indice_referencias.json",json({obra_id:ID,total_claves_destino:Object.keys(refs).length,por_capitulo_destino:refs})]);
 const m={paquete:"SN_BDA_08_AMP_02_3_PAQUETE_DOCUMENTAL",version:"2.3.0",obra:{obra_id:ID,libros:canonical.length,capitulos:chapters,versiculos:verses},metricas:{archivos_capitulo:chapters,versiculos_totales:verses},archivos:files.map(([ruta,b])=>({ruta,bytes_descomprimidos:b.length,sha256:sha(b)}))};
 change(m,files);return zip([...files,["manifest.json",json(m)]])
}
if(require.main===module){
 const subset=[{...books[0],chapters:2}];
 require("../biblioteca-documental/estudio/expositor-privado.js");require("../biblioteca-documental/estudio/guzik-privado.js");require("../biblioteca-documental/estudio/privado.js");
 const V=globalThis.SNExpositorPrivate;
 test("Expositor: cifrado separado de JFB y Guzik, clave errónea y manipulación rechazadas",async()=>{
  const original=new Uint8Array(fixture(subset)),key=await crypto.webcrypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]),other=await crypto.webcrypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
  const encrypted=await V.seal(key,original);assert.deepEqual(await V.unseal(key,encrypted),original);assert.notDeepEqual(encrypted,original);assert.notDeepEqual(await V.seal(key,original),encrypted);
  await assert.rejects(V.unseal(other,encrypted));await assert.rejects(globalThis.SNGuzikPrivate.unseal(key,encrypted));await assert.rejects(globalThis.SNBDA08Private.unseal(key,encrypted));
  await assert.rejects(V.unseal(key,await globalThis.SNGuzikPrivate.seal(key,original)));
  const bad=encrypted.slice();bad[bad.length-1]^=1;await assert.rejects(V.unseal(key,bad))
 });
 test("Expositor: copia remota independiente, huella verificada y no sobrescritura",async()=>{
  const key=await crypto.webcrypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]),original=new Uint8Array(fixture(subset)),encrypted=await V.seal(key,original);
  let saved=null,writes=0,privateRepo=true;const hash="a".repeat(40);
  const transport=async(url,opts)=>{
   const reply=(x,status=200)=>({ok:status>=200&&status<300,status,json:async()=>x});
   if(url.endsWith("/scriptura-nexus-biblioteca-privada"))return reply({full_name:"neuronova-apps/scriptura-nexus-biblioteca-privada",private:privateRepo,visibility:privateRepo?"private":"public",default_branch:"main"});
   if(url.includes("/git/blobs/"))return reply({sha:hash,encoding:"base64",content:Buffer.from(saved).toString("base64")});
   assert.match(url,/\/contents\/biblia-estudio-expositor\/coleccion\.bin/);
   if(opts.method==="PUT"){writes++;saved=new Uint8Array(Buffer.from(JSON.parse(opts.body).content,"base64"));return reply({})}
   return saved?reply({sha:hash,size:saved.length}):reply({},404)
  };
  const remote=V.remote("github_pat_TEST",transport);assert.equal(await remote.publish(encrypted),encrypted.length);assert.equal(writes,1);
  assert.deepEqual(await V.unseal(key,await remote.get(await remote.meta())),original);
  await assert.rejects(remote.publish(encrypted));assert.equal(writes,1);privateRepo=false;await assert.rejects(remote.publish(encrypted));assert.equal(writes,1)
 });
 test("Expositor: conserva segmentos ordenados y navegación por versículo",async()=>{
  const x=await P.open(fixture(subset),subset),c=await x.chapter("GEN",1),v=c.versiculos[0];
  assert.deepEqual(v.segmentos.map(s=>s.tipo),["texto_biblico","comentario_expositor","referencia_cruzada","texto_biblico"]);assert.equal(x.verseLimit("GEN",1),2);assert.equal(v.referencias_cruzadas[0].capitulo,2);assert.equal((await x.chapter("GEN",2)).versiculos.length,1)
 });
 test("Expositor: rechaza hash alterado, obra ajena y cancelación",async()=>{
  await assert.rejects(P.open(fixture(subset,m=>m.archivos[0].sha256="0".repeat(64)),subset));
  await assert.rejects(P.open(fixture(subset,m=>m.obra.obra_id="JFB"),subset));
  await assert.rejects(P.open(fixture(subset),subset,()=>{},()=>{throw Error("cancelado")}),/cancelado/)
 });
 test("Expositor: rechaza índice de referencias inconsistente aunque pasen las huellas",async()=>{
  await assert.rejects(P.open(fixture(subset,(m,files)=>{const i=files.length-1;files[i][1]=json({obra_id:ID,total_claves_destino:0,por_capitulo_destino:{}});m.archivos[i].sha256=sha(files[i][1]);m.archivos[i].bytes_descomprimidos=files[i][1].length}),subset))
 });
 if(process.env.EXPOSITOR_ZIP)test("Paquete documental real: 66 libros y 31.102 versículos",async()=>{
  const bytes=new Uint8Array(fs.readFileSync(process.env.EXPOSITOR_ZIP)),key=await crypto.webcrypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]),encrypted=await V.seal(key,bytes),decrypted=await V.unseal(key,encrypted);assert.deepEqual(decrypted,bytes);const x=await P.open(decrypted,books);
  assert.equal(x.books.length,66);assert.equal(x.books.reduce((n,b)=>n+b.capitulos,0),1189);assert.equal(x.books.reduce((n,b)=>n+b.versiculos,0),31102);assert.equal(x.books.find(b=>b.usfm==="JHN").versiculos,879);assert.equal(x.verseLimit("PSA",47),9);assert.equal(x.verseLimit("3JN",1),14)
 })
}
module.exports={fixture};
