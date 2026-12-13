"use strict";
// Auditoría privada, sin red ni escritura en el árbol de paquetes.
// Ejecutar con Node 22 desde el repositorio, pasando ruta SN-TO-03 y
// un archivo de salida fuera del repositorio y fuera del corpus.
const fs=require("node:fs"),path=require("node:path"),zlib=require("node:zlib");
const M=require("../biblioteca-documental/textos-originales/lector.js");
const L=require("../biblioteca-documental/textos-originales/linguistica.js");
const A=require("../biblioteca-documental/textos-originales/verificacion.js");
const isInside=(root,target)=>{const rel=path.relative(root,target);return rel===""||(!rel.startsWith(".."+path.sep)&&rel!==".."&&!path.isAbsolute(rel))};
async function main(){
 if(process.argv.length!==4)throw Error("Uso: node scripts/sn-to-07-audit-local.cjs <SN-TO-03> <informe-json-fuera-del-repo>");
 const root=fs.realpathSync(process.argv[2]),out=path.resolve(process.argv[3]),repo=fs.realpathSync(path.join(__dirname,".."));
 const dest=path.join(fs.realpathSync(path.dirname(out)),path.basename(out));
 if(isInside(root,dest)||isInside(repo,dest))throw Error("La salida debe estar fuera del corpus y del repositorio");
 const inventory=new Map();
 for(const ed of M.editions)for(const b of ed.books){
  const rel=ed.dir+"/"+b+".json",p=path.join(root,rel+".gz");
  if(!fs.existsSync(p))continue;
  const real=fs.realpathSync(p);if(!isInside(root,real))throw Error("Paquete fuera del corpus");
  inventory.set(rel,real);
 }
 const reader={list:()=>[...inventory.keys()].map(p=>({path:p+".gz"})),json:async p=>{
  if(!inventory.has(p))throw Error("Paquete ausente");
  return JSON.parse(zlib.gunzipSync(fs.readFileSync(inventory.get(p))).toString("utf8"));
 }};
 const report=await A.audit(reader,M,L,()=>{},(n,total,id,book)=>{if(n%20===0||n===total)process.stderr.write(n+"/"+total+" "+id+" "+book+"\n")});
 const baseline={TAHOT:36,HEB_OT_PLUS:1,GRK_OT_PLUS:99,TAGNT:2117,GRK_NT_WH_PLUS:830};
 const regressions=report.editions.filter(e=>e.unresolvedVerses>baseline[e.id]).map(e=>e.id);
 const summary=report.editions.map(e=>({id:e.id,books:e.books,coordinates:e.coordinates,omissions:e.omissions,unresolved:e.unresolvedVerses,visible:e.visibleAnnotationVerses,conflicts:e.annotationConflicts,conform:e.conform}));
 const result={...report,scope:"auditoría de paquetes locales gzip; no certifica huellas, cifrado, navegador ni recuperación",baseline,regressions,summary};
 fs.writeFileSync(dest,JSON.stringify(result,null,2),{flag:"wx",encoding:"utf8",mode:0o600});
 console.log(JSON.stringify({summary,regressions,conform:report.conform},null,2));
 if(!report.conform||regressions.length)process.exitCode=2;
}
main().catch(()=>{console.error("Auditoría no completada. Comprueba las rutas y que la salida no exista; no se han exportado textos.");process.exitCode=1});
