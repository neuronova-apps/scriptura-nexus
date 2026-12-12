const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const html=fs.readFileSync("index.html","utf8");
test("SN: los diez ejes se inician contraídos y contienen sus 118 preguntas",()=>{
 const axes=[...html.matchAll(/<section class="axis" id="eje-(\d+)" data-axis="\d+">([\s\S]*?)<\/section>/g)];
 assert.equal(axes.length,10);
 assert.deepEqual(axes.map(m=>(m[2].match(/<article class="study"/g)||[]).length),[26,10,8,16,6,13,19,5,8,7]);
 for(const [,id,body] of axes){assert.match(body,/^<details class="axis-fold"><summary class="axis-head">/);assert.match(body,/<h2>.+?<\/h2>/);assert.match(body,/<\/summary><article class="study"/);assert.match(body,/<\/details>$/);assert.match(body,new RegExp("Eje "+id+"<"))}
 assert.equal((html.match(/<details class="axis-fold">/g)||[]).length,10);
});
test("SN: los filtros despliegan coincidencias y los enlaces directos abren su eje",()=>{
 const input={value:"",addEventListener(){},focus(){}},filter={value:"all",addEventListener(){}},count={},empty={},noop={addEventListener(){}},location={hash:""};
 function axis(n,name,title){const fold={open:false},label={textContent:""},heading={textContent:name},study={id:"SN-00"+n,hidden:false,querySelector:s=>({textContent:s===".study-title"?title:title}),closest:()=>obj,scrollIntoView(){this.scrolled=true}};const obj={dataset:{axis:String(n)},hidden:false,querySelectorAll:()=>[study],querySelector:s=>s===".axis-fold"?fold:s==="h2"?heading:label,scrollIntoView(){}};return {obj,fold,study}}
 const a=axis(1,"Conducta","Tatuajes"),b=axis(2,"Salvación","Gracia"),axes=[a,b],nodes={search:input,"axis-filter":filter,"result-count":count,empty,reset:noop,filters:{},"SN-001":a.study,"SN-002":b.study,"eje-1":a.obj,"eje-2":b.obj};
 const document={querySelectorAll:s=>s===".axis"?axes.map(x=>x.obj):axes.map(x=>x.study),getElementById:id=>nodes[id]};
 const ctx={document,location,window:{addEventListener(){}}};const script=html.match(/<script>\s*("use strict";[\s\S]*?)<\/script>/)[1];vm.createContext(ctx);vm.runInContext(script,ctx);
 assert.equal(a.fold.open,false);assert.equal(b.fold.open,false);
 input.value="tatuajes";vm.runInContext("applyFilters()",ctx);assert.equal(a.fold.open,true);assert.equal(b.obj.hidden,true);assert.equal(b.fold.open,false);
 input.value="";filter.value="2";vm.runInContext("applyFilters()",ctx);assert.equal(a.obj.hidden,true);assert.equal(b.fold.open,true);
 filter.value="all";vm.runInContext("applyFilters()",ctx);assert.equal(a.fold.open,false);assert.equal(b.fold.open,false);
 location.hash="#SN-001";vm.runInContext("openHash()",ctx);assert.equal(a.fold.open,true);assert.equal(a.study.scrolled,true);
 location.hash="#eje-2";vm.runInContext("openHash()",ctx);assert.equal(b.fold.open,true);
});
