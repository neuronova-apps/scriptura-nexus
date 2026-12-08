"use strict";
(function(root){
const core=root.SNPBibleCore,M=root.SNBDA;
function coordinates(v){
 const set=new Set();
 for(const [book,b] of Object.entries(v.data.index.books))for(const ch of b.chapters)for(const label of Object.keys(ch.verses)){
   const range=/^(\d+)–(\d+)$/.exec(label),prefix=ch.native_ref+".";
   if(range&&Number(range[2])>=Number(range[1])&&Number(range[2])-Number(range[1])<=1000){for(let i=Number(range[1]);i<=Number(range[2]);i++)set.add(prefix+i)}
   else set.add(prefix+label);
 }return set;
}
function compareCoordinates(sets){
 const list=[...sets.values()],union=new Set();for(const s of list)for(const x of s)union.add(x);
 let common=0,exclusive=0,pairs=0;for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const a=list[i],b=list[j];let count=0;for(const x of a)if(b.has(x))count++;common+=count;exclusive+=a.size+b.size-2*count;pairs++}
 let intersection=0;if(list.length)for(const x of list[0])if(list.every(s=>s.has(x)))intersection++;
 return {pairs,common,exclusive,union:union.size,intersection};
}
function assess(editions,coord,manual){
 const totals={segments:0,logical_chapters:0,physical_chapters:0};
 for(const e of editions){totals.segments+=e.stats?.item_count||0;totals.logical_chapters+=e.stats?.distinct_chapter_count||0;totals.physical_chapters+=e.stats?.chapter_count||0}
 const full=M.codes.every(c=>editions.some(e=>e.code===c&&e.exact&&e.read&&e.search&&e.special&&e.john));
 const checks={ten_originals:full&&editions.length===10,totals:totals.segments===343093&&totals.logical_chapters===12212&&totals.physical_chapters===12222,coordinates:coord.pairs===45&&coord.common===1403825&&coord.exclusive===76526&&coord.union===35855&&coord.intersection===31080};
 const technical=Object.values(checks).every(Boolean);
 const functional=manual.reader===true&&manual.persistence===true&&manual.no_remote===true;
 return {schema:"SN-BDA-01.2",timestamp:new Date().toISOString(),editions,totals,coordinates:coord,checks,manual,verdict:technical&&functional?"CONFORME":technical?"PENDIENTE_ACEPTACION_MANUAL":"INCOMPLETO_O_NO_CONFORME"};
}
async function verify(load,available,manual){
 const editions=[],sets=new Map();
 for(const code of M.codes){
   if(!available.includes(code)){editions.push({code,exact:false,state:"no_importada"});continue}
   try{
     const v=await load(code),d=v.data;
     const gen=core.select(d,"GEN","1","1"),john=core.select(d,"JHN","3","16");
     const read=gen.some(g=>g.selected.some(i=>core.textOf(g.raw.items[i]).trim()));
     const jhn=john.some(g=>g.selected.some(i=>core.textOf(g.raw.items[i]).trim()));
     const search=core.search(d,"Dios","GEN",1).total>0;
     let special=true;
     if(code==="RVR1960"||code==="TLA")special=d.repeats===5;
     if(code==="DHH94I"||code==="DHHS94")special=d.stats.book_count===75&&core.select(d,"TOB","1").length>0;
     editions.push({code,exact:root.SNBDAHistoricalCheck(code,v),source_sha256:v.hash,index_origin:v.origin,stats:d.stats,read,search,john:jhn,special});sets.set(code,coordinates(v));
   }catch(e){editions.push({code,exact:false,state:"error_de_lectura_o_validacion"})}
 }
 return assess(editions,compareCoordinates(sets),manual);
}
root.SNBDAAcceptance={coordinates,compareCoordinates,assess,verify};
})(window);
