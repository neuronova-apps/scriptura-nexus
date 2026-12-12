const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const root=path.resolve("biblioteca-documental"),read=p=>fs.readFileSync(path.join(root,p),"utf8");
const pages=["index.html","libros/index.html","strong/index.html","diccionario/index.html","estudio/index.html","interlineal/consulta-0943.html","interlineal/consulta-0965.html","interlineal/cierre-0966.html","historia/index.html","dispositivos/central/index.html","dispositivos/index.html","interlineal/custodia.html"];
test("SN-BDA-UI-01: siete enlaces en un bloque y un único control lateral en cada página",()=>{
 for(const p of pages){const h=read(p),nav=h.match(/<nav class="module-nav"[^>]*data-library-nav="general"[^>]*>[\s\S]*?<\/nav>/g);assert.equal(nav.length,1,p);assert.deepEqual([...nav[0].matchAll(/<a\b[^>]*>([^<]+)<\/a>/g)].map(m=>m[1]),["Biblia","Documentos bíblicos","Strong","Diccionario bíblico","Biblia de estudio","Interlineal LBLA","Historia de la fe cristiana"],p);assert.equal((h.match(/class="library-nav-toggle"/g)||[]).length,1,p);assert.match(h,/aria-controls="libraryGeneralNav"/);assert.match(nav[0],/id="libraryGeneralNav"/);assert.match(h,/navegacion-lateral\.css\?v=1/);assert.match(h,/navegacion-lateral\.js\?v=1/)}
 const css=read("navegacion-lateral.css");assert.match(css,/flex-direction:column/);assert.match(css,/position:fixed/);assert.match(css,/@media\(max-width:760px\)/);assert.match(css,/data-library-nav-collapsed/);
});
test("SN-BDA-UI-01: expansión, contracción, ancho móvil y Escape",()=>{
 for(const initialNarrow of [false,true]){const attrs={"aria-expanded":"true"},events={},docEvents={},bodyAttrs={},button={hidden:true,setAttribute(k,v){attrs[k]=v},getAttribute(k){return attrs[k]},addEventListener(k,fn){events[k]=fn},focus(){this.focused=true}},narrow={matches:initialNarrow,addEventListener(k,fn){this.change=fn}},document={querySelector(){return button},getElementById(){return {}},body:{toggleAttribute(k,v){bodyAttrs[k]=v}},addEventListener(k,fn){docEvents[k]=fn}},window={matchMedia(){return narrow}};
 vm.runInNewContext(read("navegacion-lateral.js"),{window,document});
 assert.equal(button.hidden,false);assert.equal(attrs["aria-expanded"],String(!initialNarrow));assert.equal(bodyAttrs["data-library-nav-collapsed"],initialNarrow);
 events.click();assert.equal(attrs["aria-expanded"],String(initialNarrow));events.click();assert.equal(attrs["aria-expanded"],String(!initialNarrow));
 narrow.matches=true;narrow.change();assert.equal(attrs["aria-expanded"],"false");events.click();docEvents.keydown({key:"Escape"});assert.equal(attrs["aria-expanded"],"false");assert.equal(button.focused,true);
 narrow.matches=false;narrow.change();assert.equal(attrs["aria-expanded"],"true");
 }
});
