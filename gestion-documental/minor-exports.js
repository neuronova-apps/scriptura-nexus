"use strict";
(function(root){
 const TABLE="snp_w33f44_owner_exports";
 const CANDIDATES=Object.freeze({"OSEAS":1112,"JOEL":1238,"AMOS":862,"ABDIAS":291,"JONAS":378,"MIQUEAS":626,"NAHUM":696,"HABACUC":778,"SOFONIAS":815,"HAGEO":727,"ZACARIAS":1581,"MALAQUIAS":983,"PROFETAS_MENORES":914});
 const STAGES=Object.freeze({"OSEAS":"432","JOEL":"432","AMOS":"432","ABDIAS":"433","JONAS":"433","MIQUEAS":"433","NAHUM":"434","HABACUC":"434","SOFONIAS":"434","HAGEO":"435","ZACARIAS":"435","MALAQUIAS":"435","PROFETAS_MENORES":"436"});
 const LABELS=Object.freeze({"OSEAS":"Oseas","JOEL":"Joel","AMOS":"Amós","ABDIAS":"Abdías","JONAS":"Jonás","MIQUEAS":"Miqueas","NAHUM":"Nahúm","HABACUC":"Habacuc","SOFONIAS":"Sofonías","HAGEO":"Hageo","ZACARIAS":"Zacarías","MALAQUIAS":"Malaquías","PROFETAS_MENORES":"Profetas menores (transversal)"});
 const HEX=/^[a-f0-9]{64}$/i;
 function decodeBytea(value){
  if(value instanceof Uint8Array)return new Uint8Array(value);
  if(value instanceof ArrayBuffer)return new Uint8Array(value);
  if(typeof value!=="string")throw new Error("El campo export_bytes no tiene formato bytea.");
  let hex=value;
  if(hex.startsWith("\\\\x"))hex=hex.slice(3);
  else if(hex.startsWith("\\x"))hex=hex.slice(2);
  if(!hex.length||hex.length%2!==0||!/^[a-f0-9]+$/i.test(hex))throw new Error("El bytea recuperado no contiene hexadecimal válido.");
  const bytes=new Uint8Array(hex.length/2);
  for(let i=0;i<bytes.length;i++)bytes[i]=parseInt(hex.slice(i*2,i*2+2),16);
  return bytes;
 }
 async function verifyExportBytes(value,metadata,cryptoImpl=root.crypto){
  if(!metadata||!HEX.test(metadata.export_sha256))throw new Error("La huella registrada no es válida.");
  const bytes=decodeBytea(value);
  if(bytes.byteLength!==metadata.size_bytes)throw new Error("El tamaño del original recuperado no coincide.");
  if(!cryptoImpl?.subtle)throw new Error("No está disponible la verificación criptográfica del navegador.");
  const digest=await cryptoImpl.subtle.digest("SHA-256",bytes);
  const actual=Array.from(new Uint8Array(digest)).map(b=>b.toString(16).padStart(2,"0")).join("");
  if(actual!==metadata.export_sha256.toLowerCase())throw new Error("La huella SHA-256 del original recuperado no coincide.");
  let documentData;
  try{documentData=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));}
  catch(_){throw new Error("El original recuperado no es un JSON UTF-8 válido.");}
  const manifest=documentData.manifest||{};
  if(documentData.schema!=="snp-w33f"+STAGES[metadata.identity]+"-private-result-v1"||
     documentData.identity!==metadata.identity||
     documentData.evaluations!==metadata.evaluations||
     documentData.approved!==false||documentData.active!==false||documentData.production_authorized!==false||
     documentData.production_writes!==0||documentData.real_coordinate_reprocessing!==true||
     documentData.source?.candidate_count!==metadata.candidate_count||
     documentData.source?.source_sha256!==metadata.source_sha256||
     documentData.source?.structure_sha256!==metadata.structure_sha256||
     documentData.source?.reference_sha256!==metadata.reference_sha256||
     manifest.schema!=="snp-minor-prophets-sharded-manifest-v1"||manifest.identity!==metadata.identity||manifest.version_id!==metadata.version_id||
     manifest.source_sha256!==metadata.source_sha256||
     manifest.structure_sha256!==metadata.structure_sha256||
     manifest.reference_sha256!==metadata.reference_sha256||
     manifest.candidate_count!==metadata.candidate_count||
     manifest.evaluations!==metadata.evaluations||
     manifest.active!==false||manifest.production_authorized!==false||
     Object.keys(manifest.products||{}).length!==22||
     metadata.product_count!==22){
    throw new Error("El contenido recuperado no coincide con el manifiesto privado conservado.");
  }
  return {bytes,document:documentData,sha256:actual};
 }
 function validMetadata(row){
  const n=CANDIDATES[row.identity];
  return !!n&&row.file_name==="SN_"+row.identity+"_W33F"+STAGES[row.identity]+"_privado.json"&&
   HEX.test(row.version_id||"")&&HEX.test(row.source_sha256||"")&&
   HEX.test(row.structure_sha256||"")&&HEX.test(row.reference_sha256||"")&&
   HEX.test(row.export_sha256||"")&&Number.isInteger(row.size_bytes)&&row.size_bytes>0&&
   row.candidate_count===n&&row.evaluations===n*10&&row.product_count===22&&
   row.state==="conserved_experimental"&&row.approved===false&&row.active===false&&row.production_authorized===false;
 }
 function mount(client){
  const by=id=>root.document.getElementById(id);
  const refreshButton=by("minorExportsRefresh"),status=by("minorExportsStatus"),tbody=by("minorExportsRows");
  let user=null,generation=0,busy=false,records=[];
  const isCurrent=(g,id)=>g===generation&&user?.id===id;
  function sync(){
   refreshButton.disabled=!user||busy;
   tbody.querySelectorAll("button[data-minor-export]").forEach(b=>{b.disabled=!user||busy;});
  }
  function empty(message){
   tbody.replaceChildren();
   const tr=root.document.createElement("tr"),td=root.document.createElement("td");
   td.className="document-empty";td.colSpan=5;td.textContent=message;tr.appendChild(td);tbody.appendChild(tr);
  }
  function render(){
   tbody.replaceChildren();
   if(!records.length){empty("No hay exportaciones de profetas menores conservadas para esta cuenta.");sync();return;}
   for(const record of records){
    const tr=root.document.createElement("tr");
    const name=root.document.createElement("td");name.textContent=LABELS[record.identity]||record.identity;
    const mentions=root.document.createElement("td");mentions.textContent=record.candidate_count.toLocaleString("es-PE");
    const evaluations=root.document.createElement("td");evaluations.textContent=record.evaluations.toLocaleString("es-PE");
    const state=root.document.createElement("td");state.className="document-status";state.textContent="Conservado · inactivo";
    const action=root.document.createElement("td");
    const button=root.document.createElement("button");button.type="button";button.className="signout-button";
    button.dataset.minorExport="true";button.textContent="Descargar JSON original";
    button.disabled=!user||busy;button.addEventListener("click",()=>download(record));
    action.appendChild(button);tr.append(name,mentions,evaluations,state,action);tbody.appendChild(tr);
   }
   sync();
  }
  async function refresh(){
   if(!user||busy)return;
   const id=user.id,g=++generation;busy=true;sync();status.textContent="Consultando las exportaciones conservadas…";
   try{
    const session=await client.auth.getSession();
    if(session.error||session.data.session?.user?.id!==id||!isCurrent(g,id))throw new Error("session");
    const {data,error}=await client.from(TABLE)
     .select("identity,file_name,version_id,source_sha256,structure_sha256,reference_sha256,export_sha256,size_bytes,candidate_count,evaluations,product_count,state,approved,active,production_authorized")
     .order("identity",{ascending:true});
    if(!isCurrent(g,id))return;
    if(error)throw new Error("query");
    if(!Array.isArray(data)||data.some(row=>!validMetadata(row)))throw new Error("metadata");
    const unique=new Set(data.map(row=>row.identity));
    if(unique.size!==data.length)throw new Error("duplicate");
    records=Object.keys(CANDIDATES).map(k=>data.find(row=>row.identity===k)).filter(Boolean);render();
    status.textContent=records.length===13?
     "13/13 exportaciones conservadas. Los originales se recuperan individualmente y se verifican antes de descargarse.":
     records.length+"/13 exportaciones visibles para esta cuenta. No se modificó ningún registro.";
   }catch(e){
    if(isCurrent(g,id)){records=[];render();status.textContent=e.message==="session"?"La sesión cambió o no está autorizada; vuelve a iniciar sesión.":"No se pudo verificar el inventario privado de exportaciones. No se realizó ninguna modificación.";}
   }finally{if(isCurrent(g,id)){busy=false;sync();}}
  }
  async function download(record){
   if(!user||busy)return;
   const id=user.id,g=++generation;busy=true;sync();status.textContent="Recuperando y verificando "+record.file_name+"…";
   try{
    const session=await client.auth.getSession();
    if(session.error||session.data.session?.user?.id!==id||!isCurrent(g,id))throw new Error("session");
    const {data,error}=await client.from(TABLE)
     .select("identity,file_name,version_id,source_sha256,structure_sha256,reference_sha256,export_sha256,size_bytes,candidate_count,evaluations,product_count,state,approved,active,production_authorized,export_bytes")
     .eq("identity",record.identity).eq("version_id",record.version_id).single();
    if(!isCurrent(g,id))return;
    if(error||!data)throw new Error("fetch");
    if(!validMetadata(data)||data.file_name!==record.file_name)throw new Error("metadata");
    const verified=await verifyExportBytes(data.export_bytes,data,root.crypto);
    if(!isCurrent(g,id))return;
    const blob=new root.Blob([verified.bytes],{type:"application/json;charset=utf-8"});
    const url=root.URL.createObjectURL(blob),a=root.document.createElement("a");
    a.href=url;a.download=data.file_name;root.document.body.appendChild(a);a.click();a.remove();
    root.setTimeout(()=>root.URL.revokeObjectURL(url),1000);
    status.textContent="SHA-256 y tamaño verificados. Descarga del original iniciada: "+data.file_name+".";
   }catch(e){
    if(isCurrent(g,id))status.textContent="No se descargó el archivo: "+(e.message==="session"?"la sesión dejó de estar autorizada.":"falló la recuperación o la verificación de integridad.");
   }finally{if(isCurrent(g,id)){busy=false;sync();}}
  }
  refreshButton.addEventListener("click",refresh);
  function setUser(next){
   if(user?.id!==next?.id){generation++;busy=false;records=[];empty(next?"Consultando exportaciones…":"Inicia sesión para consultar tus exportaciones.");}
   user=next||null;sync();status.textContent=user?"Preparando consulta privada…":"Inicia sesión para consultar tus exportaciones.";
   if(user)refresh();
  }
  setUser(null);
  return {setUser,refresh};
 }
 root.mountSNPMinorExports=mount;
 if(typeof module!=="undefined"&&module.exports)module.exports={TABLE,CANDIDATES,LABELS,decodeBytea,verifyExportBytes,validMetadata};
})(typeof window!=="undefined"?window:globalThis);
