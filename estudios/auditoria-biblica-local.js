"use strict";
(function(root){
 const labels = s => {const m=String(s).match(/^(\d+)[a-z]?(?:[-–](\d+)[a-z]?)?$/i);if(!m)return [];const a=+m[1],b=+(m[2]||m[1]);return a>0&&b>=a&&b-a<=200?Array.from({length:b-a+1},(_,i)=>a+i):[]};
 // Audit only numerical coordinates and availability; never persist or export Bible text.
 function coverage(reader,data,manifest){
  const cache=new Map(),studies=[];
  for(const study of manifest.studies){
   const r={id:study.id,analyzed:0,covered:0,contextual:0,contextCovered:0,chapters:0,chaptersRead:0,chapterCoordinates:0,chapterCovered:0,missing:[],chapterDifferences:[]};
   for(const [book,ch,nums,extra,last] of study.chapters){
    const key=book+":"+ch;
    let c=cache.get(key);
    if(!c){
     const found=new Set();let readable=false;
     try{for(const g of reader.passage(data,book,ch,""))for(const row of g.rows)for(const lab of row.labels)labels(lab).forEach(x=>found.add(x));readable=found.size>0}catch{}
     c={found,readable};cache.set(key,c);
    }
    const found=new Set(c.found);
    // If the full chapter fails (e.g. empty verse), isolate rather than discard all sound verses.
    if(!c.readable)for(let n=1;n<=last;n++)try{reader.passage(data,book,ch,String(n));found.add(n)}catch{}
    const missing=nums.filter(n=>!found.has(n)),contextMissing=extra.filter(n=>!found.has(n));
    const absent=Array.from({length:last},(_,j)=>j+1).filter(n=>!found.has(n));
    const outside=[...found].filter(n=>n>last);
    r.analyzed+=nums.length;r.covered+=nums.length-missing.length;r.contextual+=extra.length;r.contextCovered+=extra.length-contextMissing.length;r.chapters++;r.chaptersRead+=c.readable?1:0;r.chapterCoordinates+=last;r.chapterCovered+=last-absent.length;
    if(missing.length||contextMissing.length)r.missing.push({book,chapter:ch,analyzed:missing,contextual:contextMissing});
    if(absent.length||outside.length||!c.readable)r.chapterDifferences.push({book,chapter:ch,absent,additional:outside,readable:c.readable});
   }
   studies.push(r);
  }
  const totals={};for(const k of ["analyzed","covered","contextual","contextCovered","chapters","chaptersRead","chapterCoordinates","chapterCovered"])totals[k]=studies.reduce((sum,s)=>sum+s[k],0);
  return {totals,studies};
 }
 root.SNResearchAudit={coverage};
 if(!root.document)return;
 const doc=root.document,btn=doc.querySelector("#run-audit"),out=doc.querySelector("#result"),status=doc.querySelector("#status");
 let report=[];
 btn.addEventListener("click",async()=>{
  btn.disabled=true;report=[];out.textContent="";status.textContent="Cargando inventario…";
  let reader;
  try{
   const response=await fetch("auditoria-biblica-coordenadas.json",{cache:"no-store"});if(!response.ok)throw Error("No se pudo cargar el inventario");
   const manifest=await response.json();
   reader=root.SNResearchBible.createReader({vault:root.SNPBibleVault("biblioteca-local"),session:root.SNBDASession,model:root.SNBDA,core:root.SNPBibleCore});
   const codes=root.SNResearchBible.codes.filter(c=>c!=="RV1909");
   for(const code of codes){
    status.textContent="Verificando "+code+" ("+(report.length+1)+"/"+codes.length+")";
    try{const data=await reader.load(code);report.push({edition:code,...coverage(reader,data,manifest)})}
    catch{report.push({edition:code,error:"Edición o acceso local no disponible; no verificada"})}
    out.textContent=JSON.stringify(report,null,2);
    await new Promise(resolve=>setTimeout(resolve,0));
   }
   status.textContent="Auditoría finalizada. Las diferencias de numeración requieren cotejo editorial; los datos no contienen textos bíblicos.";
  }catch(e){status.textContent="No se pudo realizar la auditoría. Comprueba el acceso local y el inventario."}
  finally{reader?.clear();btn.disabled=false}
 });
})(typeof window!=="undefined"?window:globalThis);
