"use strict";
(function(root){
const codes=["LBLA","NBLA","RVR1960","RVC","RVA2015","NVI","NTV","TLA","DHH94I","DHHS94"];
const assert=(x,m)=>{if(!x)throw Error(m)};
const encoder=new TextEncoder(),decoder=new TextDecoder("utf-8",{fatal:true});
const sha=async b=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),x=>x.toString(16).padStart(2,"0")).join("");
function makeBundle(raw,hash){
  const index={schema_version:2,resource_id:"sn-bda-local:"+hash,source:{sha256:hash},books:Object.create(null)};
  const s={book_count:0,chapter_count:0,distinct_chapter_count:0,item_count:0,distinct_verse_labels:0,label_occurrences:0};
  assert(Array.isArray(raw.books)&&raw.books.length,"No se encontraron libros en formato USFM");
  for(const [bp,b] of raw.books.entries()){
    assert(/^[A-Z0-9]{3}$/.test(b.usfm)&&!Object.hasOwn(index.books,b.usfm)&&Array.isArray(b.chapters),"Libro inválido o repetido");
    const ib={position:bp,chapters:[],chapter_lookup:Object.create(null)};index.books[b.usfm]=ib;s.book_count++;
    const labels=Object.create(null);
    for(const [cp,c] of b.chapters.entries()){
      assert(typeof c.usfm==="string"&&c.usfm.startsWith(b.usfm+".")&&Array.isArray(c.items),"Capítulo inválido");
      const ch=c.usfm.slice(4);assert(/^\d+$/.test(ch),"Capítulo inválido");
      (ib.chapter_lookup[ch]??=[]).push(cp);const set=labels[ch]??=new Set();
      const ic={position:cp,native_ref:c.usfm,selector:c.usfm,items:[],verses:Object.create(null)};
      for(const [ip,item] of c.items.entries()){
        assert(Array.isArray(item.verse_numbers)&&Array.isArray(item.lines)&&Array.isArray(item.rlw_lines),"Segmento inválido");
        assert(item.lines.every(x=>typeof x==="string")&&item.rlw_lines.every(x=>Array.isArray(x)&&x.every(p=>typeof p.text==="string")),"Texto de segmento incompatible");
        ic.items.push({type:item.type,native_labels:item.verse_numbers,line_count:item.lines.length,rlw_line_count:item.rlw_lines.length});
        for(const label of item.verse_numbers){const k=String(label);assert(/^\d+[a-z]?(?:[-–]\d+[a-z]?)?$/i.test(k),"Etiqueta nativa inválida");(ic.verses[k]??=[]).push(ip);set.add(k);s.label_occurrences++}
        s.item_count++;
      }
      ib.chapters.push(ic);s.chapter_count++;
    }
    for(const [ch,positions] of Object.entries(ib.chapter_lookup)){s.distinct_chapter_count++;s.distinct_verse_labels+=labels[ch].size;positions.forEach((cp,n)=>{ib.chapters[cp].selector=b.usfm+"."+ch+(positions.length>1?"@"+(n+1):"")})}
  }
  return {index,report:{adapter_version:"w3.2a.1",resource_id:index.resource_id,structure:s}};
}
async function readBundle(bytes){
  if(bytes[0]===31&&bytes[1]===139){
    assert(typeof DecompressionStream==="function","Este navegador no admite gzip. Descomprime el índice localmente.");
    const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")).getReader();
    const chunks=[];let n=0;
    try{while(true){const {value,done}=await reader.read();if(done)break;n+=value.length;assert(n<=32*1024*1024,"Índice descomprimido demasiado grande");chunks.push(value)}}finally{await reader.cancel().catch(()=>{})}
    const all=new Uint8Array(n);let p=0;for(const c of chunks){all.set(c,p);p+=c.length}bytes=all;
  }
  return JSON.parse(decoder.decode(bytes));
}
async function validate(rawBytes,bundle,origin){
  assert(rawBytes.length>0&&rawBytes.length<=16*1024*1024,"Original fuera del límite de 16 MiB");
  const hash=await sha(rawBytes),raw=JSON.parse(decoder.decode(rawBytes));
  if(origin==="local")bundle=makeBundle(raw,hash);
  assert(bundle?.index?.source?.sha256===hash,"El índice no corresponde a la huella SHA-256 del original");
  // Estos metadatos proceden del producto importado, no de una autoridad externa.
  const data=root.SNPBibleCore.validate(raw,bundle,{sha256:hash},{metadata:{resource_id:bundle.index.resource_id,structure:bundle.report.structure}});
  return {data,bundle,hash,origin};
}
function pack(raw,bundle,origin,code){
  const header=encoder.encode(JSON.stringify({bundle,origin,code}));
  const out=new Uint8Array(4+header.length+raw.length);new DataView(out.buffer).setUint32(0,header.length);out.set(header,4);out.set(raw,4+header.length);return out;
}
function unpack(bytes){assert(bytes.length>=4,"Paquete incompleto");const n=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(0);assert(n>0&&n<bytes.length-4,"Cabecera inválida");const h=JSON.parse(decoder.decode(bytes.subarray(4,4+n)));return {...h,raw:bytes.subarray(4+n)}}
root.SNBDA={codes,sha,makeBundle,readBundle,validate,pack,unpack};
})(typeof window!=="undefined"?window:globalThis);
