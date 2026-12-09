"use strict";
(function(root){
 const M=root.SNBDADocs;
 const labels={periodo:"Periodo histórico",cronologia:"Cronología interna y fechas",acontecimientos:"Acontecimientos y estructura por capítulos",geografia:"Geografía e itinerarios"};
 function select(text,kind){
  const p=M.sections(text),h=p.sections.filter(s=>/^ {0,3}#{1,2}\s+/.test(p.lines[s.start])),out=[];
  for(let i=0;i<h.length;i++){const s=h[i],line=p.lines[s.start];if(!/^ {0,3}##\s+/.test(line))continue;const t=M.fold(s.title),n=Number(/^0*(\d+)[.)]/.exec(t)?.[1]),cats=[];
   if(kind==="book"){
    if(n===4&&/periodo|cronolog|histor/.test(t))cats.push("periodo");
    if(n===6&&/geograf/.test(t))cats.push("geografia");
    if(n===9&&/estructura|acontec/.test(t))cats.push("acontecimientos");
    if(n===16&&/cronolog|cuantitativ/.test(t))cats.push("cronologia");
   }else{
    if(/cronolog|periodizacion|temporalidad/.test(t))cats.push("cronologia");
    if(/geograf|itinerarios|entidades espaciales/.test(t))cats.push("geografia");
    if(/acontecimientos|secuencias narrativas|continuidad literaria|funcion de cada libro|arquitectura narrativa/.test(t))cats.push("acontecimientos");
   }
   if(!cats.length)continue;const end=h[i+1]?.start??p.lines.length;out.push({title:s.title,start:s.start,end,categories:cats,lines:p.lines.slice(s.start,end)});
  }return out
 }
 function query(section,term){return !term.trim()?{total:0,found:[]}:M.search(section.lines.join("\n"),term,8)}
 // Only references actually expressed in a table reference column. Relative labels
 // are resolved against the source book, not inferred from narrative prose.
 function relative(value,code){
  if(!code)return [];const out=[];
  for(const piece of value.split(";")){const m=/^\s*(\d{1,3}):(\d{1,3}[a-z]?)(?:\s*[-–]\s*(\d{1,3}[a-z]?))?\s*$/i.exec(piece);if(m&&Number(m[1])>0&&parseInt(m[2])>0&&(!m[3]||parseInt(m[3])>=parseInt(m[2])))out.push({book:code,chapter:m[1],first:m[2],last:m[3]||"",label:piece.trim()})}return out
 }
 function references(value,code){const R=root.SNBDAReferences;return [...R.refs(value),...relative(value,code)]}
 function rows(section,record,term="",limit=50){
  const MD=root.SNBDAMarkdown,out=[];let total=0,heading=section.title;const q=M.fold(term.trim()),lines=section.lines;
  for(let i=0;i<lines.length;i++){
   const h=/^ {0,3}#{1,6}\s+(.+)$/.exec(lines[i]);if(h){heading=h[1];continue}
   if(!MD.isTable(lines[i],lines[i+1]))continue;
   const headers=MD.cells(lines[i]),keys=headers.map(x=>M.fold(x));let j=i+2;
   for(;j<lines.length&&lines[j].trim()&&lines[j].includes("|");j++){
    const values=MD.cells(lines[j]);if(values.length!==headers.length)break;
    if(q&&!M.fold(values.join(" ")).includes(q))continue;total++;
    if(out.length>=limit)continue;
    const refs=[],seen=new Set();
    for(let k=0;k<keys.length;k++)if(/referenc|pasaje|versiculo|base biblica|texto biblico|localizador/.test(keys[k])){
     // A bare verse number alone is not a valid coordinate.
     for(const ref of references(values[k],record.readerCode)){const id=[ref.book,ref.chapter,ref.first,ref.last].join(":");if(!seen.has(id)){seen.add(id);refs.push(ref)}}
    }
    // Explicit chapter column can support chapter-only navigation.
    const ci=keys.findIndex(x=>/^capitulo$/.test(x)),vi=keys.findIndex(x=>/^versiculos?$/.test(x));
    if(record.readerCode&&ci>=0&&/^[1-9]\d{0,2}$/.test(values[ci])){
      const ch=values[ci],v=vi>=0?values[vi]:"";
      if(!v)refs.push({book:record.readerCode,chapter:ch,first:"",last:"",label:"Capítulo "+ch});
      else if(/^[1-9]\d{0,2}(?:[-–][1-9]\d{0,2})?$/.test(v)){const [f,l=""]=v.split(/[-–]/);if(!l||+l>=+f)refs.push({book:record.readerCode,chapter:ch,first:f,last:l,label:ch+":"+v})}
    }
    const idx=keys.findIndex(x=>/^(lugar|nombre|evento|acontecimiento|unidad|fecha|periodo|modelo|capitulo|nucleo|orden|origen)/.test(x));
    out.push({title:idx>=0?values[idx]:heading,heading,line:section.start+j+1,fields:headers.map((label,k)=>({label,value:values[k]})),refs});
   }i=j-1;
  }return {total,rows:out}
 }
 root.SNBDAHistory={select,query,rows,relative,labels};
})(window);
