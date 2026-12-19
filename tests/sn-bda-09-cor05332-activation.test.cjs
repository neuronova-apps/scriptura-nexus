"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),crypto=require("node:crypto"),fs=require("node:fs"),path=require("node:path");
const dir=fs.existsSync(path.join(__dirname,"activacion-cor05332-core.js"))?__dirname:path.join(__dirname,"../biblioteca-documental/interlineal");
const A=require(path.join(dir,"activacion-cor05332-core.js")),G=require(path.join(dir,"recuperacion-cor0533-core.js")),P={sha:b=>crypto.createHash("sha256").update(b).digest("hex")};
test("Cotejo ajeno rechazado",async()=>assert.rejects(A.build(P,{reportSha256:"0"}),/Informe privado distinto/));
test("Aplicación incremental conserva documentos y reservas; rechaza duplicados y destinos alterados",async()=>{
 const g={marker:1,markerNode:2,language:"he",fields:[{kind:"surface",text:"אב"}],correction:{complements:[{kind:"surfaceTranslit",value:"av"}],reservation:{missing:["morph","strong"]}}},r={file:1,start:0,end:0,coords:["GEN.1.1"]},e={block:"1:0:0",coordinates:r.coords,marker:1,markerNode:2,language:"he",stateSha256:await A.sha(P,G.state(g)),decision:{value:"N",sources:[]}},layer={byParagraph:new Map([["1:0",[e]]])},v={items:[g]},p={ordinal:0};
 const out=await A.apply(P,r,p,v,layer);assert.deepEqual(out.items[0].fields,g.fields);assert.equal(g.correction.complements.length,1);assert.equal(out.items[0].correction.complements.length,2);assert.deepEqual(out.items[0].correction.reservation.missing,["strong"]);assert.equal(out.items[0].correction.complements[1].value,"N");
 await assert.rejects(A.apply(P,r,p,out,layer),/Marcador modificado/);await assert.rejects(A.apply(P,{...r,coords:["GEN.1.2"]},p,v,layer),/Marcador modificado/);assert.equal(await A.apply(P,r,p,v,null),v);
});
test("Respaldo cifrado y lectura incremental conectados",()=>{
 const app=fs.readFileSync(path.join(dir,"activacion-cor05332-app.js"),"utf8"),reader=fs.readFileSync(path.join(dir,"consulta-cor016-app.js"),"utf8");
 assert.ok(app.indexOf("verified=await preflight")<app.indexOf("remote.publish"));assert.match(app,/T\.seal\(c\.key,c\.o\.m\.id\+CURRENT\.ACTIVE,cert\)/);assert.match(reader,/SNBDA_COR05332_ACT\.apply/);
});
