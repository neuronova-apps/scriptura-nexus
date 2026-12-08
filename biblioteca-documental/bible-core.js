"use strict";
window.SNPBibleCore = (function bibleCore(){
  const need=(condition,message)=>{if(!condition)throw new Error(message)};
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const arr=(a)=>{need(Array.isArray(a),"Estructura no válida");return a};
  function validate(raw,bundle,document,artifact){
    const index=bundle.index,report=bundle.report,s=report.structure;
    need(index.schema_version===2 && report.adapter_version==="w3.2a.1","Versión del índice incompatible");
    need(index.resource_id===report.resource_id && index.resource_id===artifact.metadata.resource_id && index.source.sha256===document.sha256,"Procedencia del índice incorrecta");
    const books=arr(raw.books), keys=Object.keys(index.books);need(keys.length===books.length,"Libros no coincidentes");
    let chapters=0,distinct=0,items=0,labels=0,occurrences=0,repeats=0;
    books.forEach((book,bp)=>{
      const ib=index.books[book.usfm];need(ib&&ib.position===bp&&keys[bp]===book.usfm,"Localizador de libro incorrecto");
      need(arr(ib.chapters).length===arr(book.chapters).length,"Capítulos no coincidentes");
      const lookup={}, distinctLabels={};
      book.chapters.forEach((chapter,cp)=>{
        const ic=ib.chapters[cp],ref=chapter.usfm;
        need(ic.position===cp&&ic.native_ref===ref&&ref.startsWith(book.usfm+"."),"Localizador de capítulo incorrecto");
        const ch=ref.slice(book.usfm.length+1);need(/^[0-9]+$/.test(ch),"Capítulo no válido");
        (lookup[ch]??=[]).push(cp);const native=distinctLabels[ch]??=new Set();
        need(arr(ic.items).length===arr(chapter.items).length,"Segmentos no coincidentes");
        const positions={};
        chapter.items.forEach((item,ip)=>{
          const ii=ic.items[ip];need(ii.type===item.type&&same(ii.native_labels,item.verse_numbers)&&ii.line_count===arr(item.lines).length&&ii.rlw_line_count===arr(item.rlw_lines).length,"Localizador de segmento incorrecto");
          arr(item.verse_numbers).forEach(l=>{let k=String(l);need(/^[0-9]+[a-z]?(?:[-–][0-9]+[a-z]?)?$/i.test(k),"Etiqueta no válida");(positions[k]??=[]).push(ip);native.add(k);occurrences++});items++;
        });
        need(same(Object.keys(ic.verses).sort(),Object.keys(positions).sort())&&Object.keys(positions).every(k=>same(ic.verses[k],positions[k])),"Mapa de versículos incorrecto");
        chapters++;
      });
      need(same(Object.keys(lookup).sort(),Object.keys(ib.chapter_lookup).sort())&&Object.keys(lookup).every(k=>same(lookup[k],ib.chapter_lookup[k])),"Mapa de capítulos incorrecto");
      for(const [ch,pp] of Object.entries(lookup)){distinct++;repeats+=pp.length-1;labels+=distinctLabels[ch].size;pp.forEach((cp,n)=>need(ib.chapters[cp].selector===book.usfm+"."+ch+(pp.length>1?"@"+(n+1):""),"Selector de aparición incorrecto"))}
    });
    const stats={book_count:books.length,chapter_count:chapters,distinct_chapter_count:distinct,item_count:items,distinct_verse_labels:labels,label_occurrences:occurrences};
    for(const [k,v] of Object.entries(stats))need(s[k]===v&&artifact.metadata.structure[k]===v,"Recuento inconsistente: "+k);
    return {raw,index,report,stats,repeats};
  }
  function positions(data,code,ch,occ=""){
    const b=data.index.books[code];if(!b)return [];
    const p=b.chapter_lookup[String(ch)]||[];
    return (occ?p.filter((_,i)=>i+1===Number(occ)):p).map(cp=>({b,ic:b.chapters[cp],raw:data.raw.books[b.position].chapters[cp]}));
  }
  function select(data,code,ch,start="",end="",occ=""){
    const candidates=positions(data,code,ch,occ);const result=[];
    if(!candidates.length)return result;
    if(end&&!start)throw Error("Indica la etiqueta inicial del rango.");
    if(start&&!end){for(const c of candidates){const pp=c.ic.verses[start];if(pp)result.push({...c,selected:[...new Set(pp)]})}return result}
    if(!start){return candidates.map(c=>({...c,selected:c.raw.items.map((_,i)=>i)}))}
    const first=candidates.findIndex(c=>c.ic.verses[start]);let last=-1;
    for(let n=candidates.length-1;n>=0;n--)if(candidates[n].ic.verses[end]){last=n;break}
    if(first<0||last<first)return [];
    for(let n=first;n<=last;n++){const c=candidates[n];const lower=n===first?Math.min(...c.ic.verses[start]):0;const upper=n===last?Math.max(...c.ic.verses[end]):c.raw.items.length-1;if(upper<lower)return [];result.push({...c,selected:Array.from({length:upper-lower+1},(_,i)=>i+lower)})}
    return result;
  }
  const textOf=item=>item.lines.some(x=>x.length)?item.lines.join("\n"):item.rlw_lines.map(l=>l.map(p=>p.text).join("")).join("\n");
  const fold=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase("es");
  function search(data,query,code="",limit=60){
    const term=fold(query.trim());need(term.length>=2,"Escribe al menos dos caracteres.");
    const found=[];let total=0;
    for(const [book,b] of Object.entries(data.index.books)){if(code&&code!==book)continue;for(const ch of b.chapters){const raw=data.raw.books[b.position].chapters[ch.position];raw.items.forEach((item,ip)=>{if(fold(textOf(item)).includes(term)){total++;if(found.length<limit)found.push({book,chapter:ch.native_ref.split(".")[1],selector:ch.selector,labels:item.verse_numbers,position:ip,type:item.type,text:textOf(item)})}})}}
    return {found,total};
  }
  return {validate,positions,select,textOf,search};
})();
