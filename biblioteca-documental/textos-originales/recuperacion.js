"use strict";
(function(root){
 async function restore(key,token,guard=()=>{},status=()=>{},D=root){
  const M=D.SNTO04;let b=await M.read(),fresh=false;
  if(!b){if(!token)return {active:false};const c=D.SNTO04Remote.client(token),a=await c.availability();if(!a.active)return {active:false};b=new Uint8Array(await (await c.download((n,m)=>{guard();status("Textos originales: fragmento "+n+" / "+m)},a.commit)).arrayBuffer());fresh=true}
  await M.inspect(await M.unseal(key,b),guard,(n,m)=>status("Textos originales: verificando "+n+" / "+m));guard();
  if(fresh)await M.save(b);await M.verifyLocal(key,guard);return {active:true}
 }
 root.SNTO04Recovery={restore};
})(globalThis);
