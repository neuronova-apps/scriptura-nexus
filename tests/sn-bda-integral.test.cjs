"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const Z=require("../biblioteca-documental/dispositivos/central/recuperacion-global.js"),C=require("../biblioteca-documental/interlineal/recuperacion-correcciones-central.js");
test("inventario incluye las once familias y 27 respaldos acumulativos; falla ante nuevos recursos",async()=>{
 const repo="neuronova-apps/scriptura-nexus-biblioteca-privada",head="a".repeat(40);
 const folders=[...Z.privateFamilies,"historia-fe/indices","interlineal/catalogo-0933","interlineal/candidato-0966","interlineal/correcciones",...C.revisions.map(x=>"interlineal/correcciones/"+x)];
 let unknown=false,missing=false;
 const transport=async(url,opts)=>{assert.equal(opts.method,"GET");assert.equal(opts.redirect,"error");let p=url.split("/repos/"+repo)[1];let data;
 if(!p)data={full_name:repo,private:true,visibility:"private",default_branch:"main"};
 else if(p==="/git/ref/heads/main")data={object:{sha:head}};
 else if(p==="/git/commits/"+head)data={tree:{sha:head}};
 else {assert.equal(p,"/git/trees/"+head+"?recursive=1");data={tree:[...folders.filter(x=>!missing||x!=="interlineal/correcciones/cor-05-1").map(path=>({path,type:"tree"})),{path:"README.md",type:"blob"},...folders.filter(x=>x!=="interlineal/correcciones").flatMap(x=>(["strong-es","diccionario-biblico","biblia-estudio","biblia-estudio-guzik","biblia-estudio-expositor"].includes(x)?["coleccion.bin"]:["manifest.json","parte-000.bin"]).map(f=>({path:x+"/"+f,type:"blob"}))),...(unknown?[{path:"nueva-obra",type:"tree"}]:[])]}}
 return {ok:true,json:async()=>data}};
 assert.equal(Z.privateFamilies.length,11);assert.equal(C.revisions.length,27);assert.equal(await Z.inventory("github_pat_test",C.revisions,()=>{},transport),head);
 unknown=true;await assert.rejects(Z.inventory("github_pat_test",C.revisions,()=>{},transport),/nueva-obra/);unknown=false;missing=true;await assert.rejects(Z.inventory("github_pat_test",C.revisions,()=>{},transport),/cor-05-1/);
});
test("las colecciones no se omiten por módulos ausentes",async()=>{
 await assert.rejects(Z.requiredActive(async()=>({active:false}),"obra"),/No hay respaldo activo/);
 const html=fs.readFileSync("biblioteca-documental/dispositivos/central/index.html","utf8");
 for(const p of ["guzik-paquete","guzik-privado","expositor-paquete","expositor-privado","recuperacion-correcciones-central","remoto-cor-sync01","recuperacion-cor13-r06-core"])assert.ok(html.includes(p+".js"),p);
 assert.equal(C.label("cor-05-3-3-2"),"COR-05.3.3.2");assert.equal(C.label("cor-13-r06"),"COR-13-R06");
});
test("cadena completa reutiliza registros locales y comprueba todos los padres",async()=>{
 const names=["SNBDA_COR0522","SNBDA_COR0523_ACT","SNBDA_COR0524_ACT","SNBDA_COR0532_ACT","SNBDA_COR05331_ACT","SNBDA_COR05332_ACT",...Array.from({length:7},(_,i)=>"SNBDA_COR06"+(i+1)),...Array.from({length:7},(_,i)=>"SNBDA_COR"+String(i+7).padStart(2,"0")),...Array.from({length:6},(_,i)=>"SNBDA_COR13_R0"+(i+1))];
 const read=[],D={SNBDA09Custody:{},SNBDA0963Store:{},SNBDA09IndexCache:{},SNBDA_COR_SYNC_REMOTE:{client:()=>{throw Error("descarga indebida")}}};
 names.forEach((name,i)=>{D[name]={ACTIVE:"+test"+i,readActive:async(k,c,T,...args)=>{if(i>0)assert.equal(args.at(-1).index,i-1);if(i>=4)assert.equal(args.at(-2).index,2);read.push(i);return {index:i}}}});
 const result=await C.chain(D,{key:1,o:{m:{id:"test"}}},"",()=>{},()=>{});
 assert.equal(result.verified,27);assert.equal(result.last,"COR-13-R06");assert.equal(read.length,26);
 delete D.SNBDA_COR13_R06;await assert.rejects(C.chain(D,{key:1,o:{m:{id:"test"}}},"",()=>{},()=>{}),/Validador ausente/);
});

test("los scripts reales necesarios cargan en orden sin errores",()=>{
 const vm=require("node:vm"),path=require("node:path"),base="biblioteca-documental/dispositivos/central",html=fs.readFileSync(base+"/index.html","utf8");
 const ctx={crypto:require("node:crypto").webcrypto,TextEncoder,TextDecoder,Uint8Array,ArrayBuffer,Blob,URL,URLSearchParams,atob,btoa,fetch:()=>{throw Error("red prohibida")},console};ctx.window=ctx;vm.createContext(ctx);
 for(const m of html.matchAll(/<script src="([^"?]+)[^"]*"/g)){const p=path.resolve(base,m[1]);const baseName=path.basename(p);if(baseName==="app.js"||baseName==="navegacion-lateral.js")continue;vm.runInContext(fs.readFileSync(p,"utf8"),ctx,{filename:p})}
 assert.equal(typeof ctx.SNBDAAllCorrections.restore,"function");assert.equal(typeof ctx.SNBDA_COR13_R06.readActive,"function");assert.equal(typeof ctx.SNGuzikPackage.open,"function");assert.equal(typeof ctx.SNExpositorPackage.open,"function");assert.equal(typeof ctx.SNTO08Pilot.recoverLatest,"function");
});
