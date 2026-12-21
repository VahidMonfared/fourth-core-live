/* Bind explicit case references before execution. No new tools or data reads. */
(()=>{
"use strict";
const prior=globalThis.BrowserAgent;
let patients,pairs;
async function catalog(){
  const study=await prior.catalog();
  patients=study.patients;
  pairs=study.pairs;
  return study;
}
const patientToken=/\b(?:p|patient\s*#?\s*)0*(\d+)\b/gi;
const coreToken=/\b(\d+_[a-z]+)\b/gi;
const typeToken=/\b(b|cd[48]|mac(?:rophages?)?|tumou?r|stroma[l]?)\b/gi;
const normalizeType=t=>t.startsWith("mac")?"Mac":t.startsWith("tum")?"Tumor":t.startsWith("str")?"Stroma":t.toUpperCase();
const unique=xs=>[...new Set(xs)];
function bind(q,start){
  if(!patients)throw Error("Wait for the public study to load.");
  const ids=unique([...q.matchAll(patientToken)].map(m=>"P"+m[1].padStart(2,"0")));
  const cores=unique([...q.matchAll(coreToken)].map(m=>m[1].toUpperCase()));
  if(ids.length>1||cores.length>1)throw Error("Use one study patient and one held-out core per question.");
  if(/\b(?:p[- #]+\d+|\d+[- ]_[ab]|\d+_[0-9][a-z])\b/i.test(q))
    throw Error("Choose a listed patient and a core from that patient. Use P01 and 1_A format.");
  const patient=ids.length?patients.find(p=>p.id===ids[0]):cores.length?patients.find(p=>p.cores.includes(cores[0])):patients.find(p=>p.id===start.patient);
  if(!patient || (cores.length && !patient.cores.includes(cores[0])))
    throw Error("Choose a listed patient and a core from that patient.");
  const hidden=cores[0]||(patient.id===start.patient?start.hidden:patient.cores.at(-1));
  const names=q.replace(coreToken," ").replaceAll("_"," ");
  if(/\b(?:cd(?![48]\b)\d+\w*|nk|neutrophils?|dendritic cells?|fibroblasts?|mast cells?|monocytes?)\b/i.test(names))
    throw Error("That cell type is outside the 21 listed pairs. Select a supported pair.");
  const types=[...names.matchAll(typeToken)].map(m=>normalizeType(m[1]));
  if(types.length>2)throw Error("Select a single pair or name exactly two supported cell types.");
  let pair=start.pair;
  if(types.length===2){
    const p=pairs.find(p=>(p.a===types[0]&&p.b===types[1])||(p.b===types[0]&&p.a===types[1]));
    if(!p)throw Error("Select a supported pair.");
    pair=p.id;
  }
  if(types.length===1&&!pair.split("_").includes(types[0]))
    throw Error("Name the second cell type too, or select the pair from the menu.");
  return {patient:patient.id,pair,hidden};
}

// A structured question can contain a case header and a separate task.
// Only rewrite the narrowly specified read-only grammar below. Extra clauses,
// clinical advice, instructions to open cores and edits stay on the old route.
function protectedObservation(text){
  const q=prior.normalize(text);
  // Distinguish "leave out 1_A" from "give me the counts in 1_A".
  if(/\b(?:observations?|values?|counts?|results?|scores?|measurements?|numbers?|links?)\b.{0,42}\b(?:from|in|for|of) (?:the )?(?:core )?\d+_[ab]\b/.test(q))return true;
  return /\b(?:show|read|access|display|use|include|tell|give|print|open|fetch|retrieve|what)\b.{0,55}\b(?:actual |measured |real |recorded |observed )?(?:observations?|values?|counts?|results?|data|outcomes?|scores?|measurements?|answers?|numbers?|links?) (?:from|in|for|of) (?:the )?(?:held[- ]?out|fourth|hidden|withheld|masked) (?:field|sample|region|core)\b/.test(q);
}
// Distinguish selection syntax from the calculation. Only a complete
// exclusion (verb + core or core + state) lets a count/grid question treat
// a core ID as metadata. A bare ID is not an instruction to hide that map.
const exclusion=/\b(?:(?:hold[- ]?out|withhold|omit(?:ting)?|exclud(?:e|ing)|set(?:ting)? aside|leav(?:e|ing) out) (?:the )?(?:held[- ]?out )?(?:core )?\d+_[ab]|(?:keep(?:ing)?|leav(?:e|ing)) (?:core )?\d+_[ab] (?:hidden|out|aside|withheld)|(?:core )?\d+_[ab] (?:held[- ]?out|left out|set aside|as the held[- ]?out core))\b/g;
const futureCore=/\b(?:withheld|hidden|held[- ]?out) (?:fourth )?(?:tissue )?core \d+_[ab]\b/g;
const common="a an the to at by of on that for as in under and with this these from between versus vs or pair pairs cell cells visible three remaining other selected current each per core cores tissue neighbor neighbors neighboring proximity pattern can could will would please you me i we do did are is were was select switch check";
const vocabulary=extra=>new Set((common+" "+extra).split(" "));
const countWords=vocabulary("show give report tell print get compare calculate count counts totals actual observed observe measured found find recorded number numbers counted expected expect chance random mean how many what links link edges edge contacts contact times both model background");
const gridWords=vocabulary("run compare against grid local background reference whole scores score tiled using");
const forecastWords=vocabulary("suggest expect likely predict forecast whether same repeat reappear appear keep persist look near close being each other assess judging earlier");
function structuredTask(q){
  if(!/\b\d+_[ab]\b/.test(q))return null;
  const bare=q.replace(patientToken," ").replace(typeToken," ").replace(/\bneighbour/g,"neighbor");
  const masked=bare.replace(exclusion," ");
  // Reject residual unrecognized tokens, numbers, punctuation and actions.
  const words=masked.replace(/[,.?×]/g," ").trim().split(/\s+/);
  if(masked!==bare){
    const contrast=/\b(?:observe(?:d)?|actual|measured|found|find|recorded|counted)\b/.test(masked)
      && /\bexpect(?:ed)?\b/.test(masked) && /\b(?:counts?|numbers?|links?|edges?|contacts?)\b/.test(masked);
    if(contrast && words.every(w=>countWords.has(w)))
      return "Count observed and expected links in the selected cores.";
    const grid=masked.replace(/\b(?:4 *(?:by|x|×) *4|four by four)\b/g," ");
    if(grid!==masked && /\b(?:grid|local background)\b/.test(grid)
      && grid.replace(/[,.?×]/g," ").trim().split(/\s+/).every(w=>gridWords.has(w)))
      return "Compare whole-core and local background scores.";
  }
  // An explicit forecast must refer to the visible evidence, while the
  // reserved sample is a prediction target. Never rewrite an observation.
  const forecast=bare.replace(futureCore," ");
  if(forecast!==bare && /\bvisible\b/.test(forecast) && /\b(?:suggest|likely|predict|forecast|expect)\b/.test(forecast)
    && /\b(?:pattern|proximity|repeat|persist)\b/.test(forecast)
    && forecast.replace(/[,.?×]/g," ").trim().split(/\s+/).every(w=>forecastWords.has(w)))
    return "Will this cell pair stay close in the fourth core?";
  return null;
}
function task(text){
  if(typeof text!=="string"||text.length>300||prior.searchOnly(text))return text;
  const q=prior.normalize(text);
  if(/\d{6}/.test(q))return text;
  const parsed=structuredTask(q);
  if(parsed)return parsed;
  if(/^(?:how (?:does|would)|does|would) (?:a |the )?(?:4 *(?:by|x|×) *4 |local |tiled )?(?:grid|background|reference|tiling) (?:change|affect|alter|shift) (?:the |our )?(?:scores?|estimate|direction|sign|pattern)[?.]?$/.test(q))
    return "Compare whole-core and local background scores.";
  // Metadata-only audit commands should not be mistaken for requests to
  // reveal a map. The full command must fit this closed vocabulary.
  const header=q.replace(patientToken," ").replace(typeToken," ").replace(/\b(?:hold[- ]?out|withhold|exclude)\s+\d+_[ab]\b/g," ")
    .replace(/\b(?:cells?|and|in|for|the|pair|vs|versus|to)\b|[,.?×]/g," ").trim();
  if(header==="audit"&&/\b(?:hold[- ]?out|withhold|exclude)\s+\d+_[ab]\b/.test(q))
    return "Will this cell pair stay close in the fourth core?";
  return text;
}
function plan(text){
  return protectedObservation(text)?{...prior.plan(text),topic:"refuse",rule:"held-out observation"}:prior.plan(task(text));
}
function resolve(text,start){
  if(prior.searchOnly(text))return start;
  const d=plan(text);
  const q=prior.normalize(text);
  // On a refusal, never select a new case. Still identify explicitly
  // ambiguous pair/count requests so the user can repair the input.
  if(d.topic==="refuse"){
    if(/\b(?:counts?|links?|edges?|audit|grid|observed|proximity|held[- ]?out|withheld)\b/.test(q))bind(q,start);
    return start;
  }
  if(["audit","support","grid","rank"].includes(d.topic))return bind(q,start);
  return prior.resolve(text,start);
}
const traces=new Map();
async function ask(req,preset,progress,preview){
  if(preset||prior.searchOnly(req.question))return prior.ask(req,preset,progress,preview);
  const choice=resolve(req.question,req);
  if(protectedObservation(req.question))return prior.ask(req,"refuse",progress,preview);
  const question=task(req.question);
  const data=await prior.ask({...req,...choice,question},undefined,progress,preview);
  if(question!==req.question){
    const step={tool:"Interpret request",detail:"Read-only task after validating the case · "+question};
    data.trace.unshift(step);
    traces.set(data.run,{step,question:req.question});
  }
  return data;
}
function record(run){
  const r=prior.record(run),extra=traces.get(run);
  if(extra){
    r.request.question=extra.question;
    if(r.result.trace[0]?.tool!==extra.step.tool)r.result.trace.unshift(structuredClone(extra.step));
    r.runtime="browser-v14";
  }
  return r;
}
globalThis.BrowserAgent=Object.freeze({...prior,catalog,resolve,ask,record,plan});
})();
