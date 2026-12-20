"use strict";
(function(root){
 const MB=1024*1024, ID="SN-BDA-08-GUZIK-ES", NAME="SN_BDA_08_AMP_01_3_PAQUETE_DOCUMENTAL", decoder=new TextDecoder("utf-8",{fatal:true});
 const allowed=/^(?:manifest\.json|indice_libros\.json|indice_referencias\.json|pendientes\.json|capitulos\/\w{3}\/\w{3}_\d{3}(?:_\d{3})?\.json)$/;
 const hex=/^[a-f0-9]{64}$/, fail=()=>{throw Error("El paquete de David Guzik no es válido o está incompleto.")};
 function zip(bytes){
  if(!(bytes instanceof Uint8Array)||bytes.length<22||bytes.length>32*MB)fail();
  const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength), u16=i=>d.getUint16(i,true),u32=i=>d.getUint32(i,true);
  let end=-1;
  for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(u32(i)===0x06054b50&&i+22+u16(i+20)===bytes.length){end=i;break}
  if(end<0||u16(end+4)||u16(end+6)||u16(end+8)!==u16(end+10))fail();
  const n=u16(end+10),begin=u32(end+16),length=u32(end+12),entries=new Map();let pos=begin,total=0;
  if(n<4||n>1500||begin+length!==end)fail();
  for(let i=0;i<n;i++){
   if(pos+46>end||u32(pos)!==0x02014b50)fail();
   const flags=u16(pos+8),method=u16(pos+10),packed=u32(pos+20),raw=u32(pos+24),nl=u16(pos+28),extra=u16(pos+30),comment=u16(pos+32),off=u32(pos+42);
   if(pos+46+nl+extra+comment>end||u16(pos+34)||flags&~0x800||![0,8].includes(method)||raw<1||raw>8*MB||packed<1||off+30>begin||u32(off)!==0x04034b50)fail();
   const path=decoder.decode(bytes.subarray(pos+46,pos+46+nl));
   const ll=u16(off+26),start=off+30+ll+u16(off+28);
   if(!allowed.test(path)||entries.has(path)||u16(off+6)!==flags||u16(off+8)!==method||u32(off+18)!==packed||u32(off+22)!==raw||start+packed>begin||ll!==nl||decoder.decode(bytes.subarray(off+30,off+30+ll))!==path)fail();
   if((total+=raw)>128*MB)fail();
   entries.set(path,{start,packed,raw,method});pos+=46+nl+extra+comment;
  }
  if(pos!==end)fail();
  async function get(path){
   const e=entries.get(path);if(!e)fail();
   const compressed=bytes.subarray(e.start,e.start+e.packed);
   if(e.method===0){if(compressed.length!==e.raw)fail();return compressed}
   const reader=new Blob([compressed]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
   const result=new Uint8Array(e.raw);let offset=0;
   try{for(;;){const {done,value}=await reader.read();if(done)break;if(offset+value.length>result.length)fail();result.set(value,offset);offset+=value.length}}finally{await reader.cancel().catch(()=>{})}
   if(offset!==result.length)fail();return result;
  }
  return {entries,get};
 }
 const json=bytes=>JSON.parse(decoder.decode(bytes));
 async function sha(bytes){return [...new Uint8Array(await crypto.subtle.digest("SHA-256",bytes))].map(x=>x.toString(16).padStart(2,"0")).join("")}
 async function open(bytes,canonical,progress=()=>{},guard=()=>{}){
  const z=zip(bytes);const manifest=json(await z.get("manifest.json"));
  if(manifest.paquete!==NAME||manifest.version!=="1.3.0"||manifest.obra?.obra_id!==ID||!Array.isArray(manifest.archivos)||manifest.archivos.length!==z.entries.size-1)fail();
  const records=new Map();
  for(const e of manifest.archivos){if(!e||e.ruta==="manifest.json"||records.has(e.ruta)||!hex.test(e.sha256)||z.entries.get(e.ruta)?.raw!==e.bytes_descomprimidos)fail();records.set(e.ruta,e.sha256)}
  async function checked(path,check=guard){check();if(!records.has(path))fail();const data=await z.get(path);if(await sha(data)!==records.get(path))fail();check();return data}
  const idx=json(await checked("indice_libros.json")), lookup=new Map(canonical.map(x=>[x.code,x])), blocks=new Map(), seen=new Set();
  const books=idx.libros;
  if(idx.obra_id!==ID||!Array.isArray(books)||books.length!==lookup.size)fail();
  for(const book of books){
   const c=lookup.get(book.usfm);
   if(!c||seen.has(book.usfm)||book.capitulos_canonicos!==c.chapters||!Array.isArray(book.capitulos)||book.capitulos.length!==c.chapters||typeof book.libro!=="string")fail();
   seen.add(book.usfm);
   for(let i=0;i<c.chapters;i++){
    const item=book.capitulos[i];if(item?.capitulo!==i+1)fail();
    if(item.archivo){
     if(!records.has(item.archivo)||!item.archivo.startsWith("capitulos/"+book.usfm+"/")||typeof item.bloque_id!=="string")fail();
     let block=blocks.get(item.archivo);
     if(!block){block={id:item.bloque_id,book:book.libro,chapters:[]};blocks.set(item.archivo,block)}
     if(block.id!==item.bloque_id||block.book!==book.libro)fail();
     block.chapters.push(item);
    }else if(item.estado==="cubierto"||item.estado==="cubierto_en_bloque_agrupado")fail();
   }
  }
  function validateBlock(b,path,ids){
   const block=blocks.get(path);
   if(!block||b.obra_id!==ID||b.bloque_id!==block.id||b.libro!==block.book||typeof b.encabezado!=="string"||!Array.isArray(b.registros)||b.n_registros!==b.registros.length||!b.registros.length||b.capitulo_inicial!==block.chapters[0].capitulo||b.capitulo_final!==block.chapters.at(-1).capitulo||b.capitulo_final-b.capitulo_inicial+1!==block.chapters.length)fail();
   const local=new Set();
   for(const r of b.registros){
    if(typeof r.id!=="string"||local.has(r.id)||ids?.has(r.id)||typeof r.comentario!=="string"||r.encabezado!==null&&typeof r.encabezado!=="string"||(r.nivel!==null&&(!Number.isInteger(r.nivel)||r.nivel<0||r.nivel>12))||!Array.isArray(r.referencias))fail();
    local.add(r.id);ids?.add(r.id);
   }
   for(const chapter of block.chapters)for(const section of chapter.secciones||[])if(!local.has(section.registro_id))fail();
   return b
  }
  const ids=new Set();let done=0;
  for(const path of records.keys()){
   const data=await checked(path);
   if(path.startsWith("capitulos/"))validateBlock(json(data),path,ids);
   if(++done%50===0)progress(done,records.size);
  }
  if(blocks.size!==manifest.metricas?.archivos_capitulo||ids.size!==manifest.metricas?.registros_totales||[...blocks.keys()].some(path=>!records.has(path)))fail();
  progress(done,records.size);
  async function chapter(code,number,check=()=>{}){check();
   const item=books.find(b=>b.usfm===code)?.capitulos[number-1];
   if(!item)fail();
   if(!item.archivo)return {item,block:null};
   const block=validateBlock(json(await checked(item.archivo,check)),item.archivo);
   return {item,block}
  }
  return {books,chapter};
 }
 root.SNGuzikPackage={open,zip,sha};
})(typeof window==="undefined"?globalThis:window);
