/* Fourth Core validation explorer. Contains no forecasts or benchmark measurements. */
(() => {
"use strict";
const format = new Intl.NumberFormat("en-US");
const number = n => format.format(n);
const decimal = x => Number(x).toLocaleString("en-US",{minimumFractionDigits:1,maximumFractionDigits:1});
const pct = v => (v*100).toFixed(1)+"%";
const fraction = (n,d) => d ? pct(n/d) : "—";
const ratio = (n,d) => number(n)+" / "+number(d);
const parts = ["correct","wrong","uncheckable"];
const labels = ["Verified correct","Wrong direction","Uncheckable","Held for review"];
const tasks = {4:"Primary task",3:"Replication",2:"Transport"};
const sections = {agents:"Agent workflows",cloud:"Routing only",http:"Local HTTP",mcp:"MCP burst",fast:"16-client comparison"};
const escape = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const button = (id,value,label,active) => `<button type="button" data-${id}="${escape(value)}" aria-pressed="${active}">${escape(label)}</button>`;
const option = (value,label) => `<option value="${escape(value)}">${escape(label)}</option>`;
const named = name => typeof name==="string" && name.trim().length>0;
const integer = x => Number.isSafeInteger(x) && x>=0;
const positive = x => Number.isFinite(x) && x>=0;
const complete = m => m && integer(m.issued) && parts.every(k=>integer(m[k])) && parts.reduce((s,k)=>s+m[k],0)===m.issued;
function verify(ok,reason) {
  if(!ok) throw Error("Invalid study data · "+reason);
}
function validate(data) {
  verify(Array.isArray(data?.panels) && data.panels.length && data.platform,"study");
  const seen=new Set();
  for (const p of data.panels) {
    const id=JSON.stringify([p.k,p.source]);
    verify([2,3,4].includes(p.k) && named(p.source) && !seen.has(id),"cohort");
    seen.add(id);
    verify(integer(p.people) && p.people>0 && p.fields===p.people*p.k && integer(p.cells),"population");
    verify(Array.isArray(p.models) && p.models.length>1,"models");
    const m=p.models[0], budget=p.fields*8;
    verify(new Set(p.models.map(r=>r.name)).size===p.models.length,"model identifiers");
    for (const r of p.models) {
      verify(named(r.name) && complete(r) && r.issued===budget,"eight-slot denominator");
      if (r.ci95!=null) {
        verify(Array.isArray(r.ci95) && r.ci95.length===2 && r.ci95.every(x=>positive(x) && x<=1)
          && r.ci95[0]<=r.ci95[1],"interval");
      }
    }
    verify(complete(p.gate) && integer(p.gate.types) && p.gate.types<=15 &&
      parts.every(k=>p.gate[k]<=m[k]),"score gate");
    verify(integer(p.perfect) && p.perfect<=p.fields && p.perfect*8<=m.correct &&
      integer(p.ceiling) && p.ceiling<=budget && p.ceiling>=m.correct,"attainable slots");
  }
  for (const key of Object.keys(sections)) {
    const rows=data.platform[key]??[];
    verify(Array.isArray(rows),"software tests");
    for(const r of rows) {
      if(["http","mcp"].includes(key)) verify(integer(r.clients) && r.clients>0,"client count");
      else verify(named(r.name),"configuration");
      if(["http","mcp","fast"].includes(key)) verify(positive(r.rate) && positive(r.p95),"service benchmark");
      else {
        verify(positive(r.ms) && integer(r.correct),"task benchmark");
        if(key==="agents") {
          verify(integer(r.total) && r.total>0 && r.correct<=r.total,"workflow outcomes");
          if(r.unaided!=null) verify(integer(r.unaided) && r.unaided<=r.total,"unaided workflows");
          if(r.denied!=null) verify(integer(r.denied) && r.denied<=24,"denials");
        } else verify(integer(r.calls) && r.correct<=100 && integer(r.refused) && r.refused<=20,"router outcomes");
      }
    }
  }
  return data;
}

// Preserve the thickness of each stream at both ends. Label spacing is extra white space.
function flows(p,gated) {
  const m=p.models[0], r=gated?p.gate:m, values=parts.map(k=>r[k]);
  if(gated) values.push(m.issued-r.issued);
  const h=256, stack=104, gap=(h-stack)/values.length;
  let cursor=0;
  return values.map((n,i)=>{
    const size=stack*n/m.issued;
    const start=(h-stack)/2+cursor, end=gap*(i+.5)+cursor;
    cursor+=size;
    const curve=`M8 ${start} C112 ${start} 158 ${end} 270 ${end} v${size} C158 ${end+size} 112 ${start+size} 8 ${start+size} Z`;
    return {n,i,size,start,end,curve,mid:(end+size/2)/h};
  });
}
function forecast(p,gated) {
  const primary=p.models[0], gate=p.gate, active=gated?gate:primary;
  const rows=flows(p,gated);
  const interval=primary.ci95?primary.ci95.map(pct).join(" – "):null;
  const stat=gated?"Correct among retained":"Correct per issued slot";
  const rate=fraction(active.correct,active.issued);
  const detail=gated?(active.issued?
    `${fraction(active.correct,primary.issued)} of the original slots remain correct after gating.`:
    "No scores passed the gate. Conditional yield is undefined."):
    (interval?"95% interval · "+interval:"No interval reported for this group.");
  const headline=`<h3>${stat}</h3>
    <strong class="yield">${rate}</strong>
    <p class="denominator">${number(active.correct)} correct of ${number(active.issued)} ${gated?"retained":"issued"}</p>
    <p class="interval">${detail}</p>`;
  const paths=rows.map(({n,i,size,start,end,curve})=>n?`
    <g class="stream c${i}"><path d="${curve}"/>
      <rect x="0" y="${start}" width="8" height="${size}"/>
      <rect x="270" y="${end}" width="8" height="${size}"/></g>`:"").join("");
  const rivers=`<div class="stream-start"><b>${number(primary.issued)}</b> slots</div>
    <svg viewBox="0 0 278 256" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>
    <ul class="stream-labels">${rows.map(({n,i,mid})=>`<li class="c${i}" style="top:${mid*100}%">
      <b>${number(n)}</b><span>${labels[i]}</span></li>`).join("")}</ul>`;
  const caption=gated?
    `The gate sets aside ${number(primary.correct-gate.correct)} correct, ${number(primary.wrong-gate.wrong)} wrong and ${number(primary.uncheckable-gate.uncheckable)} uncheckable forecasts.`:
    `Each band shows its share of all slots. Wrong and uncheckable forecasts both cost a slot.`;
  const bound=(label,value,detail)=>`<div><dt>${label}</dt><dd>${value}<span>${detail}</span></dd></div>`;
  const bounds=bound("Perfect shortlists",ratio(p.perfect,p.fields),"fields with all eight correct")+
    bound("Support ceiling",fraction(p.ceiling,primary.issued),number(primary.issued-p.ceiling)+" slots impossible to verify even with ideal selection")+
    bound("90% gate coverage",fraction(gate.issued,primary.issued),number(gate.issued)+" slots retained across "+number(gate.types)+" pair types");
  return {headline,rivers,caption,bounds,
    announcement:`${p.k-1} visible fields of ${p.k}, ${p.source}. ${stat} ${rate}. ${active.correct} of ${active.issued}.`};
}

function axis(rows) {
  const nums=rows.flatMap(r=>[r.correct/r.issued,...(r.ci95??[])]);
  // Zoom the interval chart only. Slot composition always starts at zero.
  const lo=Math.max(0,Math.floor((Math.min(...nums)-.015)*20)/20);
  const hi=Math.min(1,Math.ceil((Math.max(...nums)+.015)*20)/20);
  return {lo,hi,position:x=>100*(x-lo)/(hi-lo)};
}
function comparison(p,slots,selected) {
  const rows=p.models, base=rows[0], scale=axis(rows);
  const rowMarker=r=>scale.position(r.correct/r.issued);
  const refPos=rowMarker(base);
  const ticks=Array.from({length:5},(_,i)=>scale.lo+(scale.hi-scale.lo)*i/4);
  const render=r=>{
    const label=escape(r.name), score=fraction(r.correct,r.issued);
    const chosen=r.name===selected;
    const bars=slots?parts.map((key,j)=>`<span class="c${j}" style="width:${100*r[key]/r.issued}%"></span>`).join(""):`
      <i class="guide" style="left:${refPos}%"></i>
      ${r.ci95?`<i class="whisker" style="left:${scale.position(r.ci95[0])}%;width:${scale.position(r.ci95[1])-scale.position(r.ci95[0])}%"></i>`:""}
      <i class="point" style="left:${rowMarker(r)}%"></i>`;
    const value=slots?
      parts.map((key,j)=>`<span class="c${j}"><span class="sr">${labels[j]} </span>${number(r[key])}</span>`).join("") :
      `<b>${score}</b> <span>${r.ci95?r.ci95.map(pct).join(" – "):"No interval"}</span>`;
    return `<div class="model-row ${r===base?"primary":chosen?"selected":""}" role="row">
      <div role="rowheader">${label}</div>
      <div class="measure" aria-hidden="true">${bars}</div>
      <div class="values" role="cell">${value}</div></div>`;
  };
  const legend=slots?parts.map((_,j)=>`<span class="c${j}">${labels[j]}</span>`).join(""):"";
  const axisTicks=slots?"":ticks.map(t=>`<span>${Number((100*t).toFixed(2))}%</span>`).join("");
  return `<div class="model-chart ${slots?"composition":"forest"}" role="table" aria-label="${slots?"Outcomes by model":"Yield and 95% intervals by model"}">
    <div class="model-row plot-head" role="row">
      <span role="columnheader">Model</span><div class="scale" aria-hidden="true">${axisTicks}</div>
      <div class="values" role="columnheader">${slots?legend:"Yield &nbsp; · &nbsp; 95% interval"}</div>
    </div>${rows.map(render).join("")}</div>`;
}
function difference(p,reference) {
  const other=p.models.find(m=>m.name===reference) || p.models[1], base=p.models[0];
  const changes=parts.map((k,j)=>{
    const n=base[k]-other[k];
    return `<span><b>${n>0?"+":n<0?"−":""}${number(Math.abs(n))}</b> ${["correct","wrong","uncheckable"][j]}</span>`;
  });
  return changes.join(" ");
}

const context={
  agents:["Can the controller finish the whole request?",
    "The same local tools handled 64 authorized CRC audits and 24 prohibited or malformed requests. Success requires the expected evidence, escalation when needed and a human stop, or a correct refusal.",
    "Completion includes policy enforcement. Unaided counts exclude corrections by the guard. Denials count blocked requests out of 24. Timing is the median for valid requests."],
  cloud:["Can the model route a question?",
    "The same 100 authored English and Persian prompts were assigned to five intent labels. The comparison uses a Windows laptop CPU and a GitHub-hosted Ubuntu CPU.",
    "Correct refusals are out of 20 unsupported prompts and are included in the routing score. Calls count model invocations. Hybrid timing excludes local cue matching. Hardware and runtimes differ. No commercial model API was tested."],
  http:["How does the local service handle more clients?",
    "One local HTTP worker processes case requests, returns three visible cell maps and exports the matching record. Every fifth request ranks all 21 cell pairs.",
    "One verified workflow includes the analysis, export and response checks. p95 is the time within which 95% of successful workflows finished. Model routing was disabled."],
  mcp:["How does a burst of tool calls behave?",
    "The local supervisor shares one Model Context Protocol session across concurrent workflows. Each level repeats 140 structured requests on public CRC examples.",
    "The check covers gate, challenge and review roles with an explicit human stop. Each short burst has a different workload from HTTP. It cannot estimate sustained capacity."],
  fast:["What changes at 16 simultaneous clients?",
    "A separate replay compares the service implementations at the same concurrency. Read completed workflows per second alongside the time taken by slower requests.",
    "These local measurements depend on the host, service configuration and request mix. See the study report for the exact replay protocol."]
};
function platform(key,rows) {
  const [title,description,note]=context[key];
  const task=key==="agents"||key==="cloud";
  const agents=key==="agents";
  const maxRate=task?1:Math.max(1,...rows.map(r=>r.rate));
  const maxTime=Math.max(1,...rows.map(r=>task?r.ms:r.p95));
  const bar=(n,limit,value)=>`<div class="rail"><i style="width:${(100*n/limit).toFixed(4)}%"></i></div><b>${value}</b>`;
  const row=(name,a,b,detail="",head=false)=>`<div class="service-row ${head?"plot-head":""}" role="row">
    <div role="${head?"columnheader":"rowheader"}">${name}${detail}</div>
    <div class="meter" role="${head?"columnheader":"cell"}">${a}</div>
    <div class="meter time" role="${head?"columnheader":"cell"}">${b}</div></div>`;
  const head=row(task||key==="fast"?"Configuration":"Clients",agents?"Completed":task?"Correct routes":"Verified / second",
    agents?"Valid median · ms":task?"Mean · ms / query":"p95 · ms","",true);
  const rendered=rows.map(r=>{
    const name=escape(r.name??r.clients);
    const total=agents?r.total:100;
    const value=task?r.correct/total:r.rate;
    const duration=task?r.ms:r.p95;
    const extra=agents?[r.unaided!=null?"Unaided "+ratio(r.unaided,total):"",r.denied!=null?"Denied "+ratio(r.denied,24):""].filter(Boolean).join(" · "):
      task?number(r.calls)+" model calls · Correct refusals "+ratio(r.refused,20):"";
    return row(name,bar(value,maxRate,task?ratio(r.correct,total):decimal(r.rate)),
      bar(duration,maxTime,decimal(duration)),extra?"<small>"+extra+"</small>":"");
  }).join("");
  return `<h3>${title}</h3><p>${description}</p>
    <div class="service-plot" role="table" aria-label="${title}">${head}${rendered}</div>
    <p class="footnote">${note}</p>`;
}

function checkQuality(data) {
  const {cases,checks,errors,forecast:f,stale:s,earlier:a,release:r,pqa:q,examples}=data;
  const valid=(k,n)=>integer(k)&&integer(n)&&k<=n;
  verify(integer(cases)&&cases>0&&valid(errors,cases)&&checks===cases*3*8,"measurement checks");
  verify(complete({...f,issued:f.total})&&valid(f.total,cases)&&f.total>f.uncheckable,"issued decisions");
  verify(valid(s.detected,s.attempts-s.identical)&&s.attempts===cases&&integer(s.identical),"substitutions");
  verify(valid(a.verified,a.n)&&valid(a.correctRefusals,a.totalRefusals)&&a.totalRefusals<=a.n,"earlier prompts");
  verify(r.runs===cases&&valid(r.no_confirmation_blocked,r.runs)&&valid(r.mutations_blocked,r.precheck)&&
    integer(r.postcheck_failures_caught),"review checks");
  verify(q.n>=100&&valid(q.correct,q.n)&&valid(q.accepted,q.n)&&valid(q.retainedCorrect,q.accepted)&&
    valid(q.maybeDetected,q.maybeTotal)&&q.maybeTotal<=q.n&&q.maybeTotal>0&&q.maybeTotal<=500&&
    positive(q.macroF1)&&q.macroF1<=1&&valid(q.withEvidence,100)&&valid(q.withoutEvidence,100),"PubMedQA scores");
  verify(Array.isArray(examples)&&examples.length===6&&new Set(examples.map(e=>String(e.pmid))).size===6,"example list");
  for(const e of examples) verify(named(e.question)&&/^\d{1,9}$/.test(e.pmid)&&
    [e.answer,e.reference].every(s=>["yes","no","maybe"].includes(s)),"example labels");
  return data;
}

function qualityLedger({cases,checks,errors,forecast:f,stale,earlier:a,release:r}) {
  const checked=f.total-f.uncheckable;
  const outcomes=parts.map(k=>`<i style="width:${100*f[k]/f.total}%"></i>`).join("");
  return `<div class="quality-columns">
    <section>
      <p class="eyebrow">A &nbsp; / &nbsp; Reporting visible evidence</p>
      <h3>${number(errors)} <span>cases with a mismatch</span></h3>
      <p>The earlier CRC browser produced ${number(checks)} numeric comparisons over ${number(cases)} case audits. An independent reconstruction from the author’s cell coordinates checked counts and scores.</p>
      <p class="quality-detail"><b>Could a stale number slip through?</b> Swapping in a different pair’s measurements changed ${number(stale.attempts-stale.identical)} records. The check caught ${number(stale.detected)}. Another ${number(stale.identical)} swaps produced identical values.</p>
      <p class="footnote">Earlier browser version · ${ratio(a.verified,a.n)} authored questions passed, including ${ratio(a.correctRefusals,a.totalRefusals)} required refusals. These checks cover specific outputs only.</p>
    </section>
    <section>
      <p class="eyebrow">B &nbsp; / &nbsp; Forecasting the hidden region</p>
      <h3>${number(f.wrong)} <span>wrong directions</span></h3>
      <p>The original CRC rule issued ${number(f.total)} forecasts and deferred ${number(cases-f.total)}. It agreed with the hidden region in ${ratio(f.correct,checked)} checkable reports (${fraction(f.correct,checked)}).</p>
      <div class="quality-outcomes" aria-hidden="true">${outcomes}</div>
      <div class="quality-counts">${parts.map((k,i)=>`<div><b>${number(f[k])}</b>${labels[i]}</div>`).join("")}</div>
      <p class="footnote">Counting all issued forecasts, including uncheckable ones, ${fraction(f.correct,f.total)} were verified correct.</p>
    </section></div>
    <details><summary>What stopped a report in simulated human review?</summary>
      <p>The software blocked ${ratio(r.no_confirmation_blocked,r.runs)} attempts without confirmation and ${ratio(r.mutations_blocked,r.precheck)} deliberate changes to visible evidence. It also caught ${number(r.postcheck_failures_caught)} verification failures after confirmation. These are scripted checks of the release rule.</p>
    </details>`;
}

function reader(q) {
  const dots=Array.from({length:q.maybeTotal},(_,i)=>i<q.maybeDetected?"<i></i>":"<span></span>").join("");
  const width=n=>(100*n/q.n)+"%";
  return `<div>
    <p class="eyebrow">C &nbsp; / &nbsp; Reading abstracts</p>
    <h3>Did Qwen spot uncertainty?</h3>
    <p>On the official PubMedQA test, local Qwen2.5 3B matched <b>${ratio(q.correct,q.n)}</b> reference labels (${fraction(q.correct,q.n)}). Macro F1 was ${q.macroF1.toFixed(3)}.</p>
    <div class="maybe"><div class="maybe-grid" aria-hidden="true">${dots}</div>
      <div><strong>${ratio(q.maybeDetected,q.maybeTotal)}</strong> reference “maybe” answers identified</div></div>
    <p class="reader-note">Each dot represents a reference “maybe”. The model gave a definite answer on ${number(q.maybeTotal-q.maybeDetected)} of them.</p>
    </div><div>
    <h4>When two prompts must agree</h4>
    <p>Keep a response only when the same model gives the same definite answer to both prompts.</p>
    <div class="accept-bar" aria-hidden="true">
      <i style="width:${width(q.retainedCorrect)}"></i><i style="width:${width(q.accepted-q.retainedCorrect)}"></i>
    </div>
    <div class="reader-key"><span>${number(q.retainedCorrect)} correct</span>
      <span>${number(q.accepted-q.retainedCorrect)} wrong</span><span>${number(q.n-q.accepted)} deferred</span></div>
    <p><b>${fraction(q.retainedCorrect,q.accepted)} correct among retained answers</b> at ${fraction(q.accepted,q.n)} coverage. Only ${number(q.accepted)} of ${number(q.n)} questions received an answer.</p>
    <p class="reader-note">On the first 100 questions, the primary prompt matched the original key ${number(q.withEvidence)} times with excerpts and ${number(q.withoutEvidence)} times without them. The task allowed only yes, no or maybe.</p>
    </div>`;
}

function mountQuality(doc,data) {
  const {examples,pqa}=checkQuality(data);
  const get=id=>doc.querySelector("#"+id);
  get("checks").innerHTML=qualityLedger(data);
  get("reading-score").innerHTML=reader(pqa);
  get("example-steps").innerHTML=examples.map((_,i)=>button("example",i,String(i+1),!i)).join("");
  const buttons=Array.from(doc.querySelectorAll("[data-example]"));
  const reveal=get("check-label");
  const reference=get("example-reference");
  const status=get("example-match");
  const link=get("example-source");
  let example;
  const label=s=>s[0].toUpperCase()+s.slice(1);
  function show(visible) {
    reveal.setAttribute("aria-expanded",String(visible));
    reveal.textContent=visible?"Hide reference":"Show reference";
    reference.hidden=!visible;
    reference.textContent=visible?label(example.reference):"";
    const match=example.answer===example.reference;
    status.textContent=visible?(match?"The recorded answer matches the reference.":"The recorded answer differs from the reference."):"";
    status.className=match?"matched":"missed";
  }
  function selectExample(i) {
    example=examples[i];
    buttons.forEach((b,j)=>b.setAttribute("aria-pressed",String(j===i)));
    get("example-count").textContent="Example "+(i+1)+" / "+examples.length+" · Topic paraphrase";
    get("example-text").textContent=example.question;
    get("example-model").textContent=label(example.answer);
    link.href="https://pubmed.ncbi.nlm.nih.gov/"+example.pmid+"/";
    link.textContent="PubMed "+example.pmid+" ↗";
    show(false);
  }
  buttons.forEach((b,i)=>{ b.onclick=()=>selectExample(i); });
  reveal.onclick=()=>show(reference.hidden);
  selectExample(0);
  get("quality-body").hidden=false;
}

function mount(doc,data) {
  validate(data);
  const find=s=>doc.querySelector(s);
  const all=s=>Array.from(doc.querySelectorAll(s));
  const write=(id,html)=>{find(id).innerHTML=html;};
  const mark=(attr,value)=>all("[data-"+attr+"]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset[attr]===String(value))));
  const bind=(attr,fn)=>all("[data-"+attr+"]").forEach(b=>{b.onclick=()=>fn(b.dataset[attr]);});
  const {panels,platform:tests}=data;
  const available=Array.from(new Set(panels.map(p=>p.k))).sort((a,b)=>b-a);
  const allowed=Object.keys(sections).filter(k=>tests[k]?.length);
  let k=available[0], p=panels.find(x=>x.k===k), gate=false, slots=false;
  const select=find("#cohort"), reference=find("#reference");
  function renderDiagram(){
    mark("view",gate?"gate":"all");
    const values=forecast(p,gate);
    write("#headline",values.headline);
    write("#rivers",values.rivers);
    write("#bounds",values.bounds);
    find("#flow-caption").textContent=values.caption;
    find("#announcement").textContent=values.announcement;
  }
  function renderComparison(){
    mark("chart",slots?"slots":"intervals");
    find("#comparison-context").textContent=`${p.source} · ${k-1} of ${k} fields visible · ${number(p.models[0].issued)} issued slots per method before gating. ${slots?"Counts include all slots.":"Dots show the fraction verified correct. Lines show 95% intervals where available."}`;
    write("#comparison-plot",comparison(p,slots,reference.value));
    write("#delta",difference(p,reference.value));
  }
  function renderCohort(){
    p=panels.find(x=>x.k===k && x.source===select.value);
    const old=reference.value;
    write("#reference",p.models.slice(1).map(m=>option(m.name,m.name)).join(""));
    if (p.models.slice(1).some(m=>m.name===old)) reference.value=old;
    find("#panel-label").textContent=`${tasks[k]} · ${p.source}`;
    find("#population").textContent=`${number(p.people)} ${p.people===1?"person":"people"}   /   ${number(p.fields)} fields   /   ${number(p.cells)} cells`;
    find("#gate-explainer").textContent=k===2?
      "The gate keeps shortlisted calls with score ≥0.90. With just one visible field there is no omission check.":
      "The gate keeps shortlisted calls with score ≥0.90 whose direction survives removal of each visible field in turn. Empty slots stay empty.";
    renderDiagram();
    renderComparison();
  }
  function taskChange(value){
    k=Number(value);
    const subset=panels.filter(x=>x.k===k);
    const old=select.value;
    write("#cohort",subset.map(x=>option(x.source,x.source)).join(""));
    if(subset.some(x=>x.source===old)) select.value=old;
    mark("task",k);
    renderCohort();
  }
  function serviceChange(key){
    mark("bench",key);
    write("#service-content",platform(key,tests[key]));
    find("#service-announcement").textContent=context[key][0];
  }
  write("#tasks",available.map(n=>button("task",n,`${n-1} → ${n}`,n===k)).join(""));
  bind("task",taskChange);
  bind("view",mode=>{gate=mode==="gate";renderDiagram();});
  bind("chart",mode=>{slots=mode==="slots";renderComparison();});
  select.onchange=renderCohort;
  reference.onchange=renderComparison;
  taskChange(k);
  find("#platform").hidden=allowed.length===0;
  if(allowed.length){
    write("#benchmarks",allowed.map(key=>button("bench",key,sections[key],key===allowed[0])).join(""));
    bind("bench",serviceChange);
    serviceChange(allowed[0]);
  }
}
if(typeof module!=="undefined" && module.exports) {
  module.exports={validate,forecast,flows,comparison,difference,axis,platform,mount,checkQuality,mountQuality};
  return;
}
async function boot(){
  const loading=document.querySelector("#loading");
  const error=document.querySelector("#error");
  const results=document.querySelector("#results");
  loading.hidden=false;
  error.hidden=true;
  results.hidden=true;
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),20000);
  try {
    const response=await fetch("./evidence/v5_public.json",{signal:controller.signal,cache:"no-cache"});
    if(!response.ok) throw Error("Study unavailable");
    mount(document,await response.json());
    try{
      const archive=await fetch("./evidence/v5_examples.json",{signal:controller.signal,cache:"no-cache"});
      if(!archive.ok) throw Error("Quality examples unavailable");
      mountQuality(document,await archive.json());
    } catch {
      document.querySelector("#quality-error").hidden=false;
    }
    results.hidden=false;
    if(typeof location!=="undefined" && ["#quality","#platform","#comparison"].includes(location.hash))
      document.querySelector(location.hash).scrollIntoView();
  } catch {
    error.hidden=false;
  } finally {
    clearTimeout(timer);
    loading.hidden=true;
  }
}
document.querySelector("#retry").onclick=boot;
boot();
})();
