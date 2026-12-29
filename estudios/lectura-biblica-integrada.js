"use strict";
(function(root){
  const PUBLIC="RV1909", OWNER="biblioteca-local";
  const CODES=["NBLA","LBLA","RVR1960","RVC","RVA2015","NVI","NTV","TLA","DHH94I","DHHS94"];
  const names={RV1909:"Reina-Valera 1909",NBLA:"Nueva Biblia de las Américas",LBLA:"La Biblia de las Américas",RVR1960:"Reina-Valera 1960",RVC:"Reina Valera Contemporánea",RVA2015:"Reina Valera Actualizada 2015",NVI:"Nueva Versión Internacional",NTV:"Nueva Traducción Viviente",TLA:"Traducción en Lenguaje Actual",DHH94I:"Dios Habla Hoy 1994 (interconfesional)",DHHS94:"Dios Habla Hoy 1994"};
  function numbers(label){
    const m=String(label).match(/^(\d+)[a-z]?(?:[-–](\d+)[a-z]?)?$/i);
    if(!m)return [];
    const a=+m[1],b=+(m[2]||m[1]);
    if(a<1||b<a||b-a>200)return [];
    return Array.from({length:b-a+1},(_,i)=>a+i);
  }
  function requested(spec){
    if(!spec)return null;
    const out=new Set();
    for(const part of spec.split(",")){
      if(!/^\d+(?:[-–]\d+)?$/.test(part.trim()))throw Error("Rango inválido");
      const n=numbers(part.trim());if(!n.length)throw Error("Rango inválido");
      n.forEach(v=>out.add(v));
    }
    return out;
  }
  // Preserve native verse labels and all their fragments. Never infer or split text.
  function extract(core,data,book,chapter,spec="",occ=""){
    if(!/^[A-Z0-9]{3}$/.test(book)||!/^\d+$/.test(String(chapter))||+chapter<1)throw Error("Referencia inválida");
    const wanted=requested(spec),seen=new Set(),result=[];
    const groups=core.positions(data,book,chapter,occ);
    for(const group of groups){
      const rows=[];
      for(const item of group.raw.items){
        const labels=item.verse_numbers.map(String),covered=labels.flatMap(numbers);
        if(!labels.length||wanted&&!covered.some(n=>wanted.has(n)))continue;
        const text=core.textOf(item);
        if(typeof text!=="string"||!text.trim())throw Error("Texto incompleto");
        covered.forEach(n=>seen.add(n));
        rows.push({labels,text});
      }
      if(rows.length)result.push({selector:group.ic.selector,rows});
    }
    if(!result.length||wanted&&[...wanted].some(n=>!seen.has(n)))throw Error("Pasaje no disponible íntegramente");
    return result;
  }
  // Coordinates actually absent in the ten installed editions audited on 2026-12-28.
  // Never substitute a verse silently or attribute RV1909 wording to the selected edition.
  const omissions={
    RVA2015:{"MRK:7":[16],"MAT:18":[11]},
    NVI:{"MAT:23":[14],"ACT:15":[34],"MRK:7":[16],"MAT:18":[11],"MRK:15":[28],"ACT:24":[7],"ACT:8":[37]},
    NTV:{"MAT:23":[14],"ACT:15":[34],"MRK:7":[16],"MAT:18":[11],"MRK:15":[28],"ACT:24":[7],"ACT:8":[37]},
    TLA:{"ACT:19":[41]},
    DHH94I:{"MAT:23":[14],"ACT:15":[34],"MRK:7":[16],"MAT:18":[11],"MRK:15":[28],"ACT:24":[7],"ACT:8":[37],"ACT:19":[41]},
    DHHS94:{"MAT:23":[14],"ACT:15":[34],"MRK:7":[16],"MAT:18":[11],"MRK:15":[28],"ACT:24":[7],"ACT:8":[37],"ACT:19":[41]}
  };
  function resolveAuditedPassage(reader,data,code,book,chapter,spec,occ,publicCoordinates,strictChapter=false){
    const wanted=requested(spec)||new Set(publicCoordinates);
    let groups;
    // Inspect native chapter first when a known omission could affect the passage.
    const allowed=omissions[code]?.[book+":"+chapter]||[];
    if(!allowed.some(n=>wanted.has(n))&&!(strictChapter&&!spec))return {groups:reader.passage(data,book,chapter,spec,occ),missing:[]};
    const full=reader.passage(data,book,chapter,"",occ),found=new Set(full.flatMap(g=>g.rows.flatMap(r=>r.labels.flatMap(numbers))));
    const missing=[...wanted].filter(n=>!found.has(n)).sort((a,b)=>a-b);
    if(missing.some(n=>!allowed.includes(n)))throw Error("Coordenada no disponible fuera del cotejo");
    if(!spec)groups=full;
    else {
      const available=[...wanted].filter(n=>found.has(n)).sort((a,b)=>a-b);
      groups=available.length?reader.passage(data,book,chapter,available.join(","),occ):[];
    }
    return {groups,missing};
  }
  // One instance per research page; the saved device authorization is never changed.
  function createReader({vault,session,model,core,onLock=()=>{}}){
    let cached=null,pending=null,generation=0,ready=false,auth=null,authEpoch=0;
    function clear(){
      generation++;authEpoch++;cached=null;pending=null;ready=false;vault.lock();onLock();
    }
    async function authorize(){
      if(ready&&vault.isUnlocked())return;
      if(auth)return auth;
      const mark=authEpoch;
      const task=(async()=>{
        if(!await session.resume(vault,OWNER))throw Error("Acceso local requerido");
        if(mark!==authEpoch){vault.lock();throw Error("Lectura cancelada")}
        session.watch(clear);ready=true;
      })();
      auth=task;
      try{await task}finally{if(auth===task)auth=null}
    }
    async function load(code){
      if(!CODES.includes(code)||!model.codes.includes(code))throw Error("Edición no admitida");
      if(cached?.code===code&&ready&&vault.isUnlocked())return cached.data;
      if(pending?.code===code)return pending.promise;
      const mark=++generation;cached=null;
      const promise=(async()=>{
        await authorize();
        if(mark!==generation)throw Error("Lectura cancelada");
        const row=(await vault.inspect()).entries.find(r=>r.id===code);
        if(!row)throw Error("Edición no importada");
        const bytes=await vault.get(code,row.bytes);
        if(!bytes)throw Error("Edición no disponible");
        const p=model.unpack(bytes);
        if(p.code!==code)throw Error("Identidad incorrecta");
        const v=await model.validate(p.raw,p.bundle,p.origin);
        if(mark!==generation||!vault.isUnlocked())throw Error("Lectura cancelada");
        cached={code,data:v.data};return v.data;
      })();
      pending={code,promise};
      try{return await promise}finally{if(pending?.promise===promise)pending=null}
    }
    return {load,clear,passage:(data,book,chapter,spec,occ)=>extract(core,data,book,chapter,spec,occ)};
  }
  function mount(container){
    if(container.dataset.snBibleMounted)return;
    const selector=container.querySelector("[data-sn-bible-edition]");
    const blocks=[...container.querySelectorAll("[data-sn-bible-passage]")];
    if(!selector||!blocks.length)return;
    container.dataset.snBibleMounted="true";
    const doc=container.ownerDocument;
    const node=(tag,value)=>{const n=doc.createElement(tag);if(value)n.textContent=value;return n};
    let revision=0,reader=null;
    let entries=[];
    function register(block){
      const fallback=block.querySelector("[data-sn-bible-public]");
      if(!fallback)throw Error("Falta texto público de respaldo");
      const label=node("p");label.className="sn-bible-version";label.setAttribute("role","status");
      const content=node("div");content.className="sn-bible-literal";content.hidden=true;
      block.insertBefore(label,fallback);block.insertBefore(content,fallback);
      const anchors=[...fallback.querySelectorAll("p[id]")].flatMap(p=>{
        const n=Number(p.querySelector("strong")?.textContent.trim());
        return Number.isInteger(n)&&n>0?[{n,id:p.id,node:p}]:[];
      });
      const entry={block,fallback,label,content,rendered:null,anchors,moved:[]};
      entries.push(entry);reset(entry);
    }
    function syncEntries(){
      entries=entries.filter(e=>{if(container.contains(e.block))return true;reset(e);return false});
      const known=new Set(entries.map(e=>e.block));
      for(const block of container.querySelectorAll('[data-sn-bible-passage]'))if(!known.has(block))register(block);
    }
    blocks.forEach(register);
    function reset(entry,message=""){
      entry.rendered=null;entry.content.replaceChildren();
      for(const a of entry.moved)a.node.id=a.id;
      entry.moved=[];entry.content.hidden=true;entry.fallback.hidden=false;
      entry.label.textContent=names[PUBLIC]+(message?" · "+message:"");
    }
    function resetAll(message){revision++;entries.forEach(e=>reset(e,message))}
    selector.replaceChildren();
    for(const code of [...CODES,PUBLIC]){const o=node("option",names[code]+" ("+code+")");o.value=code;selector.append(o)}
    const preference=selector.dataset.snBiblePreference;
    function restorePreference(){
      let saved=null;
      if(preference)try{saved=root.sessionStorage.getItem(preference)}catch{}
      selector.value=[...CODES,PUBLIC].includes(saved)?saved:"NBLA";
    }
    restorePreference();
    function visible(e){
      let parent=e.block;
      while(parent&&parent!==container){if(parent.hidden||parent.tagName==="DETAILS"&&!parent.open)return false;parent=parent.parentElement}
      return true;
    }
    let lastCode=null;
    async function render(force=false){
      syncEntries();
      const code=selector.value,mark=++revision;
      if(code!==lastCode||force===true)entries.forEach(e=>reset(e,code===PUBLIC?"":"Respaldo público"));
      lastCode=code;
      if(code===PUBLIC){entries.forEach(e=>{if(e.label.textContent!==names[PUBLIC])reset(e)});return;}
      for(const e of entries)if(!visible(e)&&e.rendered)reset(e,"Respaldo público");
      const active=entries.filter(e=>visible(e)&&e.rendered!==code);
      if(!active.length)return;
      active.forEach(e=>reset(e,"Cargando "+code+"…"));
      try{
        if(!reader){
          if(!root.SNPBibleVault||!root.SNBDASession||!root.SNBDA||!root.SNPBibleCore)throw Error("Biblioteca local no disponible");
          reader=createReader({vault:root.SNPBibleVault(OWNER),session:root.SNBDASession,model:root.SNBDA,core:root.SNPBibleCore,onLock:()=>resetAll("Acceso local cerrado")});
        }
        const data=await reader.load(code);
        if(mark!==revision)return;
        for(const e of active){
          const d=e.block.dataset;
          try{
            const fallbackRows=[...e.fallback.querySelectorAll("p")].flatMap(p=>{
              const label=p.querySelector("strong")?.textContent.trim().replace(/\.$/,"");
              const coords=numbers(label);return coords.length?[{p,coords}]:[];
            });
            const {groups,missing}=resolveAuditedPassage(reader,data,code,d.book,d.chapter,d.verses||"",d.occurrence||"",fallbackRows.flatMap(r=>r.coords),container.dataset.snBibleStrictChapters==="true");
            const backups=fallbackRows.filter(r=>r.coords.some(n=>missing.includes(n))).map(r=>({...r,order:Math.min(...r.coords.filter(n=>missing.includes(n)))})).sort((a,b)=>a.order-b.order);
            if(missing.some(n=>!backups.some(r=>r.coords.includes(n))))throw Error("Falta texto público de respaldo");
            const fragment=doc.createDocumentFragment();
            const highlight=requested(d.highlightVerses||"");
            const context=requested(d.contextVerses||"");
            const remaining=new Map(e.anchors.map(a=>[a.n,a]));
            function appendBackups(before=Infinity){
              while(backups.length&&backups[0].order<before){
                const {p,coords}=backups.shift(),copy=p.cloneNode(true);
                copy.removeAttribute("id");copy.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));
                copy.className="sn-scripture-verse sn-bible-fallback-verse";
                if(highlight&&coords.some(n=>highlight.has(n)))copy.classList.add("sn-scripture-selected");
                const tag=node("span"," [RV1909: "+coords.filter(n=>missing.includes(n)).join(", ")+" sin coordenada nativa en "+code+"] ");
                tag.className="sn-bible-fallback-label";copy.querySelector("strong")?.after(tag);
                for(const n of coords.filter(n=>missing.includes(n))){const a=remaining.get(n);if(!a)continue;const marker=node("span");marker.id=a.id;marker.className="sn-bible-anchor";marker.setAttribute("aria-hidden","true");copy.prepend(marker);remaining.delete(n);e.moved.push(a);}
                fragment.append(copy);
              }
            }
            for(const group of groups){
              if(groups.length>1)fragment.append(node("p",group.selector));
              for(const row of group.rows){
                const p=node("p"),label=node("strong",row.labels.join(", ")+" ");
                p.className="sn-scripture-verse";
                const covered=row.labels.flatMap(numbers);
                appendBackups(Math.min(...covered));
                if(highlight&&covered.some(n=>highlight.has(n)))p.classList.add("sn-scripture-selected");
                if(context&&covered.every(n=>context.has(n)))p.dataset.context="true";
                for(const n of covered){
                  const a=remaining.get(n);if(!a)continue;
                  const marker=node("span");marker.id=a.id;marker.className="sn-bible-anchor";marker.setAttribute("aria-hidden","true");
                  p.append(marker);remaining.delete(n);e.moved.push(a);
                }
                p.append(label,doc.createTextNode(row.text));fragment.append(p);
              }
            }
            appendBackups();
            if(remaining.size)throw Error("Coordenada no disponible");
            for(const a of e.moved)a.node.removeAttribute("id");
            e.content.replaceChildren(fragment);e.label.textContent=names[code]+" ("+code+")"+(missing.length?" · Respaldo RV1909 identificado por versículo":"");
            e.fallback.hidden=true;e.content.hidden=false;e.rendered=code;
          }catch{reset(e,code+" no contiene íntegramente este pasaje")}
        }
      }catch{if(mark===revision)active.forEach(e=>reset(e,code+" no disponible aquí. Comprueba el acceso a la biblioteca local y vuelve a intentar."))}
    }
    selector.addEventListener("change",()=>{
      if(preference)try{root.sessionStorage.setItem(preference,selector.value)}catch{}
      render();
    });
    container.addEventListener("toggle",e=>{if(e.target.tagName==="DETAILS")render()},true);
    container.querySelector("[data-sn-bible-retry]")?.addEventListener("click",()=>render(true));
    root.addEventListener("pagehide",()=>{reader?.clear();resetAll("Respaldo público")});
    root.addEventListener("pageshow",e=>{if(e.persisted){if(preference)restorePreference();render()}});
    render();
    return {refresh:render};
  }
  root.SNResearchBible={mount,extract,createReader,resolveAuditedPassage,codes:[...CODES,PUBLIC]};
})(typeof window!=="undefined"?window:globalThis);
