"use strict";
(function(root){
const PARENT=typeof module==="object"&&module.exports?require("./recuperacion-cor13-core.js"):root.SNBDA_COR13,
 F=typeof module==="object"&&module.exports?require("./recuperacion-cor13-fuentes.js"):root.SNBDA_COR13_SOURCES,
 S=typeof module==="object"&&module.exports?require("./segmentacion-cor05332-core.js"):root.SNBDA_COR05332,
 G=typeof module==="object"&&module.exports?require("./recuperacion-cor0533-core.js"):root.SNBDA_COR0533,
 M=typeof module==="object"&&module.exports?require("./recuperacion-cor061-core.js"):root.SNBDA_COR061;
const SCHEMA="SN-BDA-09-COR-13-R04-ACTIVATION-1",ACTIVE="|COR-13-R04-activation-v1",PARENT_SHA="e720a03b3151f606141c17f62cc780f28e39d640b7351c905680e9c05a295496",BASE={surface:0,surfaceTranslit:0,lemma:41,lemmaTranslit:44,morph:129,strong:138},KINDS=Object.keys(BASE),SYSTEM=PARENT.SYSTEM,ensure=(x,m)=>{if(!x)throw Error(m)},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),id=r=>[r.file,r.start,r.end].join(":"),hex=x=>/^[a-f0-9]{64}$/.test(x||""),blank=()=>Object.fromEntries(KINDS.map(k=>[k,0])),{sha,loc,markerLoc,descriptor,makeEntry,dictIndex,romanize}=PARENT;
const rev={"OSHB":F.HB_REF,"MorphGNT":F.GNT_REF,"Tischendorf-2.8":F.TIS_REF,"STEP-TAHOT-RAW":F.STEP_REF},uniq=xs=>[...new Set(xs)],txt=x=>String(x??"").trim().normalize("NFC"),shape=(x,l)=>F.accentShape(x,l),lexOK=x=>["exact","normalized"].includes(x),self=t=>({edition:"LBLA-interlineal",file:t.file,paragraph:t.paragraph,markerNode:t.markerNode,coordinates:t.coordinates,sourceSha256:t.sourceSha256});
const PRIVATE=new Set(["TAHOT","HEB_OT_PLUS","TAGNT","GRK_NT_WH_PLUS"]),PREFIX={c:["ו","וְ"],b:["ב","בְּ"],d:["ה","הַ"],k:["כ","כְּ"],l:["ל","לְ"],m:["מ","מִן"]};
const CLASS=PARENT.CLASS,STEP_CLASS=PARENT.STEP_CLASS,COMPOUND_CLASS=PARENT.COMPOUND_CLASS;
const validSource=(w,t)=>w&&hex(w.sha256)&&(rev[w.edition]===w.revision&&Boolean(rev[w.edition])||PRIVATE.has(w.edition)&&w.alignment==="private-context-r02")&&w.reference===t.coordinates[0]&&["direct-residual-exact","public-context-r02","step-context-r02","private-context-r02"].includes(w.alignment)&&Boolean(w.wordId);
function validWitness(w,t,g){return validSource(w,t)&&Boolean(shape(w.sourceForm,g.language))&&shape(w.sourceForm,g.language)===shape(descriptor(g,true).surface,g.language)}
function contextualWitnesses(ref,g,publicHits,stepHit,privateHits){
 const l=g.language,out=[];
 for(const w of publicHits||[])if(w.exact&&w.source?.wordId)out.push({...w.source,reference:ref,alignment:"public-context-r02",sourceForm:w.surface,lemma:w.lemma||null,code:w.code||null,morph:w.morph,system:w.system,symbol:w.symbol,segments:w.segments,segment:w.segment,anchorAlignment:w.source.alignment});
 if(stepHit?.exact&&stepHit.parts?.length){const parts=stepHit.parts,one=parts.length===1?parts[0]:null;out.push({...stepHit.source,reference:ref,alignment:"step-context-r02",sourceForm:parts.map(x=>x.surface).join(" "),lemma:one?.lemma||null,code:one?.code||null,morph:parts.map(x=>x.morph).join("/"),system:"STEP-TAHOT-ETCBC",affix:one?.affix||false,root:one?.root||false,rawCode:one?.rawCode||null,segment:one?.segment,segments:one?.segments,components:stepHit.source.components})}
 for(const w of privateHits||[]){if(w.variant||!(w.whole&&w.exact||w.segmentVerified)||w.codes?.length!==1)continue;const actual=w.surface;
 // The original token must match the complete written segment. A multi-code
 // partition is corroboration only when the actual segment spelling is exact.
 if(w.segmentVerified)continue;
 const ms=Array.isArray(w.morph)?w.morph:[w.morph],morph=ms.length===1?ms[0]:null;
 out.push({...w.source,reference:ref,alignment:"private-context-r02",sourceForm:actual,wordId:String(w.source.verseId)+":"+w.source.tokenIndex,code:w.codes[0],morph,system:w.system,lemma:null});
 }return out.filter(w=>validWitness(w,{coordinates:[ref]},g));
}
function bound(w,d){
 const l=d.language,letter=S.letters(d.surface,l);if(!["he","arc"].includes(l)||w.code||!w.morph||w.segments<2||w.segment>=w.segments-1)return null;
 if(w.edition==="OSHB"&&PREFIX[w.symbol]&&PREFIX[w.symbol][0]===letter&&/[HA](?:C|R|Td)$/.test(w.morph))return {lemma:PREFIX[w.symbol][1],classification:CLASS};
 if(w.edition==="STEP-TAHOT-RAW"&&w.affix&&/^H9\d{3}$/.test(w.rawCode||"")&&w.lemma&&S.letters(w.lemma,l)===letter&&/[HA](?:C|R|Rd|Td)$/.test(w.morph))return {lemma:w.lemma,classification:STEP_CLASS};
 return null;
}
function compound(w,d){return w.edition==="STEP-TAHOT-RAW"&&w.alignment==="step-context-r02"&&w.components?.length>1&&w.components.every(p=>p.root&&G.validCode(p.code,d.language))&&new Set(w.components.map(p=>p.code)).size>1&&w.components.map(p=>shape(p.surface,d.language)).join("")===shape(d.surface,d.language)}

// Lexical adjudication only when the written form identifies the family.
const RULES={
 bow:{code:"H7812",alternatives:["H2331"],url:"https://biblehub.com/hebrew/7812.htm"},
 ramoth:{code:"H7433",alternatives:["H1568","H7413","H7416"],url:"https://www.blueletterbible.org/lexicon/h7433/wlc/wlc/"},
 hadad:{code:"H1909",alternatives:["H1928"],url:"https://biblehub.com/hebrew/1909.htm"},
 hadar:{code:"H1928",alternatives:["H1909"],url:"https://biblehub.com/hebrew/1928.htm"},
 epho:{code:"H645",alternatives:[],url:"https://biblehub.com/hebrew/645.htm"},
 shammah:{code:"H8033",alternatives:["H8034","H8048"],url:"https://biblehub.com/hebrew/8033.htm"},
 night:{code:"H3915",alternatives:["H3916"],url:"https://biblehub.com/hebrew/3915.htm"},
 face:{code:"H6440",alternatives:["H6437"],url:"https://biblehub.com/hebrew/6440.htm"}
};
function family(t,g,d){
 if(t.coordinates.length!==1||d.language!=="he"||d.codes.length>1||d.absence)return null;
 const ref=t.coordinates[0],f=S.letters(d.surface,"he"),l=S.letters(d.lemma,"he"),v=shape(d.surface,"he"),raw=g.fields.filter(x=>x.kind==="lexicalTranslit").map(x=>x.text).join(" "),at=(...xs)=>xs.includes(f);
 let id,lemma,morph,system="SN-R03 categoría gramatical";
 if(l==="חוה"&&/ḥwh\s*2/u.test(raw)&&/^[האנית]שתחו[ויהתם]*$/u.test(f)){
  id="bow";const tags={VHw1_P:["נשתחוה"],VHw3MS_J:["ישתחו"],VHw3MP_J:["ישתחוו"],VHw3MP:["ישתחוו"],VHp3_P:["השתחוו","השתחו"],VHp2MP:["השתחויתם"],VHp2MS:["השתחוית"],VHw1_S:["אשתחוה"],VHp1_S:["השתחויתי"],VHw3MS:["ישתחו"],VHp3MS:["השתחוה"]};
  const tag=raw.match(/\bVH(?:w|p)[A-Za-z0-9-]+\b/g)||[];if(tag.length===1&&tags[tag[0].replace(/-/g,"_")]?.includes(f)){morph=tag[0];system="LBLA etiqueta morfológica del campo léxico";}
 }else if(["רמתגלעד","רמותגלעד"].includes(f)&&["רמתגלעד","רמותגלעד"].includes(l)){id="ramoth";morph="NPROP-LOC";}
 else if(at("הדדעזר","הדרעזר")&&/^(?:2SA|1CH)\./.test(ref)&&(!l||["הדדעזר","הדרעזר"].includes(l))){
  id=f==="הדדעזר"?"hadad":"hadar";lemma=id==="hadad"?"הֲדַדְעֶזֶר":"הֲדַרְעֶזֶר";morph="NPROP-M";
 }else if(["אפוא","אפו"].includes(f)&&["אפוא","אפו"].includes(l)&&[shape("אֵפוֹא","he"),shape("אֵפוֹ","he")].includes(v)){id="epho";morph="PART";}
 else if(["NUM.15.18","NUM.35.25","DEU.7.1","DEU.28.21","JER.13.7","JER.40.4"].includes(ref)&&v===shape("שָׁמָּה","he")&&(!l||["שם","שמה"].includes(l))){id="shammah";lemma="שָׁם";morph="ADV-LOC";}
 else if(at("לילה","ללה")&&l==="לילה"&&d.morph==="NC-SA"){id="night";}
 else if(at("פני")&&l==="פנה"&&d.morph==="NCMPC"){id="face";}
 if(!id)return null;const rule=RULES[id];if(d.code&&d.code!==rule.code)return null;
 const value=t.kind==="strong"&&!d.code?rule.code:t.kind==="morph"?morph:t.kind==="lemma"&&!d.lemma?lemma:undefined;
 if(!value)return null;
 return {id,rule,value,system:t.kind==="strong"?"Strong tradicional":t.kind==="lemma"?"Strong tradicional":system};
}
function familyDecision(t,g,d){
 const f=family(t,g,d);if(!f)return null;
 return {value:f.value,reason:"adjudicacion-familia-r03-"+f.id,origin:"reconstructed",system:f.system,sources:[self(t),{edition:"Strong/BDB · referencia léxica",alignment:"family-adjudication-r03",rule:f.id,url:f.rule.url,reference:t.coordinates[0],sourceForm:d.surface,code:f.rule.code}]};
}
function validFamilySource(e,w){const r=RULES[w?.rule];return r&&w.edition==="Strong/BDB · referencia léxica"&&w.alignment==="family-adjudication-r03"&&w.url===r.url&&w.code===r.code&&w.reference===e.coordinates[0]&&e.reason==="adjudicacion-familia-r03-"+w.rule;}
// Rules scoped to written forms and their attested passages. Broad grammatical
// categories below are SN reconstruction labels, not transcribed edition tags.
const norm=(s,l)=>String(s||"").normalize("NFD").replace(/\p{M}/gu,"").replace(/[\s־׀׃'’ʼ᾽.,;:!?]/gu,"").toLowerCase().replace(/ς/g,"σ");
const selectRules=[];
const BH="https://biblehub.com/";
const add=(id,lang,refs,surface,lemma,code,morph,url,opts={})=>selectRules.push({id,lang,refs:refs.split(" "),surface,lemma,code,morph,url,...opts});
const he=(id,refs,surface,lemma,code,morph="",opts={})=>add(id,"he",refs,surface,lemma,code,morph,opts.url||BH+"hebrew/"+code.slice(1)+".htm",opts);
const gr=(id,refs,surface,lemma,morph,code,url,opts={})=>add(id,"grc",refs,surface,lemma,code,morph,url,opts);
// Attested traditional lemmas, including irregular plurals and proper names.
he("noon","GEN.43.25 DEU.28.29 JER.15.8 AMO.8.9","צהרים","צָהֳרַיִם","H6672");
he("frog","EXO.8.2","צפרדעים","צְפַרְדֵּעַ","H6854");
he("from","EXO.28.27","מִ","מִן","H4480");
he("clean","LEV.20.25","טהר","טָהֹר","H2889");
he("perpetuity","LEV.25.30","צמיתת","צְמִתֻת","H6783");
he("millstones","NUM.11.8","רחים","רֵחַיִם","H7347");
he("please","NUM.23.13","נָא","נָא","H4994","PART");
he("guard","DEU.4.15","נשמרתם","שׁמר","H8104");
he("swelling","DEU.28.27","עפלים","עֹפֶל","H6076");
he("put","JDG.19.30","שימו","שׂים","H7760");
he("she","RUT.4.15 EZK.21.11 JER.28.17","היא","הִיא","H1931");
he("king","2SA.15.15 2SA.19.41 1KI.9.14 2CH.25.16","מלך","מֶלֶךְ","H4428");
he("gilboa","1SA.28.4 2SA.1.21 2SA.21.12","גלבע","גִּלְבֹּעַ","H1533");
he("go","1SA.26.11","נלכה","הלך","H1980");
he("urim","1SA.28.6","אורים","אוּר","H224");
he("if","2SA.18.12","לוא","לוּ","H3863");
he("company","2SA.23.11","חיה","חַיָּה","H2416");
he("kir","2KI.3.25","קירחרשת","קִיר־חֲרֶשֶׂת","H7025");
he("shunammite","2KI.4.12","שונמית","שׁוּנַמִּי","H7767");
he("blindness","2KI.6.18","סנורים","סַנְוֵרִים","H5575");
he("molek","2KI.23.10","מלך","מֹלֶךְ","H4432");
he("pas","1CH.11.13","פסדמים","פַּס דַּמִּים","H6450");
he("cymbals","1CH.16.5","מצלתים","מְצִלְתַּיִם","H4700");
he("strength","1CH.26.8","כח","כֹּחַ","H3581");
he("purple","2CH.2.7","ארגון","אַרְגְּוָן","H710","",{alternatives:["H713"]});
he("much","2CH.16.14","מאד","מְאֹד","H3966");
he("thorn","2CH.33.11","חחים","חוֹחַ","H2336");
he("joinings","2CH.34.11","מחברות","מְחַבְּרוֹת","H4226");
he("dry","NEH.4.13","צחיחים","צָחִיחַ","H6706");
he("therefore","JER.5.2","לכן","לָכֵן","H3651");
he("potter","JER.18.6","יוצר","יוֹצֵר","H3335");
he("thorns","HOS.2.6","סירים","סִירָה","H5518");
he("dung","ZEP.1.17","גללים","גָּלָל","H1561");
he("silence","ZEC.2.13","הס","הַס","H2013","INTJ");
he("appoint","1SA.8.22","המלכת","מלך","H4427","V-Hifil-ConjPerf-2ms",{url:BH+"interlinear/1_samuel/8-22.htm"});
he("bless","DEU.29.19","התברך","ברך","H1288","V-Hitpael-ConjPerf-3ms",{url:BH+"interlinear/deuteronomy/29-19.htm"});
he("put2","DEU.31.26","שמתם","שׂים","H7760","V-Qal-ConjPerf-2mp",{url:BH+"interlinear/deuteronomy/31-26.htm"});
he("el","GEN.44.4","אל","אֶל","H413","PREP",{url:BH+"interlinear/genesis/44-4.htm",allowMissingLemma:true,pointed:"אֲל"});
he("panay","EXO.33.19","פני","פָּנֶה","H6440","N-COM-PL-CONSTR",{url:BH+"interlinear/exodus/33-19.htm",allowMissingLemma:true});
he("hide","JER.13.7","טמנתי","טָמַן","H2934","V-Qal-Perf-1cs",{url:BH+"interlinear/jeremiah/13-7.htm",allowMissingLemma:true});
he("walk-inf","JER.40.4","לכת","הָלַךְ","H1980","V-Qal-InfConstr",{url:BH+"interlinear/jeremiah/40-4.htm",allowMissingLemma:true});
he("beeroth","DEU.10.6","בארתבנייעקן","בְּאֵרֹת בְּנֵי־יַעֲקָן","H885","NPROP-LOC",{allowMissingLemma:true,alternatives:["H875","H1121","H3292","H1142"]});
// Use the consonants of the verified canonical name for comparison.
selectRules.at(-1).surface=norm(selectRules.at(-1).lemma,"he");
he("kiriath","JOS.15.13 JOS.21.11","קריתארבע","קִרְיַת אַרְבַּע","H7153","NPROP-LOC",{allowMissingLemma:true,alternatives:["H7151","H702","H704"]});
add("rimmon","he","JDG.20.45 JDG.20.47 JDG.21.13","סלעהרמון","סֶלַע רִמּוֹן",null,"N-CONSTR+NPROP-LOC",BH+"interlinear/judges/20-47.htm",{allowMissingLemma:true,forms:["סלעהרמון","סלערמון"],components:["H5553","H7417"],classification:COMPOUND_CLASS});
he("abel-maacah","2SA.20.15","אבלהביתהמעכה","אָבֵל בֵּית מַעֲכָה","H62","NPROP-LOC",{allowMissingLemma:true,alternatives:["H59","H1038","H1004","H4601"]});
he("abel-vineyards","JDG.11.33","אבלכרמים","אָבֵל כְּרָמִים","H64","NPROP-LOC",{alternatives:["H58","H3754"]});
he("ramath-negev","JOS.19.8","ראמתנגב","רָאמַת נֶגֶב","H7418","NPROP-LOC",{alternatives:["H7413","H5045"]});
he("ramoth-negev","1SA.30.27","רמותנגב","רָמוֹת־נֶגֶב","H7418","NPROP-LOC",{alternatives:["H7413","H5045"]});
add("atad","he","GEN.50.10 GEN.50.11","גרןהאטד","גֹּרֶן הָאָטָד",null,"N-CONSTR+NPROP-LOC",BH+"interlinear/genesis/50-10.htm",{components:["H1637","H329"],classification:COMPOUND_CLASS});
add("nachon","he","2SA.6.6","גרןנכון","גֹּרֶן נָכוֹן",null,"N-CONSTR+NPROP-LOC",BH+"interlinear/2_samuel/6-6.htm",{components:["H1637","H5225"],classification:COMPOUND_CLASS});
add("chidon","he","1CH.13.9","גרןכידון","גֹּרֶן כִּידֹן",null,"N-CONSTR+NPROP-LOC",BH+"interlinear/1_chronicles/13-9.htm",{components:["H1637","H3592"],classification:COMPOUND_CLASS});
add("sirah","he","2SA.3.26","בורהסרה","בּוֹר הַסִּרָה",null,"N-CONSTR+NPROP-LOC",BH+"interlinear/2_samuel/3-26.htm",{components:["H953","H5626"],classification:COMPOUND_CLASS});
add("aram-zobah","he","2SA.10.6 2SA.10.8","ארםצובא","אֲרַם צוֹבָא",null,"NPROP-LOC+NPROP-LOC",BH+"interlinear/2_samuel/10-6.htm",{components:["H758","H6678"],classification:COMPOUND_CLASS});
// Bound forms: complete token is attested in the passage, not assigned a
// standalone number merely because a corresponding independent pronoun exists.
add("l-prefix","he","NUM.11.22 PSA.66.7","ל","לְ",null,"PREP-BOUND",BH+"interlinear/numbers/11-22.htm",{allowMissingLemma:true,classification:CLASS,urls:{"PSA.66.7":BH+"interlinear/psalms/66-7.htm"}});
add("hem-suffix","he","NUM.11.22","הם","הֵם",null,"PRON-SUFF-3MP",BH+"interlinear/numbers/11-22.htm",{allowMissingLemma:true,classification:CLASS,alternatives:["H1992"]});
add("mo-suffix","he","PSA.66.7","מו","הֵם",null,"PRON-SUFF-3MP",BH+"interlinear/psalms/66-7.htm",{allowMissingLemma:true,classification:CLASS,alternatives:["H1992"]});
add("kem-suffix","he","HAG.2.15 HAG.2.18","כם","אַתֶּם",null,"PRON-SUFF-2MP",BH+"interlinear/haggai/2-15.htm",{allowMissingLemma:true,classification:CLASS,alternatives:["H859"],urls:{"HAG.2.18":BH+"interlinear/haggai/2-18.htm"}});
add("waw-suffix","he","LEV.25.26 LEV.27.19 DEU.29.19","ו","הוּא",null,"PRON-SUFF-3MS",BH+"interlinear/leviticus/27-19.htm",{allowMissingLemma:true,classification:CLASS,alternatives:["H1931"],pointed:"וֹ",urls:{"LEV.25.26":BH+"interlinear/leviticus/25-26.htm","DEU.29.19":BH+"interlinear/deuteronomy/29-19.htm"}});
// Compounds in the Greek source do not automatically inherit a component Strong.
gr("mege","LUK.5.36 LUK.5.37 LUK.10.6 LUK.13.9 LUK.14.32","μήγε","μήγε","PART-NEG+PART-EMPH",null,BH+"greek/1490.htm",{allowMissingLemma:true,classification:COMPOUND_CLASS,components:["G3361","G1065"],alternatives:["G1490"]});
gr("eighteen","LUK.13.4 LUK.13.11","δεκαοκτώ","δεκαοκτώ","NUM-CARD",null,BH+"interlinear/luke/13-4.htm",{allowMissingLemma:true,classification:COMPOUND_CLASS,components:["G1176","G3638"]});
gr("hyperlian","2CO.11.5 2CO.12.11","ὑπερλίαν","ὑπερλίαν","ADV",null,BH+"interlinear/2_corinthians/11-5.htm",{allowMissingLemma:true,classification:COMPOUND_CLASS,components:["G5228","G3029"]});
gr("hyperek","EPH.3.20 1TH.3.10 1TH.5.13","ὑπερεκπερισσοῦ","ὑπερεκπερισσοῦ","ADV",null,BH+"interlinear/ephesians/3-20.htm",{allowMissingLemma:true,classification:COMPOUND_CLASS,components:["G5228","G1537","G4053"]});
// Grammatical reconstruction from explicit source lemma and exact inflection,
// preserving ambiguities when the ending alone cannot distinguish case.
const grammar=(id,refs,surface,lemma,morph,code,url)=>gr(id,refs,surface,lemma,morph,code,url||BH+"greek/"+code.slice(1)+".htm",{morphOnly:true});
grammar("meta","MAT.12.45 MAT.25.3","μεθʼ","μετά","PREP","G3326");
grammar("dia","JHN.19.23 1PE.5.12","διʼ","διά","PREP","G1223");
grammar("epi","ACT.20.11 GAL.4.1","ἐφʼ","ἐπί","PREP","G1909");
grammar("kata","REV.4.8","καθʼ","κατά","PREP","G2596");
grammar("one","MAT.18.14 REV.4.8","ἓν","εἷς","NUM-NEUT-SG","G1520");
grammar("tauta","1CO.6.13","ταῦτα","οὗτος","DEMONSTR-NEUT-PL-NOM-OR-ACC","G3778",BH+"greek/5023.htm");
grammar("touto","HEB.10.33","τοῦτο","οὗτος","DEMONSTR-NEUT-SG-NOM-OR-ACC","G3778",BH+"greek/5124.htm");
grammar("outo","PHP.3.17 REV.16.18","οὕτω","οὕτως","ADV","G3779");
grammar("first","ROM.15.24","πρῶτον","πρῶτος","ADV","G4413");
grammar("forty","2CO.11.24","τεσσεράκοντα","τεσσεράκοντα","NUM-CARD","G5062");
grammar("begin-inf","1PE.4.17","ἄρξασθαι","ἄρχω","V-AOR-MID-INF","G756");
grammar("begin-subj","LUK.14.9","ἄρξῃ","ἄρχω","V-AOR-MID-SUBJ-2SG","G756");
grammar("see-inf","HEB.11.5","ἰδεῖν","εἶδον","V-AOR-ACT-INF","G1492");
grammar("pharmakon","REV.9.21","φαρμάκων","φάρμακον","N-GEN-NEUT-PL","G5331");
grammar("article-gen","2CO.7.12","τοῦ","ὁ","ART-GEN-SG-MASC-OR-NEUT","G3588");
grammar("article-pl","REV.21.9","τῶν","ὁ","ART-GEN-PL","G3588");
grammar("far","ACT.2.39","μακρὰν","μακράν","ADV","G3112");
// Remaining Hebrew grammar is reconstructed from explicit lexical anchors.
he("bow-form","DEU.4.19","השתחוית","חוה","H7812","V-Hishtaphel-Perf-2ms",{morphOnly:true});
he("repay","LEV.6.5","שלם","שׁלם","H7999","V-Piel-Perf-3ms",{morphOnly:true});
he("return","DEU.23.14","שב","שׁוב","H7725","V-Qal-Perf-3ms",{morphOnly:true});
he("rest","JOS.4.3","הנחתם","נוח","H5117","V-Hifil-ConjPerf-2mp",{morphOnly:true});
he("border","JOS.18.12 JOS.18.14 JOS.19.14 JOS.19.29","תוצאותי","תּוֹצָאוֹת","H8444","N-FEM-PL-CONSTR",{morphOnly:true,forms:["תוצאתי","תוצאותי"]});
he("place-cohort","ISA.41.22","נשימה","שׂים","H7760","V-Qal-Cohort-1cp",{morphOnly:true});
he("place-imper","JER.13.1","שמת","שׂים","H7760","V-Qal-ConjPerf-2ms",{morphOnly:true});
he("place-imperf","JER.40.4","אשים","שׂים","H7760","V-Qal-Imperf-1cs",{morphOnly:true});
he("bury","1KI.2.31","קברת","קבר","H6912","V-Qal-ConjPerf-2ms",{morphOnly:true});
he("bring","2SA.14.10","הבאת","בוא","H935","V-Hifil-ConjPerf-2ms",{morphOnly:true});
he("rise","2KI.9.2","הקמת","קום","H6965","V-Hifil-ConjPerf-2ms",{morphOnly:true});
function selective(t,g,d){
 if(t.coordinates.length!==1||d.codes.length>1)return null;
 const ref=t.coordinates[0],f=norm(d.surface,d.language),l=norm(d.lemma,d.language),kind=t.kind;
 const matches=selectRules.filter(r=>r.lang===d.language&&r.refs.includes(ref)&&[r.surface,...(r.forms||[])].some(x=>norm(x,r.lang)===f)&&(!r.pointed||shape(r.pointed,r.lang)===shape(d.surface,r.lang))&&(!l?r.allowMissingLemma:l===norm(r.lemma,r.lang))&&(!r.morphOnly||kind==="morph"));
 if(matches.length!==1)return null;const r=matches[0];
 if(kind==="strong"&&(d.code||d.absence)||kind==="lemma"&&d.lemma)return null;
 if(d.code&&kind!=="morph"&&d.code!==r.code&&!(r.components||[]).includes(d.code)&&!(r.alternatives||[]).includes(d.code))return null;
 const value=kind==="strong"?r.classification||r.code:kind==="lemma"?r.lemma:kind==="morph"?r.morph:null;
 if(!value)return null;
 const origin=kind==="strong"&&r.classification?"classification":"reconstructed";
 return {value,reason:"adjudicacion-selectiva-r04-"+r.id,origin,system:kind==="strong"?(r.classification?"SN-R04 clasificación segmentaria":"Strong tradicional"):"SN-R04 reconstrucción gramatical",sources:[self(t),{edition:"Referencia léxica y análisis de forma",alignment:"selective-r04",rule:r.id,url:r.urls?.[ref]||r.url,reference:ref,sourceForm:d.surface,code:r.code,components:r.components||[],classification:r.classification||null}]};
}
function validSelectiveSource(e,w){const r=selectRules.find(x=>x.id===w?.rule);return r&&w.alignment==="selective-r04"&&w.edition==="Referencia léxica y análisis de forma"&&r.refs.includes(e.coordinates[0])&&w.reference===e.coordinates[0]&&w.url===(r.urls?.[w.reference]||r.url)&&w.code===r.code&&same(w.components,r.components||[])&&w.classification===(r.classification||null)&&e.reason==="adjudicacion-selectiva-r04-"+r.id;}
function selectiveAllowed(e,dict,codes){const r=selectRules.find(x=>x.id===e.sources[1].rule);return r&&(!r.code||dict.entries[r.code]?.length||r.morphOnly)&&(!r.components||r.components.every(c=>dict.entries[c]?.length))&&(e.kind==="morph"||codes.every(c=>c===r.code||(r.components||[]).includes(c)||(r.alternatives||[]).includes(c)));}

function decide(t,g,d,dict,compare,witnesses){
 const hold=reason=>({reason}),k=t.kind,l=d.language,src=self(t),form=d.surface;
 if(g.fields.some(f=>f.kind===k||k==="morph"&&f.kind==="morphAdditional")||(g.correction?.complements||[]).some(f=>f.kind===k&&!f.referenceOnly))return hold("campo-previo-preservado");
 if(k==="lemmaTranslit"&&d.lemma){const v=romanize(d.lemma,l);if(v)return {value:v,reason:"romanizacion-r02-lema",origin:"derived",system:SYSTEM,sourceForm:d.lemma,sources:[src]}}
 if(t.coordinates.length!==1||!norm(d.surface,l)||d.codes.length>1)return hold("reserva-o-ancla-ambigua");
 const all=witnesses.filter(w=>validWitness(w,t,g)&&!(w.symbol&&w.code)),context=all.filter(w=>w.alignment!=="direct-residual-exact"),contextEditions=new Set(context.map(w=>w.edition)),ws=all.filter(w=>w.alignment!=="direct-residual-exact"||!contextEditions.has(w.edition)),coded=ws.filter(w=>G.validCode(w.code||"",l)),codes=uniq(coded.map(w=>w.code)),lemmas=uniq(ws.filter(w=>w.lemma&&!w.affix).map(w=>shape(w.lemma,l)));
 const sd=selective(t,g,d);if(sd&&selectiveAllowed({...sd,kind:k},dict,codes))return sd;
 const fd=familyDecision(t,g,d);if(fd){const rule=RULES[fd.sources[1].rule];if(dict.entries[rule.code]?.length&&codes.every(c=>c===rule.code||rule.alternatives.includes(c)))return fd;}
 const take2=(value,sources,system,origin="external",reason="cotejo-contextual-r02-"+k)=>({value,reason,origin,system,sources:[src,...sources]});
 const bounds=ws.map(w=>({w,b:bound(w,d)})).filter(x=>x.b),boundLemmas=uniq(bounds.map(x=>S.letters(x.b.lemma,l)));
 if(!codes.length&&!d.code&&bounds.length&&boundLemmas.length===1&&(!d.lemma||S.letters(d.lemma,l)===boundLemmas[0])){
  const h=bounds.find(x=>x.w.alignment!=="direct-residual-exact")||bounds[0];
  if(k==="lemma"&&!d.lemma)return take2(h.b.lemma,[h.w],h.w.system,"external","lema-afijo-identificado-r02");
  if(k==="morph"&&G.validMorph(h.w.morph))return take2(h.w.morph,[h.w],h.w.system);
  if(k==="strong"&&!d.absence)return take2(h.b.classification,[h.w],h.w.system,"classification","afijo-ligado-r02");
 }
 const comp=context.find(w=>compound(w,d));
 if(comp&&!codes.length&&!d.code&&k==="strong"&&!d.absence)return take2(COMPOUND_CLASS,[comp],comp.system,"classification","expresion-compuesta-r02");
 // Authoritative contextual lemma even where one source lacks a Strong tag.
 if(k==="lemma"&&!d.lemma&&context.length){const ls=context.filter(w=>w.lemma&&!w.affix&&S.strict(w.lemma,l)&&!w.components?.length||w.lemma&&!w.affix&&w.components?.length===1&&S.strict(w.lemma,l));const us=uniq(ls.map(w=>shape(w.lemma,l)));if(us.length===1&&codes.length<=1&&(!d.code||!codes.length||codes[0]===d.code)){const x=ls[0];if(x&&(x.code&&G.validCode(x.code,l)&&dict.entries[x.code]?.length||l==="grc"&&x.edition==="MorphGNT"))return take2(x.lemma,[x],x.system)}}
 // Morphology is admissible when a contextual source explicitly identifies
 // the same lemma, even if the Strong numbering remains contested.
 if(k==="morph"&&d.lemma){const morphs=context.filter(w=>w.lemma&&shape(w.lemma,l)===shape(d.lemma,l)&&G.validMorph(w.morph||"")&&(!d.code||!w.code||w.code===d.code));for(const sys of ["STEP-TAHOT-ETCBC","MorphGNT-CCAT","Robinson"]){const a=morphs.filter(w=>w.system===sys);if(a.length&&uniq(a.map(w=>w.morph)).length===1)return take2(a[0].morph,a,sys)}}

 if(codes.length>1||d.code&&codes.some(x=>x!==d.code))return hold("conflicto-directo-de-codigos");
 const code=d.code||codes[0],rows=(dict.entries[code]||[]).filter(w=>S.strict(w.lemma,l)),known=Boolean(d.lemma),match=known&&code&&(lexOK(compare(code,d.lemma))||rows.some(w=>shape(w.lemma,l)===shape(d.lemma,l))||coded.some(w=>w.lemma&&shape(w.lemma,l)===shape(d.lemma,l)));
 const other=known&&lemmas.some(v=>v!==shape(d.lemma,l)),agreed=uniq(coded.map(w=>w.edition)).length>=2;
 // Exact written occurrence plus a corroborating lemma/lexicon or two
 // source editions with agreement. No silent replacement of a known lemma.
 const identity=Boolean(code&&rows.length&&(match||agreed&&!other&&known||!known&&agreed));
 const take=(value,sources,system)=>({value,reason:"cotejo-directo-r02-"+k,origin:"external",system,sources:[src,...sources]});
 if(k==="strong"&&!d.code&&!d.absence&&identity&&coded.length)return take(code,coded,"Strong tradicional");
 if(k==="lemma"&&!d.lemma&&code&&rows.length){
  const explicit=ws.filter(w=>(w.code===code||l==="grc"&&!w.code)&&w.lemma&&!w.affix&&rows.some(x=>shape(x.lemma,l)===shape(w.lemma,l)));
  const vals=uniq(explicit.map(w=>shape(w.lemma,l)));
  if(vals.length===1&&(agreed||d.code||uniq(explicit.map(w=>w.edition)).length>=2)&&explicit.length)return take(explicit[0].lemma,uniq([...explicit,...coded]),explicit[0].system);
  const vals2=uniq(rows.map(w=>txt(w.lemma)));if(vals2.length===1&&agreed&&coded.length)return take(vals2[0],coded,"Diccionario Strong local");
 }
 if(k==="morph"&&identity&&known){
  const eligible=ws.filter(w=>(w.code===code||l==="grc"&&!w.code&&w.lemma&&shape(w.lemma,l)===shape(d.lemma,l))&&G.validMorph(w.morph||"")&&(!w.lemma||shape(w.lemma,l)===shape(d.lemma,l)||agreed));
  for(const sys of uniq(["OSHM","STEP-TAHOT-ETCBC","MorphGNT-CCAT","Robinson",...eligible.map(w=>w.system).filter(Boolean)])){const xs=eligible.filter(w=>w.system===sys),vs=uniq(xs.map(w=>w.morph));if(vs.length===1)return take(vs[0],uniq([...xs,...coded]),sys)}
 }
 return hold(ws.length?"evidencia-directa-insuficiente-o-conflictiva":"sin-coincidencia-directa-de-ocurrencia");
}
function complement(g,e){
 if(e.sources[1]?.alignment==="selective-r04"){
  const d=descriptor(g,true),candidate=selective(e,g,d),old=g.correction||{};
  ensure(candidate&&candidate.value===e.value&&candidate.origin===e.origin&&candidate.system===e.system&&same(candidate.sources,e.sources)&&!g.fields.some(f=>f.kind===e.kind||e.kind==="morph"&&f.kind==="morphAdditional")&&!(old.complements||[]).some(f=>f.kind===e.kind&&!f.referenceOnly),"Adjudicación selectiva no reproducible.");
  const reservation=old.reservation?{...old.reservation,missing:old.reservation.missing.filter(k=>k!==e.kind)}:null,correction={...old,reservation:reservation?.missing.length?reservation:null};
  if(e.origin==="classification"){ensure(e.kind==="strong"&&!d.code&&!d.absence,"Clasificación contradictoria.");return {...g,correction:{...correction,absence:{reason:e.value,provenance:"COR-13-R04",classification:true,sources:e.sources,componentCodes:e.sources[1].components}}};}
  // The only exception to the single-token lemma constraint is a selected,
  // fully verified multiword lemma, whose individual parts must be valid.
  if(e.kind==="lemma"&&/[\s־]/u.test(e.value)){ensure(e.value.split(/[\s־]+/u).every(x=>S.strict(x,g.language)),"Lema compuesto inválido.");return {...g,correction:{...correction,complements:[...(old.complements||[]),{kind:e.kind,value:e.value,sources:e.sources,referenceOnly:false,origin:e.origin,provenance:"COR-13-R04",system:e.system,note:"Lema compuesto reconstruido; no es transcripción de LBLA."}]}};}
  const out=M.complement(g,e),f=out.correction.complements.at(-1);f.provenance="COR-13-R04";f.note="Reconstrucción selectiva basada en forma, lema y pasaje; no es transcripción de LBLA. Fuente: "+e.sources[1].url;return out;
 }

 if(e.origin==="classification"){
 const d=descriptor(g,true),w=e.sources[1],old=g.correction||{};ensure(e.kind==="strong"&&!d.code&&!d.codes.length&&!d.absence&&!g.fields.some(f=>f.kind==="strong")&&validWitness(w,e,g)&&(e.value===COMPOUND_CLASS?compound(w,d):bound(w,d)?.classification===e.value),"Clasificación no reproducible.");
 const reservation=old.reservation?{...old.reservation,missing:old.reservation.missing.filter(k=>k!=="strong")}:null;return {...g,correction:{...old,absence:{reason:e.value,provenance:"COR-13-R04",classification:true,sources:e.sources,...(e.value===COMPOUND_CLASS?{componentCodes:uniq(w.components.map(p=>p.code))}:{})},reservation:reservation?.missing.length?reservation:null}};
 }
 if(e.origin==="derived")ensure(e.kind==="lemmaTranslit"&&e.system===SYSTEM&&descriptor(g,true).lemma===e.sourceForm&&romanize(e.sourceForm,g.language)===e.value,"Romanización no reproducible.");
 else if(e.origin==="reconstructed"){const candidate=familyDecision(e,g,descriptor(g,true));ensure(candidate&&candidate.value===e.value&&candidate.system===e.system&&candidate.reason===e.reason&&same(candidate.sources,e.sources),"Adjudicación no reproducible.");}
 else{const ws=e.sources.slice(1);ensure(e.origin==="external"&&ws.length&&ws.every(w=>validWitness(w,e,g)),"Prueba de ocurrencia inválida.");if(e.kind==="strong")ensure(ws.some(w=>w.code===e.value),"Strong sin ocurrencia.");if(e.kind==="morph")ensure(ws.some(w=>w.morph===e.value&&w.system===e.system),"Morfología sin ocurrencia.");if(e.kind==="lemma"&&e.reason==="lema-afijo-identificado-r02")ensure(ws.some(w=>bound(w,descriptor(g,true))?.lemma===e.value),"Lema de afijo inválido.");}
 const out=M.complement(g,e),f=out.correction.complements.at(-1);f.provenance="COR-13-R04";f.note=e.origin==="reconstructed"?"Reconstrucción lingüística mediante adjudicación de familia; no equivale a un dato documentado en la edición LBLA original. Fuente: "+e.sources[1].url:e.origin==="derived"?"Romanización del lema generado.":"Cotejo directo de la ocurrencia; se conserva el documento LBLA original y la nomenclatura de la fuente.";return out;
}
async function apply(P,r,p,v,layer){
 const es=layer?.byParagraph.get(r.file+":"+p.ordinal);if(!es)return v;const by=new Map();for(const e of es){const a=by.get(e.markerNode)||[];a.push(e);by.set(e.markerNode,a)}
 let seen=0;const items=[];for(const g of v.items){const group=by.get(g.markerNode);if(!group){items.push(g);continue}const h=await sha(P,G.state(g));let x=g;for(const e of group){ensure(e.stateSha256===h&&e.block===id(r)&&same(e.coordinates,r.coords)&&e.marker===g.marker&&e.language===g.language,"Marcador modificado.");x=complement(x,e);seen++}items.push(x)}ensure(seen===es.length,"Destino ausente.");return {...v,items};
}
async function verify(P,c,latest,parent,cert){
 ensure(parent&&await sha(P,parent.cert)===PARENT_SHA&&parent.cert.reservations.length===352,"Activa primero COR-13-R03.");
 ensure(cert?.schema===SCHEMA&&cert.collection===c.o.m.id&&cert.parentActivationSha256===PARENT_SHA&&cert.dictionarySha256===c.dictionary.identity.sha256&&Array.isArray(cert.entries)&&Array.isArray(cert.reservations),"Respaldo incompatible.");
 const expected=new Map(parent.cert.reservations.map(e=>[loc(e),e])),byParagraph=new Map(),seen=new Set(),resolved=blank(),remaining=blank(),markers=new Set(),allMarkers=new Set();let derived=0,classified=0,reconstructed=0;
 for(const e of [...cert.entries,...cert.reservations]){const k=loc(e),old=expected.get(k);ensure(old&&!seen.has(k)&&e.block===old.block&&same(e.coordinates,old.coordinates)&&e.sourceSha256===old.sourceSha256&&e.sourceSha256===c.o.m.files[e.file]?.sha256&&hex(e.stateSha256),"Campo no pertenece a la reserva COR-13-R03.");seen.add(k);allMarkers.add(markerLoc(e));}
 for(const e of cert.entries){ensure(typeof e.value==="string"&&e.value&&["external","derived","classification","reconstructed"].includes(e.origin)&&Array.isArray(e.sources)&&e.sources[0]?.edition==="LBLA-interlineal"&&e.sources[0].file===e.file&&e.sources[0].markerNode===e.markerNode&&e.sources[0].sourceSha256===e.sourceSha256,"Complemento sin referencia.");if(e.origin==="derived"){ensure(e.kind==="lemmaTranslit"&&e.system===SYSTEM&&romanize(e.sourceForm,e.language)===e.value&&e.sources.length===1,"Romanización inválida.");derived++}else if(e.sources[1]?.alignment==="selective-r04"){ensure(e.sources.length===2&&e.coordinates.length===1&&validSelectiveSource(e,e.sources[1])&&selectiveAllowed(e,c.dictionary.pack,[]),"Evidencia selectiva inválida.");if(e.origin==="reconstructed")reconstructed++;}else if(e.origin==="reconstructed"){ensure(e.coordinates.length===1&&e.sources.length===2&&validFamilySource(e,e.sources[1])&&c.dictionary.pack.entries[e.sources[1].code]?.length,"Fuente léxica inválida.");reconstructed++;}else ensure(e.coordinates.length===1&&e.sources.length>=2&&e.sources.slice(1).every(w=>validSource(w,e)),"Fuente inválida.");if(e.origin==="classification"){ensure(e.kind==="strong"&&[CLASS,STEP_CLASS,COMPOUND_CLASS].includes(e.value),"Clasificación inválida.");classified++;}else if(e.kind==="strong")ensure(G.validCode(e.value,e.language)&&c.dictionary.pack.entries[e.value]?.length&&e.sources.some(w=>w.code===e.value),"Strong inválido.");if(e.kind==="morph")ensure(G.validMorph(e.value)&&(e.origin==="reconstructed"||e.sources.some(w=>w.morph===e.value&&w.system===e.system)),"Morfología inválida.");resolved[e.kind]++;const p=e.file+":"+e.paragraph,a=byParagraph.get(p)||[];a.push(e);byParagraph.set(p,a)}
 for(const e of cert.reservations){ensure(typeof e.reason==="string"&&e.reason,"Reserva sin motivo.");remaining[e.kind]++;markers.add(markerLoc(e))}
 const s=cert.stats;ensure(seen.size===352&&allMarkers.size===206&&same(s.resolvedBySlot,resolved)&&same(s.remainingBySlot,remaining)&&KINDS.every(k=>resolved[k]+remaining[k]===BASE[k])&&s.pendingFields===cert.reservations.length&&s.pendingMarkers===markers.size&&s.resolvedMarkers===206-markers.size&&s.readerMarkersReplayed===206&&s.readerFieldsReplayed===352&&s.newComplements===cert.entries.length-classified&&s.classifiedWithoutStrong===classified&&s.derivedTransliterations===derived&&s.reconstructedComplements===reconstructed&&s.primaryCoveragePercent===100*(677840-markers.size)/677840,"Saldo no conciliado.");return {cert,byParagraph};
}
async function readActive(key,c,T,P,latest,parent){const binding=c.o.m.id+ACTIVE,record=await T.read(binding);if(!record)return null;const cert=await T.unseal(key,binding,record);ensure(await sha(P,cert)===record.digest,"Huella local distinta.");return verify(P,c,latest,parent,cert)}
const api={SCHEMA,ACTIVE,PARENT_SHA,BASE,KINDS,SYSTEM,sha,loc,markerLoc,descriptor,makeEntry,dictIndex,romanize,contextualWitnesses,segmentEvidence:PARENT.segmentEvidence,decide,complement,apply,verify,readActive};
if(typeof module==="object"&&module.exports)module.exports=api;else root.SNBDA_COR13_R04=api;
})(globalThis);
