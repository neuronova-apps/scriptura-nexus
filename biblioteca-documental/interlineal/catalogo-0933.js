"use strict";
(function(root){
 const B=typeof module==="object"&&module.exports?require("./catalogo-0932.js"):root.SNBDA09Catalog;
 const VERSION="09.3-index-3",BASE=B.VERSION;
 const parts=c=>/^([A-Z0-9]{3})\.(\d+)\.(\d+)$/.exec(c);
 const aliases="Gn Ex Lv Nm Dt Jos Jue Rt 1S 2S 1R 2R 1Cr 2Cr Esd Neh Est Job Sal Pr Ec Cnt Is Jer Lm Ez Dn Os Jl Am Abd Jon Mi Nah Hab Sof Hag Zac Mal Mt Mr Lc Jn Hch Ro 1Co 2Co Gá Ef Fil Col 1Ts 2Ts 1Ti 2Ti Tit Flm He Stg 1P 2P 1Jn 2Jn 3Jn Jud Ap".split(" ");
 const codes="GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV".split(" ");
 const alias=new Map(aliases.map((a,i)=>[B.norm(a),codes[i]]));
 function sequence(ref){const list=[...ref.coords],pos=new Map(list.map((c,i)=>[c,i]));return {list,pos}}
 function exact(r){return r.state==="normalized-text-and-label"&&r.coords.length===1}
 function support(block,coord,ref){
  const p=parts(coord);if(!p)return null;const label=block.label,k=B.norm(block.text);
  if(!k)return null;
  const candidates=(ref.byCoordinate.get(coord)||[]).filter(v=>v.labels.length===1);
  if(!candidates.length)return null;
  const global=new Set((ref.texts.get(k)||[]).flatMap(v=>v.labels.map(l=>v.chapter+"."+l)));
  const uniqueExact=global.size===1&&global.has(coord);
  if(!label){return uniqueExact&&k.length>=12?{similarity:1,method:"unique-exact-unlabeled"}:null}
  if(!/^\d+$/.test(label.verseRaw)||Number(label.verseRaw)!==Number(p[3]))return null;
  if(label.chapterRaw&&Number(label.chapterRaw)!==Number(p[2]))return null;
  if(label.bookRaw&&alias.get(B.norm(label.bookRaw))!==p[1])return null;
  if(global.size&&!global.has(coord))return null;
  const score=Math.max(...candidates.map(v=>B.similarity(k,v.key)));
  if(uniqueExact&&k.length>=8)return {similarity:1,method:"unique-exact-label"};
  if(k.length<12||score<.90)return null;
  return {similarity:Math.round(score*1000)/1000,method:"explicit-label-text"};
 }
 function contiguous(list){
  for(let i=1;i<list.length;i++){const a=parts(list[i-1]),z=parts(list[i]);if(!a||!z||a[1]!==z[1])return false;
   if(a[2]===z[2]){if(Number(z[3])!==Number(a[3])+1)return false}
   else if(Number(z[2])!==Number(a[2])+1||Number(z[3])!==1)return false;
  }return true
 }
 function extend(blocks,rows,ref){
  const {list,pos}=sequence(ref),out=rows.map(r=>({...r}));let left=-1;
  for(let right=0;right<rows.length;right++){
   if(!exact(rows[right]))continue;
   if(left>=0&&right-left>=2&&right-left<=24){
    const a=pos.get(rows[left].coords[0]),z=pos.get(rows[right].coords[0]);
    if(Number.isInteger(a)&&Number.isInteger(z)&&z-a===right-left&&contiguous(list.slice(a,z+1))){
     let valid=true;const add=[];
     for(let j=left+1;j<right;j++){const coord=list[a+j-left],r=rows[j];
      if(r.coords.length){if(r.coords.length!==1||r.coords[0]!==coord){valid=false;break}continue}
      const s=support(blocks[j],coord,ref);if(!s){valid=false;break}
      add.push({j,coord,...s})
     }
     if(valid)for(const s of add){const r=out[s.j];r.previousState=r.state;r.state="boundary-label-text";r.coords=[s.coord];r.evidence={left:rows[left].coords[0],right:rows[right].coords[0],similarity:s.similarity,method:s.method}}
    }
   }
   left=right;
  }
  return out;
 }
 function refine(parsed,previous,ref,file){
  const blocks=B.blocks(parsed),fresh=B.scan(parsed,ref,file);
  if(JSON.stringify(fresh)!==JSON.stringify(previous))throw Error("El índice anterior no coincide con el original "+(file+1)+". No se modificó el catálogo.");
  return extend(blocks,fresh,ref);
 }
 function scan(parsed,ref,file){return extend(B.blocks(parsed),B.scan(parsed,ref,file),ref)}
 function audit(rows,ref,files){
  const a=B.audit(rows,ref,files);a.version=VERSION;
  a.boundary=rows.filter(r=>r.state==="boundary-label-text").map(r=>({file:r.file,start:r.start,end:r.end,coordinate:r.coords[0],previousState:r.previousState,evidence:r.evidence}));
  return a
 }
 const api={...B,VERSION,BASE,support,extend,refine,scan,audit};if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA09Final=api;
})(globalThis);
