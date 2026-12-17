"use strict";
(function(root){
const enc=new TextEncoder(),id=r=>[r.file,r.start,r.end].join(":"),sha=(P,x)=>P.sha(enc.encode(JSON.stringify(x)));
const layers=[
["COR-03.2.1-coordinate-overlay-v1","SN-BDA-09-COR-03.2.1-COORDINATE-OVERLAY-1","2145c3e5487ef3cc33df7be3e037233e6fdb21aecf6038243ff60a8cfd88fbee",10,175],
["COR-03.2.2-coordinate-overlay-v1","SN-BDA-09-COR-03.2.2-COORDINATE-OVERLAY-1","7cd2ee80b6a658141d1f91756e2ece0dfadfb8e078311b4b98a3ca801ef6e8f2",1,11],
["COR-03.2.3-coordinate-overlay-v1","SN-BDA-09-COR-03.2.3-COORDINATE-OVERLAY-1","bccd86bcf1dd7e7ddf8548b9f69ae430431ecbccb58a4acdb7de216c26425457",0,0],
["COR-03.2.3-R01-coordinate-overlay-v1","SN-BDA-09-COR-03.2.3-R01-COORDINATE-OVERLAY-1","5904709b6c20ad97f5b2bd5107490fccb14473652df4500e1d5bc6665576b5a3",7,91]];
async function open(key,o,rows,P,C){
 const baseBinding=o.m.id+"|09.3-index-3",baseSha256=await sha(P,rows),entries=[],hashes=[],seen=new Set(),old=new Map(rows.map(r=>[id(r),r])),covered=new Set(rows.flatMap(r=>r.coords));
 if(baseSha256!=="685c19f64eaf1409de61fdcd9d427a41a309993d259ac57026d83943a62e1e28"||rows.reduce((s,r)=>s+r.groups,0)!==677840||covered.size!==31005||rows.filter(r=>!r.coords.length).length!==244)throw Error("Catálogo histórico distinto del aceptado.");
 for(const [suffix,schema,hash,count,markers] of layers){const binding=o.m.id+"|"+suffix,b=await C.read(binding);if(!b)throw Error("Falta "+suffix+" en este navegador.");const v=await C.unseal(key,binding,b);
 if(await sha(P,v)!==hash||v.schema!==schema||v.collection!==o.m.id||v.baseBinding!==baseBinding||v.baseSha256!==baseSha256||v.referenceSha256!=="19847fdb64e0c2b2b659802e910a6ba3c8b9c017115d2e94ea4369d2b3e2bef6"||v.entries.length!==count||v.entries.reduce((s,e)=>s+e.groups,0)!==markers)throw Error("Huella o contenido incompatible: "+suffix);
 for(const e of v.entries){const k=id(e),r=old.get(k);if(!r||r.coords.length||seen.has(k)||r.groups!==e.groups||e.originalSha256!==o.m.files[e.file]?.sha256||e.markerLocations.length!==e.groups||e.previousCoordinates.length)throw Error("Asociación incompatible: "+k);
 if(suffix.includes("R01")){const all=[...e.existingMarkerNumbers,...e.candidateMarkerNumbers].sort((a,b)=>a-b);if(!covered.has(e.coordinate)||all.some((n,i)=>n!==i+1)||e.candidateMarkerNumbers.length!==e.groups||!e.documentOrderPreserved)throw Error("Complemento incompatible.");}else{if(covered.has(e.coordinate))throw Error("Coordenada repetida.");covered.add(e.coordinate);}
 seen.add(k);entries.push(e)}hashes.push(hash);}
 if(entries.length!==18||covered.size!==31016)throw Error("Cobertura acumulada incompatible.");
 const map=new Map(entries.map(e=>[id(e),e])),effective=rows.map(r=>map.has(id(r))?{...r,coords:[map.get(id(r)).coordinate],historicalCoords:r.coords,cor032:map.get(id(r)),state:"cor032-verified-coordinate"}:r);
 const reserves=effective.filter(r=>!r.coords.length);
 if(reserves.length!==226||reserves.reduce((s,r)=>s+r.groups,0)!==2905||effective.reduce((s,r)=>s+r.groups,0)!==677840)throw Error("No se conservan las reservas.");
 return {baseSha256,hashes,entries,effective};
}
function classify(n){
 const t=String(n.text||"").trim(),plain=!n.sub?.length&&!n.sup?.length;
 if(n.role==="original-script-candidate")return "forma-original-sin-marcador";
 if(plain&&/^[HG][1-9]\d{0,3}$/.test(t))return "codigo-explicito-sin-marcador";
 if(plain&&/^\d+$/.test(t))return "numero-sin-funcion-confirmada";
 if(plain&&/^\d{1,2}\.\d{1,3}$/.test(t))return "referencia-decimal-posible";
 if(n.lang==="x-tl"&&/\p{Script=Latin}/u.test(t))return "transliteracion-posible";
 return "campo-linguistico-sin-funcion-confirmada";
}
root.SNBDA_COR032={open,id,sha,classify};
})(globalThis);