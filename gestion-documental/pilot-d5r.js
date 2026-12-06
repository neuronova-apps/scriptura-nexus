"use strict";
(function(root){
  const endpoints={genesis:"/pilot-d5r-genesis",pentateuco:"/pilot-d5r-pentateuco"};
  const labels={genesis:"Génesis",pentateuco:"Pentateuco"};
  const counts={genesis:676,pentateuco:525};
  const editions=["LBLA","NBLA","RVR1960","RVC","RVA2015","NVI","NTV","TLA","DHH94I","DHHS94"];
  const names=["references.experimental.json.gz","coordinates.experimental.json.gz","review.experimental.json.gz"];
  const check=(condition,message)=>{if(!condition)throw new Error(message)};
  async function validate(result,identity,cryptoImpl=root.crypto){
    check(result?.schema==="snp-w33e36d5r-private-result-v1"&&result.identity===identity&&
      result.real_coordinate_reprocessing===true&&result.legacy_preserved===true&&result.production_writes===0&&result.approved===false,"Respuesta experimental incompatible.");
    check(result.c_counts?.candidate_count===counts[identity]&&result.d_counts?.candidate_count===counts[identity]&&
      result.d_counts?.evaluations===10*counts[identity]&&Array.isArray(result.editions)&&result.editions.length===10&&
      editions.every((e,i)=>result.editions[i].edition===e),"Recuentos o instantánea de ediciones incompatibles.");
    const pins={genesis:["bf5497717901541681f62ef1f0642617bd2d310d0a93cae2f169e7ef7e224a91","cf26f0b590a86399cd7051924497ff2fac6ec4cf4d6d5df143bb1523bdd6ac30",669,7],pentateuco:["b087bfe41f0989abf1b7360a352cad0768ed7e3315a4566f067f03be9991260c","d5077cfd2e147b47bdac07ed8ea601e1aea4084b781a3b87468bbd353789d39d",523,2]};
    const pin=pins[identity],m=result.manifest;
    check(pin&&result.source_sha256===pin[0]&&result.previous_d4b_reference_sha256===pin[1]&&result.c_counts.prior_count===pin[2]&&result.c_counts.recovered===pin[3],"Procedencia D.4B incompatible.");
    check(m?.schema==="snp-private-pilot-version-manifest-v1"&&m.source_sha256===pin[0]&&m.previous_reference_sha256===pin[1]&&m.input_mode==="pinned_private_indices"&&m.active===false&&m.production_authorized===false,"Manifiesto privado incompatible.");
    check(result.products&&Object.keys(result.products).length===names.length,"Productos incompletos.");
    for(const name of names){
      const p=result.products[name];
      check(p?.encoding==="base64-gzip"&&Number.isInteger(p.size_bytes)&&p.size_bytes>0&&p.size_bytes<=8388608&&
        typeof p.content==="string"&&p.content.length<=11184812&&/^[a-f0-9]{64}$/.test(p.sha256),"Producto inválido.");
      const bytes=Uint8Array.from(atob(p.content),c=>c.charCodeAt(0));
      check(bytes.length===p.size_bytes&&bytes[0]===31&&bytes[1]===139,"Tamaño o formato de producto incompatible.");
      const digest=Array.from(new Uint8Array(await cryptoImpl.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
      check(digest===p.sha256,"Huella de producto no coincidente.");
      const mp=m.products?.[["C","D","E"][names.indexOf(name)]];
      check(mp?.sha256===p.sha256&&mp.size_bytes===p.size_bytes,"Manifiesto y producto no coinciden.");
    }
    check(m.version_id===m.products.E.sha256,"Identidad de versión incompatible.");
    return result;
  }
  function mount(client){
    const by=id=>document.getElementById(id);
    const runButtons={genesis:by("pilotD5RGenesis"),pentateuco:by("pilotD5RPentateuco")};
    const exportButtons={genesis:by("pilotD5RExportGenesis"),pentateuco:by("pilotD5RExportPentateuco")};
    const status=by("pilotD5RStatus"),rows=by("pilotD5RResults");
    let user=null,busy=false,generation=0,results={};
    function sync(){
      for(const key of Object.keys(endpoints)){
        runButtons[key].disabled=!user||busy;
        exportButtons[key].disabled=!user||busy||!results[key];
      }
    }
    function render(){
      rows.replaceChildren();
      for(const key of Object.keys(endpoints)){
        const r=results[key];if(!r)continue;
        const p=document.createElement("p");
        p.textContent=labels[key]+": "+r.c_counts.candidate_count+" menciones, "+r.d_counts.evaluations+" evaluaciones reales; "+r.c_counts.recovered+" menciones recuperadas. Tres productos y manifiesto verificados por SHA-256.";
        rows.append(p);
      }
    }
    function setUser(next){
      if(user?.id!==next?.id){
        generation++;results={};busy=false;rows.replaceChildren();
        status.textContent=next?"Selecciona uno de los dos pilotos.":"Inicia sesión para ejecutar los pilotos.";
      }
      user=next||null;sync();
    }
    async function run(key){
      if(!user||busy)return;
      const id=user.id,g=++generation;busy=true;sync();
      status.textContent="Reprocesando "+labels[key]+" con los diez índices privados. No cierres esta página.";
      try{
        const {data,error}=await client.auth.getSession();
        check(!error&&data.session?.user.id===id&&user?.id===id,"Sesión no disponible.");
        const response=await fetch("https://scriptura-nexus-worker.onrender.com"+endpoints[key],{
          method:"POST",headers:{Authorization:"Bearer "+data.session.access_token},credentials:"omit",cache:"no-store",redirect:"error"});
        if(g!==generation||user?.id!==id)return;
        if(response.status===401)throw Error("Acceso no autorizado. Inicia sesión nuevamente.");
        if(response.status===409)throw Error("El motor está ocupado. No se ha modificado ningún documento.");
        if(response.status===503)throw Error("El motor no pudo verificar los insumos privados. No se confirmó el resultado.");
        if(!response.ok)throw Error("El servicio no confirmó el reprocesamiento ("+response.status+").");
        const r=await validate(await response.json(),key);
        if(g!==generation||user?.id!==id)return;
        results[key]=r;render();
        status.textContent=labels[key]+": cotejo real finalizado y productos verificados. Exporta el resultado JSON.";
      }catch(e){
        if(g===generation&&user?.id===id)status.textContent=e instanceof Error?e.message:"No se pudo confirmar la ejecución.";
      }finally{
        if(g===generation){busy=false;sync();}
      }
    }
    function save(key){
      if(!user||!results[key])return;
      const blob=new Blob([JSON.stringify(results[key],null,2)],{type:"application/json"});
      const url=URL.createObjectURL(blob),a=document.createElement("a");
      a.href=url;a.download="SN_"+key.toUpperCase()+"_W33E36D5R_resultado_privado.json";
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
      status.textContent="Exportación solicitada para "+labels[key]+". Comprueba el archivo descargado.";
    }
    for(const k of Object.keys(endpoints)){
      runButtons[k].addEventListener("click",()=>run(k));
      exportButtons[k].addEventListener("click",()=>save(k));
    }
    sync();return {setUser};
  }
  root.mountSNPD5R=mount;
  if(typeof module!=="undefined"&&module.exports)module.exports={validate};
})(typeof window!=="undefined"?window:globalThis);
