"use strict";
(function(root){
 const ID="SN-BDA-08-EXPOSITOR-ES",NAME="SN_BDA_08_AMP_02_3_PAQUETE_DOCUMENTAL",decoder=new TextDecoder("utf-8",{fatal:true});
 const kinds=new Set(["texto_biblico","comentario_expositor","referencia_cruzada","encabezado_nota"]),hex=/^[a-f0-9]{64}$/;
 const fail=()=>{throw Error("El paquete del Expositor no es válido o está incompleto.")};
 const json=b=>JSON.parse(decoder.decode(b)),pad=n=>String(n).padStart(3,"0");
 const key=(code,c)=>code+"."+c,vid=(code,c,v)=>ID+":"+code+":"+pad(c)+":"+pad(v);
 const positive=n=>Number.isInteger(n)&&n>0;
 async function open(bytes,canonical,progress=()=>{},guard=()=>{}){
  // The existing bounded ZIP reader is shared; the work schema and all indexes remain separate.
  let z;
  try{z=root.SNGuzikPackage.zip(bytes)}catch{fail()}
  const m=json(await z.get("manifest.json")),records=new Map(),byChapter=new Map(),refCounts=new Map();
  if(m.paquete!==NAME||m.version!=="2.3.0"||m.obra?.obra_id!==ID||!Array.isArray(m.archivos)||m.archivos.length!==z.entries.size-1)fail();
  for(const e of m.archivos){
   if(!e||e.ruta==="manifest.json"||records.has(e.ruta)||!hex.test(e.sha256)||z.entries.get(e.ruta)?.raw!==e.bytes_descomprimidos)fail();
   records.set(e.ruta,e.sha256);
  }
  async function checked(path,check=guard){
   check();if(!records.has(path))fail();
   const b=await z.get(path);if(await root.SNGuzikPackage.sha(b)!==records.get(path))fail();check();return b
  }
  const idx=json(await checked("indice_libros.json")),books=idx.libros;
  if(idx.obra_id!==ID||!Array.isArray(books)||books.length!==canonical.length||m.obra.libros!==books.length)fail();
  let verseCount=0;
  for(let i=0;i<canonical.length;i++){
   const b=books[i],c=canonical[i];let count=0;
   if(b.usfm!==c.code||typeof b.libro!=="string"||b.capitulos!==c.chapters||!Array.isArray(b.lista_capitulos)||b.lista_capitulos.length!==c.chapters)fail();
   for(let j=0;j<c.chapters;j++){
    const item=b.lista_capitulos[j],n=j+1,path="capitulos/"+b.usfm+"/"+b.usfm+"_"+pad(n)+".json";
    if(item.capitulo!==n||item.archivo!==path||!records.has(path)||!positive(item.versiculos)||item.primer_id!==vid(b.usfm,n,1)||item.ultimo_id!==vid(b.usfm,n,item.versiculos))fail();
    byChapter.set(key(b.usfm,n),{book:b,item});count+=item.versiculos
   }
   if(count!==b.versiculos)fail();verseCount+=count
  }
  if(byChapter.size!==m.obra.capitulos||byChapter.size!==m.metricas?.archivos_capitulo||verseCount!==m.obra.versiculos||verseCount!==m.metricas?.versiculos_totales||records.size!==byChapter.size+2)fail();
  const countRef=(dest,origin,raw,delta)=>{
   const k=JSON.stringify([dest,origin,raw]),n=(refCounts.get(k)||0)+delta;
   if(n<0)fail();if(n)refCounts.set(k,n);else refCounts.delete(k)
  };
  function validate(data,entry,collect=false){
   const {book,item}=entry,c=item.capitulo,n=item.versiculos;
   if(data.obra_id!==ID||data.usfm!==book.usfm||data.libro!==book.libro||data.capitulo!==c||data.n_versiculos!==n||data.versiculo_inicial!==1||data.versiculo_final!==n||!Array.isArray(data.versiculos)||data.versiculos.length!==n)fail();
   for(let i=0;i<n;i++){
    const v=data.versiculos[i],id=vid(book.usfm,c,i+1);
    if(v.id!==id||v.obra_id!==ID||v.usfm!==book.usfm||v.libro!==book.libro||v.capitulo!==c||v.versiculo!==i+1||!Array.isArray(v.segmentos)||!v.segmentos.length||!Array.isArray(v.referencias_cruzadas)||!Array.isArray(v.parrafos_origen)||!v.parrafos_origen.length||typeof v.documento_id!=="string")fail();
    let ri=0,hasBible=false;
    for(const s of v.segmentos){
     if(!kinds.has(s.tipo)||typeof s.texto!=="string")fail();
     if(s.tipo==="texto_biblico")hasBible=true;
     if(s.tipo==="referencia_cruzada"){
      const r=v.referencias_cruzadas[ri++],dest=r&&byChapter.get(key(r.usfm,r.capitulo)),end=r&&byChapter.get(key(r.usfm,r.capitulo_final??r.capitulo));
      if(!r||r.raw!==s.texto||r.estado!=="canonica_valida"||!dest||!end||!positive(r.versiculo_inicial)||!positive(r.versiculo_final)||r.capitulo_final!==null&&r.capitulo_final<r.capitulo||r.capitulo===(r.capitulo_final??r.capitulo)&&r.versiculo_final<r.versiculo_inicial)fail();
      if(collect)countRef(key(r.usfm,r.capitulo),id,r.raw,1);
     }
    }
    if(!hasBible||ri!==v.referencias_cruzadas.length)fail()
   }
   return data
  }
  let done=0;
  for(const entry of byChapter.values()){
   validate(json(await checked(entry.item.archivo)),entry,true);
   if(++done%50===0)progress(done,byChapter.size)
  }
  const refs=json(await checked("indice_referencias.json")),map=refs.por_capitulo_destino;
  if(refs.obra_id!==ID||!map||typeof map!=="object"||Array.isArray(map)||Object.keys(map).length!==refs.total_claves_destino)fail();
  for(const [dest,items] of Object.entries(map)){
   if(!byChapter.has(dest)||!Array.isArray(items))fail();
   for(const r of items)countRef(dest,r.origen_id,r.raw,-1)
  }
  if(refCounts.size)fail();guard();progress(done,byChapter.size);
  async function chapter(code,c,check=()=>{}){
   const entry=byChapter.get(key(code,c));if(!entry)fail();
   return validate(json(await checked(entry.item.archivo,check)),entry)
  }
  return {books,chapter,verseLimit:(code,c)=>byChapter.get(key(code,c))?.item.versiculos||0}
 }
 root.SNExpositorPackage={open};
})(typeof window==="undefined"?globalThis:window);
