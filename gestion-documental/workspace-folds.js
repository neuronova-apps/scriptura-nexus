"use strict";
(function(root){
  const ids=["technicalWorkspace","workspaceIntroduction","bibleMaintenance","documentaryChecks","documentTools","completedProcesses","actsAcceptance","gospelAcceptance","bibleComparator","bibleSearchPanel"];
  function openForHash(hash,doc){
    if(typeof hash!=="string"||!hash.startsWith("#")||hash.length<2)return null;
    let id;try{id=decodeURIComponent(hash.slice(1))}catch{return null}
    const target=doc.getElementById(id);if(!target)return null;
    let found=false;
    for(const foldId of ids){const fold=doc.getElementById(foldId);if(fold&&(fold===target||fold.contains(target))){fold.open=true;found=true}}
    return found?target:null;
  }
  function closeAll(doc){for(const id of ids){const fold=doc.getElementById(id);if(fold)fold.open=false}}
  const api={openForHash,closeAll};
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  if(root.document){
    root.SNPWorkspaceFolds=api;
    root.document.addEventListener("click",event=>{
      const link=event.target?.closest?.('a[href^="#"]');if(link)openForHash(link.getAttribute("href"),root.document)
    });
    root.addEventListener("hashchange",()=>openForHash(root.location.hash,root.document));
    openForHash(root.location.hash,root.document);
  }
})(typeof window!=="undefined"?window:globalThis);
