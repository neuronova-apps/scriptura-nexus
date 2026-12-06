"use strict";
(function(root){
 const fields="document_id,version_id,stage,source_sha256,previous_reference_sha256,manifest,candidate_count,evaluations,state,active,production_authorized,created_at";
 const names={C:"Referencias",D:"Coordenadas",E:"Revisión"};
 const check=(x,m)=>{if(!x)throw Error(m)};
 const hex64=/^[a-f0-9]{64}$/;
 const editionCodes=["LBLA","NBLA","RVR1960","RVC","RVA2015","NVI","NTV","TLA","DHH94I","DHHS94"];
 function bytesFromHex(x){
   check(typeof x==="string"&&x.startsWith("\\x")&&x.length>=6&&x.length<=16777218&&/^[a-fA-F0-9]+$/.test(x.slice(2))&&x.length%2===0,"Formato binario incompatible.");
   const a=new Uint8Array((x.length-2)/2);
   for(let i=0;i<a.length;i++)a[i]=parseInt(x.slice(2+2*i,4+2*i),16);
   return a;
 }
 function base64(a){let s="";for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)}
 async function verify(row,cryptoImpl=root.crypto){
   const m=row.manifest;
   check(["D4B","D5R"].includes(row.stage)&&row.state==="conserved_experimental"&&row.active===false&&row.production_authorized===false&&Number.isInteger(row.candidate_count)&&row.candidate_count>0&&row.candidate_count<=20000&&row.evaluations===row.candidate_count*10,"Estado de versión incompatible.");
   check(m?.schema==="snp-private-pilot-version-manifest-v1"&&m.source_sha256===row.source_sha256&&hex64.test(row.source_sha256)&&m.version_id===row.version_id&&m.active===false&&m.production_authorized===false&&m.input_mode==="pinned_private_indices"&&m.previous_reference_sha256===row.previous_reference_sha256&&Array.isArray(m.edition_snapshot)&&m.edition_snapshot.length===10&&editionCodes.every((e,i)=>m.edition_snapshot[i].edition===e&&hex64.test(m.edition_snapshot[i].sha256)),"Manifiesto incompatible.");
   check(row.stage==="D4B"?row.previous_reference_sha256===null:hex64.test(row.previous_reference_sha256),"Procedencia incompatible.");
   const products={};
   for(const key of Object.keys(names)){
     const a=bytesFromHex(row[key.toLowerCase()+"_payload"]),p=m.products?.[key];
     check(p&&a.length===p.size_bytes&&a[0]===31&&a[1]===139&&hex64.test(p.sha256),"Tamaño o formato incompatible.");
     const h=Array.from(new Uint8Array(await cryptoImpl.subtle.digest("SHA-256",a)),x=>x.toString(16).padStart(2,"0")).join("");
     check(h===p.sha256,"Huella SHA-256 no coincidente.");
     products[key]={sha256:h,size_bytes:a.length,encoding:"base64-gzip",content:base64(a)};
   }
   check(products.E.sha256===row.version_id,"Identidad de versión incompatible.");
   return {schema:"snp-conserved-pilot-export-v1",stage:row.stage,source_sha256:row.source_sha256,version_id:row.version_id,candidate_count:row.candidate_count,evaluations:row.evaluations,state:row.state,manifest:m,products,active:false,production_authorized:false};
 }
 function mount(client){
   const by=id=>document.getElementById(id),load=by("pilotVersionsLoad"),download=by("pilotVersionsDownload"),status=by("pilotVersionsStatus"),rows=by("pilotVersionsRows"),detail=by("pilotVersionsDetail");
   let user=null,generation=0,busy=false,verified=null;
   function sync(){load.disabled=!user||busy;download.disabled=!user||busy||!verified}
   function setUser(next){
     if(user?.id!==next?.id){generation++;busy=false;verified=null;rows.replaceChildren();detail.replaceChildren();status.textContent=next?"Consulta tus versiones conservadas.":"Inicia sesión para consultar tus versiones."}
     user=next||null;sync();
   }
   async function operation(fn){if(!user||busy)return;const g=++generation,id=user.id;busy=true;verified=null;detail.replaceChildren();sync();
     const current=()=>g===generation&&user?.id===id;
     try{await fn(current)}catch(e){if(current())status.textContent=e instanceof Error?e.message:"No se pudo verificar la consulta."}
     finally{if(current()){busy=false;sync()}}
   }
   async function select(row){
     await operation(async current=>{
       status.textContent="Verificando los tres productos conservados…";
       const {data,error}=await client.from("snp_pilot_versions").select(fields+",c_payload,d_payload,e_payload").eq("document_id",row.document_id).eq("version_id",row.version_id).single();
       if(error||!data)throw Error("No se pudo recuperar la versión privada.");
       const result=await verify(data);
       if(result.stage==="D5R"){
         const {data:prior,error:priorError}=await client.from("snp_pilot_versions").select("manifest").eq("document_id",row.document_id).eq("stage","D4B").single();
         check(!priorError&&prior?.manifest?.products?.C?.sha256===result.manifest.previous_reference_sha256,"No se confirmó la versión anterior.");
       }
       if(!current())return;
       verified=result;const p=document.createElement("p");p.textContent=row.stage+" · "+result.candidate_count+" menciones · "+result.evaluations+" evaluaciones · 3/3 productos íntegros · conservada, no activa.";detail.append(p);
       for(const k of Object.keys(names)){const line=document.createElement("p");line.textContent=names[k]+": "+result.products[k].size_bytes+" bytes · SHA-256 "+result.products[k].sha256;detail.append(line)}
       status.textContent="Versión verificada. Puedes exportar sus tres productos y el manifiesto.";
     });
   }
   async function list(){await operation(async current=>{
     rows.replaceChildren();status.textContent="Consultando versiones privadas…";
     const {data,error}=await client.from("snp_pilot_versions").select(fields).order("document_id").order("stage");
     if(error)throw Error("No se pudo consultar el registro privado.");
     const {data:docs,error:docError}=await client.from("snp_documents").select("id,original_name");
     if(docError)throw Error("No se pudieron identificar los maestros.");
     if(!current())return;
     const byId=new Map((docs||[]).map(x=>[x.id,x.original_name]));
     for(const row of data||[]){const box=document.createElement("div"),p=document.createElement("p"),button=document.createElement("button");p.textContent=(byId.get(row.document_id)||"Documento")+" · "+row.stage+" · "+row.candidate_count+" menciones · conservada (no activa)";button.type="button";button.className="signout-button";button.textContent="Verificar y consultar";button.addEventListener("click",()=>select(row));box.append(p,button);rows.append(box)}
     status.textContent=(data||[]).length+" versiones conservadas. Selecciona una para verificarla.";
   })}
   load.addEventListener("click",list);
   download.addEventListener("click",()=>{if(!user||busy||!verified)return;const url=URL.createObjectURL(new Blob([JSON.stringify(verified,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="SN_version_"+verified.stage+"_"+verified.version_id.slice(0,12)+".json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)});
   sync();return{setUser};
 }
 root.mountSNPPilotVersions=mount;
 root.verifySNPConservedVersion=verify;
 if(typeof module!=="undefined"&&module.exports)module.exports={verify,bytesFromHex};
})(typeof window!=="undefined"?window:globalThis);
