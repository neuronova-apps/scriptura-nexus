// Lectura bíblica de los tres estudios concluidos; no modifica su investigación.
export const version="Reina-Valera 1909";
export const source="https://github.com/BibleAquifer/ReinaValera1909";
export const enabledStudies=new Set(["SN-001","SN-002","SN-003"]);
const sectionNames={biblical:"Fundamentos bíblicos",linguistic:"Análisis lingüístico y textual",historical:"Análisis histórico y contextual",exegesis:"Análisis exegético",hermeneutics:"Análisis hermenéutico e intertextual",positions:"Posturas interpretativas",evidence:"Evaluación de las evidencias",conclusions:"Conclusiones"};
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const nums=p=>Array.from({length:(p.endVerse??p.verse)-p.verse+1},(_,i)=>p.verse+i);
const key=p=>p.book+"|"+p.chapter;
const label=(name,p)=>name+" "+p.chapter+":"+p.verse+((p.endVerse??p.verse)>p.verse?"-"+p.endVerse:"");
function ranges(numbers){const result=[];for(const n of [...numbers].sort((a,b)=>a-b)){const last=result[result.length-1];if(last&&n===last[1]+1)last[1]=n;else result.push([n,n]);}return result;}
function rangeLabel(numbers){return ranges(numbers).map(([a,b])=>a===b?String(a):a+"-"+b).join(", ");}
let cached;
export function loadCorpus(){
 if(!cached)cached=Promise.all([1,2,3,4].map(async n=>{const r=await fetch(new URL("./textos-rv1909/parte-"+n+".json",import.meta.url));if(!r.ok)throw Error("No se pudo leer la edición bíblica");return r.json();})).then(parts=>Object.assign({},...parts)).catch(e=>{cached=undefined;throw e;});
 return cached;
}
export function passageVerses(corpus,p){const chapter=corpus[key(p)];if(!chapter)return null;const values=nums(p).map(n=>({n,text:chapter.verses[n]}));return values.every(v=>typeof v.text==="string"&&v.text.trim())?values:null;}
const link=(text,href,external=false)=>{const a=el("a",text);a.href=href;if(external){a.target="_blank";a.rel="noopener noreferrer";}return a;};
const chapterId=(books,p)=>"texto-biblico-"+(books.findIndex(b=>b[0]===p.book)+1)+"-"+p.chapter;
export function chapterHref(books,p){return "#"+chapterId(books,p);}
function addVerses(parent,values,selected=null){for(const v of values){const line=el("p",undefined,"sn-scripture-verse");const num=el("strong",String(v.n)+" ");line.append(num,document.createTextNode(v.text));if(selected&&selected.has(v.n))line.classList.add("sn-scripture-selected");parent.append(line);}}
export function appendPassage(parent,corpus,p){const v=passageVerses(corpus,p);if(!v)return false;const wrap=el("div",undefined,"sn-scripture-text");addVerses(wrap,v);parent.append(wrap,el("p",version,"map-state"));return true;}
function openTarget(){const id=location.hash.slice(1);if(!id.startsWith("texto-biblico-"))return;const chapter=document.getElementById(id);if(!chapter)return;const card=chapter.closest(".analysis-card");if(card)card.open=true;chapter.hidden=false;chapter.open=true;const complete=chapter.querySelector(".sn-full-chapter");if(complete)complete.open=true;requestAnimationFrame(()=>chapter.scrollIntoView({block:"start"}));}
function publicReason(p){
 let t=p.reason||"";
 // Preserva los fundamentos, omite registros de procesamiento y recuentos internos.
 t=t.replace(/^SN-00[123]\.\d+\.\s*/,"").replace(/^(?:Análisis contextual del rango y cotejo selectivo|Cotejo selectivo|Lectura contextual y cotejo selectivo) con Interlineal LBLA 09\.6\.5 y Strong español(?: de SN)?:\s*/,"").replace(/\s*Conclusión provisional y reservas (?:lingüísticas )?(?:registradas|documentadas)\.?$/,"").replace(/ con expediente del Interlineal LBLA 09\.6\.5 de SN/g,"").replace(/\s*Contexto circundante no contado\./g,"").replace(/; unidad examinada íntegramente/g,"");
 return t;
}
function wireStatic(wrapper){
 const filter=wrapper.querySelector("select[data-scripture-filter]");
 const chapters=Array.from(wrapper.querySelectorAll("[data-scripture-book]"));
 const clear=()=>{if(filter)filter.value="";for(const ch of chapters)ch.hidden=false;};
 if(filter)filter.addEventListener("change",()=>{for(const ch of chapters)ch.hidden=!!filter.value&&ch.dataset.scriptureBook!==filter.value;});
 function openHash(){const hash=location.hash.slice(1);if(hash==="textos-biblicos-estudiados"){requestAnimationFrame(()=>wrapper.scrollIntoView({block:"start"}));return;}if(hash.startsWith("texto-biblico-")){clear();openTarget();}}
 window.addEventListener("hashchange",openHash);
 openHash();
 return wrapper;
}
export function mountPassages(corpus,books,references,coverage,study){
 if(!enabledStudies.has(study))return null;
 const existing=document.getElementById("textos-biblicos-estudiados");if(existing?.dataset.staticReader==="true")return wireStatic(existing);if(existing)return null;
 const card=document.querySelector("#biblical .card-content");if(!card)return null;
 const names=new Map(books.map(([b,n],i)=>[b,{n,i}]));const chapters=new Map();
 function get(p){const k=key(p);if(!chapters.has(k))chapters.set(k,{book:p.book,chapter:p.chapter,chapterVerses:p.chapterVerses,analyzed:new Set(),related:new Set(),ranges:[],url:null});const ch=chapters.get(k);if(p.chapterUrl)ch.url=p.chapterUrl;return ch;}
 for(const p of coverage.filter(p=>p.study===study&&p.status==="analyzed")){const ch=get(p);nums(p).forEach(n=>ch.analyzed.add(n));ch.ranges.push(p);}
 for(const r of references.filter(r=>r.study===study))for(const p of [r.from,r.to]){const ch=get(p);nums(p).forEach(n=>ch.related.add(n));}
 const wrapper=el("section",undefined,"editorial-block sn-scripture-library");wrapper.id="textos-biblicos-estudiados";
 wrapper.append(el("h3","Textos bíblicos estudiados"),el("p",version+". Selecciona un capítulo para leer íntegramente los versículos estudiados y su contexto. Los versículos relacionados que no cuentan con análisis individual se distinguen de los estudiados."),link("Fuente de la edición bíblica · BibleAquifer (dominio público)",source,true));
 const filterLabel=el("label","Libro bíblico: "),filter=el("select");filterLabel.append(filter);const all=el("option","Todos los libros");all.value="";filter.append(all);
 for(const [b,{n}] of names)if([...chapters.values()].some(c=>c.book===b)){const opt=el("option",n);opt.value=b;filter.append(opt);}
 wrapper.append(filterLabel);
 const entries=[];
 for(const ch of [...chapters.values()].sort((a,b)=>names.get(a.book).i-names.get(b.book).i||a.chapter-b.chapter)){
  const name=names.get(ch.book).n,details=el("details",undefined,"sn-scripture-chapter");details.id=chapterId(books,ch);
  const related=new Set([...ch.related].filter(n=>!ch.analyzed.has(n))),sourceChapter=corpus[key(ch)];
  const title=name+" "+ch.chapter+(ch.analyzed.size?":"+rangeLabel(ch.analyzed):"")+" · "+(ch.analyzed.size?"Versículos estudiados":"Pasajes relacionados");
  details.append(el("summary",title));
  if(ch.analyzed.size){const text=el("div",undefined,"sn-scripture-text");for(const [a,b] of ranges(ch.analyzed)){const verses=passageVerses(corpus,{...ch,verse:a,endVerse:b});if(!verses)throw Error("Falta texto de "+name+" "+ch.chapter);addVerses(text,verses);}details.append(text);
   const interpretation=el("div",undefined,"sn-scripture-interpretation");interpretation.append(el("h4","Relación con la investigación"));for(const p of ch.ranges){const row=el("p");row.append(el("strong",label(name,p)+": "),document.createTextNode(publicReason(p)+" "),link(sectionNames[p.section]||"Consultar análisis","#"+p.section));interpretation.append(row);}details.append(interpretation);
  }
  if(related.size){const relatedBox=el("div",undefined,"sn-scripture-text");relatedBox.append(el("h4","Pasajes relacionados sin análisis individual registrado"));for(const [a,b] of ranges(related)){const verses=passageVerses(corpus,{...ch,verse:a,endVerse:b});if(!verses)throw Error("Falta texto relacionado");addVerses(relatedBox,verses);}details.append(relatedBox);}
  if(!sourceChapter||Object.keys(sourceChapter.verses).length!==ch.chapterVerses)throw Error("Capítulo incompleto: "+name+" "+ch.chapter);
  const complete=el("details",undefined,"sn-full-chapter");complete.append(el("summary","Leer capítulo completo · "+name+" "+ch.chapter));const completeText=el("div",undefined,"sn-scripture-text");addVerses(completeText,passageVerses(corpus,{...ch,verse:1,endVerse:ch.chapterVerses}),ch.analyzed);complete.append(completeText);details.append(complete);
  if(ch.url)details.append(link("Consultar capítulo en la edición pública de eBible.org",ch.url,true));
  wrapper.append(details);entries.push({book:ch.book,node:details});
 }
 filter.addEventListener("change",()=>{for(const {book,node} of entries)node.hidden=!!filter.value&&filter.value!==book;});
 card.append(wrapper);
 window.addEventListener("hashchange",()=>{if(location.hash.startsWith("#texto-biblico-")){filter.value="";for(const {node} of entries)node.hidden=false;openTarget();}});
 wrapper.addEventListener("click",e=>{const a=e.target.closest?.("a");if(a&&a.getAttribute("href")===location.hash&&location.hash.startsWith("#texto-biblico-"))openTarget();});
 openTarget();
 return wrapper;
}
