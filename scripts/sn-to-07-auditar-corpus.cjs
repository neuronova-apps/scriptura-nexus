"use strict";
// Local-only full corpus audit. Never writes or uploads source content.
const fs=require("node:fs"),path=require("node:path"),zlib=require("node:zlib"),crypto=require("node:crypto");
const M=require("../biblioteca-documental/textos-originales/lector.js");
const L=require("../biblioteca-documental/textos-originales/linguistica.js");
const A=require("../biblioteca-documental/textos-originales/verificacion.js");
async function main(){
 const root=process.argv[2],out=process.argv[3];
 if(!root||!out)throw Error("Uso: node scripts/sn-to-07-auditar-corpus.cjs <directorio SN-TO-03> <informe.json fuera del repositorio>");
 const source=fs.realpathSync(root),dest=path.resolve(out),repo=path.resolve(__dirname,"..");
 const inside=(parent,p)=>p===parent||p.startsWith(parent+path.sep);
 if(inside(repo,dest)||inside(source,dest))throw Error("El informe debe quedar fuera del repositorio y del directorio de fuentes");
 if(fs.existsSync(dest))throw Error("El informe ya existe; no se sobrescribe");
 const files=M.editions.flatMap(e=>e.books.map(b=>e.dir+"/"+b+".json.gz"));
 const hashes=new Map();
 for(const name of files){const p=path.resolve(source,name);if(!inside(source,p))throw Error("Ruta fuera de fuentes");hashes.set(name,crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex"))}
 const reader={list:()=>files.map(p=>({path:p})),json:async p=>{
  const name=p+".gz";if(!hashes.has(name))throw Error("Recurso no autorizado");
  const buf=fs.readFileSync(path.join(source,name));
  if(crypto.createHash("sha256").update(buf).digest("hex")!==hashes.get(name))throw Error("Fuente modificada durante la auditoría");
  return JSON.parse(zlib.gunzipSync(buf).toString("utf8"));
 }};
 const report=await A.audit(reader,M,L,()=>{},(n,total,id,book)=>process.stderr.write(n+"/"+total+" "+id+" "+book+"\n"));
 for(const [name,sha] of hashes)if(crypto.createHash("sha256").update(fs.readFileSync(path.join(source,name))).digest("hex")!==sha)throw Error("Fuente modificada durante la auditoría");
 report.localCorpus={checkedBookPackages:hashes.size,unchangedDuringAudit:true,scope:"Paquetes locales originales; no acredita recuperación de navegador ni cifrado. Huellas comparadas antes/después, no sustituyen el manifiesto SN-TO-03."};
 fs.writeFileSync(dest,JSON.stringify(report,null,2),{flag:"wx"});
 console.log(JSON.stringify({schema:report.schema,conform:report.conform,totals:report.totals,editions:report.editions.map(e=>({id:e.id,unresolvedVerses:e.unresolvedVerses,visibleAnnotationVerses:e.visibleAnnotationVerses,omissions:e.omissions,annotationConflicts:e.annotationConflicts,conform:e.conform}))},null,2));
 if(!report.conform)process.exitCode=2;
}
main().catch(e=>{console.error("Auditoría no completada:",e.message);process.exitCode=1});
