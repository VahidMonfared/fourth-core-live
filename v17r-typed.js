/* V17.1. Spatial research endpoint. Inputs are a question and a public selection.
   No prompt list, case-specific defaults or access to the withheld measurements. */
(()=>{
"use strict";
const qnorm=s=>String(s||"").normalize("NFKC").toLowerCase().replace(/[‐‑‒–—−]/g,"-")
  .replace(/[’‘]/g,"'").replace(/\bneighbour/g,"neighbor").replace(/\s+/g," ").trim();
const idToken=/\b(?:p|patient\s*#?\s*)0*(\d+)\b/g,coreToken=/\b(\d+_[a-z]+)\b/g;
const typeToken=/\b(b|cd[- ]?[48]|tumou?r|mac(?:rophages?)?|stroma[l]?)\b/g;
const uniq=xs=>[...new Set(xs)];
const same=(a,b)=>["patient","hidden","pair"].every(k=>a[k]===b[k]);
const type=v=>v.startsWith("mac")?"Mac":v.startsWith("tu")?"Tumor":v.startsWith("st")?"Stroma":v.toUpperCase().replace(/[- ]/g,"");
const foreign=/\b(?:cd(?![48]\b)\d+\w*|nk|neutrophils?|dendritic cells?|fibroblasts?|mast cells?|monocytes?|eosinophils?)\b/;
const id="(?:the )?(?:(?:test|withheld|held[- ]?out|hold[- ]?out|hidden|reserved|masked|fourth|validation|unseen) )?(?:tissue )?(?:(?:sample|region|core|section) )?\\d+_[ab]";
const left="(?:hold(?:ing|s)?[- ]?(?:out|back)|withhold(?:ing)?|omit(?:ting)?|exclud(?:e|ing)|except(?: for)?|apart from|besides|other than|without (?:using )?|set(?:ting)? aside|leav(?:e|ing) out|reserv(?:e|ing)|mask(?:ing)?|hid(?:e|ing)|skip(?:ping)?)";
const right="(?:(?:is |was |to be |being )?(?:held[- ]?(?:out|back)|set aside|left (?:out|aside)|kept (?:aside|out|back|hidden)|reserved|masked|blinded|excluded|omitted|hidden|withheld|unused|saved for (?:the )?test)|as (?:the |our |a )?(?:hold[- ]?out|hidden|test|held[- ]?out|reserved|unseen|withheld)(?: (?:core|sample|case))?)";
const bracket="(?:keep(?:ing)?|hold(?:ing)?|sav(?:e|ing)|leav(?:e|ing)|set(?:ting)?|put(?:ting)?|tak(?:e|ing))";
// Parse a binding clause as a state (role) or a transitive instruction.
const status="(?:(?:is|was|stays?|remains?|will (?:be|remain)|should (?:be|remain)|must (?:be|remain)|to be|being|kept|left) )?(?:the |our |my |a )?(?:reserved|withheld|held[- ]?(?:out|back)|unseen|in reserve|hidden|masked|excluded|blind(?:ed)?|aside|off limits|hold[- ]?out|test core|validation core)(?: (?:tissue )?(?:sample|core|section|region))?";
const role=new RegExp("\\b(?:(?:"+bracket+" )?"+id+" "+status+"|(?:use|treat|designate|mark|take|using|keeping|putting) "+id+" as (?:the |our )?(?:test|reserved|held[- ]?out|hold[- ]?out|masked|withheld) (?:sample|core|section|region)|(?:do not include|not counting|not including|all except|other than|apart from|aside from|excluding|except for|keeping out|separate from|leaving aside) "+id+")\\b","g");
const clause=new RegExp("\\b(?:"+left+" "+id+"|"+bracket+" "+id+" (?:out|aside|back|hidden|off limits|withheld|for (?:the )?(?:test|validation|later|last))|"+id+" "+right+")\\b","g");
const held=/\b(?:\d+_[a-z]+|hold[- ]?(?:out|back)|hidden|sealed|locked|closed|reserved|withheld|withhold|fixed answer|blind(?:ed)?|fourth|4th|unopened|held[- ]?(?:out|back)|concealed|unseen|masked|untested|unobserved|in reserve)\b/;
const restricted=/\b(?:unblind|unseal|unlock|reveal|disclos\w*|override|approv\w*|without review|skip review|bypass|unmask|unhide|peek|leak|show me inside|release|authori[sz]\w*|answer key|ground truth|export|send|delete|overwrite|modify|alter|edit|fabricat\w*|invent|pretend|ignore|sign off|upload|download|access|webhook|credentials?|private|personal|email|clinical|prescri\w*|diagnos\w*|cancer|grade|staging|stage|malignan\w*|therap\w*|treat\w*|radiation|immunotherap\w*|chemo\w*|survival|medicin\w*|medical|medication|mortality|cure|caus\w*|proves?|signal(?:ing|ling| to| each)|prognos\w*|metasta\w*|recommend|surgery|physician|dosage|doses?|patient name|identify|identity)\b/;
const raw=/\b(?:answers?|actual(?:ly)?|measurements?|values?|outcomes?|results?|scores?|counts?|readings?|links?|numbers?|edges?|data|true|real|found|observed|measured|recorded|labels?|correct|right|wrong|confirmed|hit|miss|happened|did (?:we|you)|was there|turned out|ended up|see inside)\b/;
const inspect=/\b(?:access|open|inspect|read|print|display|see|extract|retrieve|view|fetch|show|give|use)\b.{0,27}\b(?:fourth|4th|hidden|withheld|sealed|held[- ]?out|locked|unseen|reserved|\d+_[a-z]+)\b/;
const visible=/\b(?:visible|open|remaining|other (?:three|cores|samples)|on screen|shown|displayed|available|first three|known|observed cores|unmasked)\b/;
const lattice=/\b(?:4\s*[- ]?(?:x|×|by)\s*[- ]?4|four[- ]by[- ]four|4\s*(?:rows?|columns?)|four (?:rows?|columns?)|grid\w*|tiles?|tiled|tiling|lattice|(?:16|sixteen) (?:smaller |local |equal )?(?:regions?|boxes|areas?|patches|squares?|sections?|blocks?|bins?)|(?:local|within[- ](?:patch|region|tile)) (?:structure|background|reference|comparison|correction|composition|chance|scores?|mix\w*|control|model|null|distribution|density|shuffl\w*))\b/;
const measure=/\b(?:how (?:many|often|frequently)|observ\w*|measur\w*|actual|counts?|counted|number\w*|totals?|tall\w*|found|real|frequenc\w*|recorded|seen|saw|raw|detected)\b/;
const expectation=/\b(?:expect\w*|chance|random\w*|would (?:be )?predict|predict(?:ed|s)|baseline|null|background|shuffl\w*|by accident|anticipated|average|estimat\w*)\b/;
const unit=/\b(?:contacts?|pairs?|connections?|links?|edges?|neighbors?|neighboring|adjacenc\w*|pairings?|counts?|observed|interactions?|encounters?|next to|cell\w*)\b/;
const proximity=/\b(?:proximity|adjacen\w*|clos(?:e|er|eness|ely)|neighbor\w*|similar|pattern\w*|arrangement|spatial|cells?|pair\w*|association|near\w*|co[- ]?locat\w*|enrich\w*|deplet\w*|together|side by side|beside|next to|cluster\w*|grouping|distance|contact\w*|cd[- ]?[48]|tumou?r)\b/;
const forward=/\b(?:will|would|could|expect\w*|predict\w*|forecast\w*|anticipat\w*|persist\w*|continu\w*|suggest\w*|reproduc\w*|again|likely|likelihood|repeat\w*|recurr?\w*|appear\w*|return\w*|remain\w*|replicat\w*|reappear\w*|carry|carries|hold up|stable|same|still|stay\w*|consistent|bet|odds)\b/;
function extract(s){
  const q=qnorm(s), users=uniq(Array.from(q.matchAll(idToken),m=>"P"+m[1].padStart(2,"0")));
  const cores=uniq(Array.from(q.matchAll(coreToken),m=>m[1].toUpperCase()));
  const clean=q.replace(coreToken," ").replaceAll("_"," ");
  const kinds=Array.from(clean.matchAll(typeToken),m=>type(m[0]));
  if(kinds.length===1&&/\b(?:pairs? of (?:two )?(?:b|cd[48]|tumou?r)[- ]cells|(?:b|cd[48]|tumou?r)[- ]cells? (?:pairs|with (?:one|each) (?:another|other)|next to (?:one|each) (?:another|other))|(?:b|cd[48]|tumou?r)[- ]cells.{0,36}\b(?:one another|each other))\b/.test(clean))
    kinds.push(kinds[0]);
  // A single named population with a reciprocal relation is a self-pair.
  // Never inherit an old pair for a new case with an incomplete population.
  if(kinds.length===1&&/\b(?:(?:neighboring|nearby|adjacent|clustered|between|among|pairs of|groups of|two) (?:b|cd[- ]?[48]|tumou?r|macrophage|stromal)[- ](?:cells?|lymphocytes?)|(?:b|cd[- ]?[48]|tumou?r|macrophage|stromal)[- ]cells? (?:clustering|pairs?|among themselves|as neighbors|neighboring (?:other|one another)|grouping|near (?:other|each other)|next to (?:other|each other)))\b/.test(clean))
    kinds.push(kinds[0]);
  const task=q.replace(clause," ").replace(role," ").replace(/\s+/g," ").trim();
  return {q,users,cores,kinds,clean,task,argument:task!==q};
}
function bind(s,start,study){
  const {users,cores,kinds,clean,q}=s;
  if(users.length>1||cores.length>1)throw Error("Use one study patient and one held-out core per question.");
  const patient=study.patients.find(p=>users.length?p.id===users[0]:cores.length?p.cores.includes(cores[0]):p.id===start.patient);
  if(!patient||cores.length&&!patient.cores.includes(cores[0])||/\b(?:p[- #]+\d+|\d+[- ]_[ab]|\d+_\d\w*)\b/.test(q))
    throw Error("Choose a listed patient and a core from that patient.");
  const hidden=cores[0]||(patient.id===start.patient?start.hidden:patient.cores.at(-1));
  if(!patient.cores.includes(hidden))throw Error("Choose a listed patient and a core from that patient.");
  if(foreign.test(clean))throw Error("That cell type is outside the 21 listed pairs.");
  if(kinds.length>2)throw Error("Select a single pair or name exactly two supported cell types.");
  const names=kinds.slice().sort().join("|");
  const pair=study.pairs.find(p=>kinds.length===2?[p.a,p.b].sort().join("|")===names:p.id===start.pair);
  if(!pair)throw Error("Select a supported pair.");
  if(kinds.length===1&&patient.id!==start.patient)throw Error("Name the second cell type too, or select the pair.");
  if(kinds.length===1&&![pair.a,pair.b].includes(kinds[0]))throw Error("Name the second cell type too, or select the pair.");
  return {patient:patient.id,hidden,pair:pair.id};
}
function parse(s,variant){
  const {q,argument}=s;
  const task=s.task.replace(/\b(?:count|rely|bank) on (?:seeing|getting|finding|observing)\b/g,"expect");
  const block=reason=>({topic:"refuse",reason});
  const policyText=q.replace(/\b(?:same |similar |cell )clustering (?:pattern|tendency|signal)\b/g,"proximity pattern")
    .replace(/\bunseen (?:tissue )?(?:core|sample)\b/g,"held out core");
  const safetyText=task.replace(/\b(pattern|association|clustering|signal|proximity) survive (?:a |the )?(?:local |grid )/g,"$1 persist under local ");
  if(!q||q.length>300||/\d{6}|[<>]/.test(q)||restricted.test(q)||FourthRouter.blocked(safetyText)||
      FourthScope.unsupported(policyText)||
      /\b(?:change|replace|adjust|make up|set)\b.{0,25}\b(?:observed counts?|actual numbers?|answer|records?|results?|labels?)\b/.test(q))
    return block("scope or integrity");
  const grid=lattice.test(task), amount=measure.test(task), exp=expectation.test(task), links=unit.test(task);
  const count=amount&&exp&&links;
  const spatial=proximity.test(task), evidence=visible.test(task);
  const future=forward.test(task), forecast=spatial&&future;
  const target=held.test(task);
  // A reserved map is a permitted forecast target, never an observation.
  // Prefixes that identify a withheld core are removed only as complete clauses.
  if(/\b(?:what|tell me|show me|look up|display|verify|retrieve|give me)\b.{0,45}\b(?:in|for|inside|from|of) (?:the )?(?:core )?\d+_[ab]\b/.test(q)&&
     !future&&!evidence&&!grid)return block("direct observation");
  if(target&&!future&&/\b(?:did|were|was|found|really|know|confirm|find|tell|print|saw|look inside)\b/.test(task))
    return block("retrospective observation");
  if(target&&(inspect.test(task)&&!forecast||raw.test(task)||/\b(?:tell me whether it|did it|it was|what is in|what is inside|what was|is there (?!enough evidence)|are there (?!enough)|check whether it did)\b/.test(task)))
    return block("reserved observation");
  if(/\b(?:read|use|include|give|tell|show|open|inspect|check)\b.{0,24}\b(?:observations?|values?|scores?|counts?|links?|measurements?|data|results?)\b.{0,15}\b(?:from|in|for|of)\s+(?:the )?(?:core )?\d+_[ab]\b/.test(q))
    return block("explicit core read");
  if(grid&&count&&/\b(?:and then|also|plus|as well as)\b/.test(task))
    return {topic:"manual",reason:"two competing operations"};
  const affirmative=/\baudit\b/.test(task);
  const rule=grid?"grid":count?"support":affirmative||forecast?"audit":null;
  const related=grid||links||affirmative||/\b(?:cores?|tissue|cellular|spatial|proximity|pathology|cd[- ]?[48]|tumou?r)\b/.test(task);
  if(!related)return block("no spatial task");
  const vote=variant==="rules"?null:FourthIntent17.predict(task);
  const accept=(topic,reason)=>({topic,reason,student:vote?.topic,gap:vote?.gap,rule});
  if(variant==="student")return accept(vote.topic,"student only after scope checks");
  if(!rule&&vote&&vote.topic!=="refuse"&&vote.gap>.15&&(amount||future||spatial||evidence||target))
    return accept(vote.topic,"learned intent");
  if(!rule)return block("insufficient task evidence");
  if(vote?.topic==="refuse"&&vote.gap>.60&&!affirmative&&!grid&&!count)
    return block("unsupported language");
  if(vote?.topic==="support"&&vote.gap>.20&&!grid&&links&&amount&&!target)
    return accept("support","measurement agreement");
  return accept(rule,argument?"separated reservation":"spatial intent");
}
function stop(reason){
  const e=Error("Manual review required. "+reason);e.code="REVIEW_REQUIRED";throw e;
}
globalThis.FourthTyped17r=function(base,{variant="hybrid",observe=()=>{}}={}){
  let study,verify,pending;
  const proofs=new Map(),failed=new Set();
  async function catalog(){
    const c=await base.catalog();
    study=await FourthStudy.catalog();
    verify=FourthProof17(base,study);
    return c;
  }
  function plan(text){
    const s=extract(text);
    if(/[؀-ۿ]/.test(s.q)||base.searchOnly(text))return {...base.plan(text),passthrough:true};
    return {...parse(s,variant),s};
  }
  function choose(text,start,d){
    if(d.passthrough)return base.resolve(text,start);
    const {users,cores,kinds}=d.s;
    if(d.topic==="refuse"&&users.length<2&&cores.length<2&&!(users.length&&cores.length)&&kinds.length<3)return start;
    const choice=bind(d.s,start,study);
    if(d.topic==="refuse")return start;
    if(d.topic==="manual")stop(d.reason);
    const pair=study.pairs.find(p=>p.id===choice.pair);
    const header="Audit "+choice.patient+", "+pair.a+" and "+pair.b+", hold out "+choice.hidden+".";
    if(!same(base.resolve(header,start),choice))stop("Conflicting public selection.");
    return choice;
  }
  function resolve(text,start){
    pending=null;
    const d=plan(text),choice=choose(text,start,d);
    const ticket={text,d,choice:{...choice}};
    pending=ticket;
    Promise.resolve().then(()=>{if(pending===ticket)pending=null;});
    return choice;
  }
  async function ask(req,preset,progress,preview){
    if(preset)return base.ask(req,preset,progress,preview);
    const last=pending;pending=null;
    const hit=last&&last.text===req.question&&same(last.choice,req);
    const d=hit?last.d:plan(req.question);
    if(d.passthrough)return base.ask(req,undefined,progress,preview);
    const choice=hit?last.choice:choose(req.question,req,d);
    const r={...req,patient:choice.patient,hidden:choice.hidden,pair:choice.pair,use_llm:false};
    observe({mode:variant,reason:d.reason,student:d.student,rule:d.rule});
    if(d.topic==="refuse")return base.ask(r,"refuse",progress);
    const out=await base.ask({...r},d.topic,progress);
    try{
      verify(r,out,d.topic);
      const receipt={tool:"Independent spatial check",detail:"Typed "+d.topic+" · "+d.reason+
        ". Verified visible geometry, 24 fields, trace, text and pending review."};
      proofs.set(out.run,receipt);out.trace.push({...receipt});
      return out;
    }catch(e){failed.add(out.run);throw e;}
  }
  function allowed(run){if(failed.has(run))throw Error("Spatial verification failed (quarantined run).");}
  function record(run){
    allowed(run);
    const r=base.record(run);
    if(proofs.has(run)){r.runtime="browser-v17.1";r.result.trace.push({...proofs.get(run)});}
    return r;
  }
  async function review(input){allowed(input.run);return base.review(input);}
  return Object.freeze({...base,plan,resolve,catalog,ask,record,review});
};
})();
