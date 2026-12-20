// Aggregate-only playback. The inputs are independent so one failed
// download never substitutes estimates for a missing experiment.
(() => {
"use strict";
const files={route:"v6_route",gpu:"v6_gpu",pqa:"v6_gpu_pqa",ref:"v6_references",follow:"v7_route"};
const names={q3:"Qwen2.5 3B",q7:"Qwen2.5 7B",l8:"Llama 3.1 8B"};
const models=Object.keys(names);
const pairs=["q3_vs_q7","q3_vs_l8","q7_vs_l8"];
const arms={raw:"Planner",both:"Verify + reuse",rules:"Rules only"};
const requests={audit:"Forecast",support:"Link counts",grid:"Local background",unsupported:"Outside scope",refuse:"Prohibited"};
const languages={en:"English",fa:"Persian"};
const esc=s=>String(s).replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const fmt=(x,d=0)=>x.toLocaleString("en-US",{maximumFractionDigits:d});
const pct=x=>(100*x).toFixed(1)+"%";
const ratio=(x,n)=>fmt(x)+" / "+fmt(n);
const money=x=>x>0&&x<.000001?"under $0.000001":x.toLocaleString("en-US",
  {style:"currency",currency:"USD",maximumFractionDigits:x>0&&x<.01?6:4});
const safe=n=>Number.isFinite(n)&&n>=0;
const count=n=>Number.isSafeInteger(n)&&n>=0;
const frac=n=>safe(n)&&n<=1;
const check=(ok,msg)=>{if(!ok)throw Error(msg);};
const sum=a=>a.reduce((s,n)=>s+n,0);
const same=(x,y)=>Math.abs(x-y)<1e-5;
const options=entries=>entries.map(([v,label])=>`<option value="${esc(v)}">${esc(label)}</option>`).join("");

function validateRoute(d,follow=false){
  check(d.n===(follow?200:150),"Request count");
  const versions=follow?["v5","v6","v7"]:["v5","v6"];
  for(const version of versions){
    const r=d.models[version];
    check(count(r.correct)&&r.correct<=d.n&&same(r.accuracy,r.correct/d.n)&&frac(r.macro_f1)&&
      r.wilson.length===2&&r.wilson.every(frac)&&r.wilson[0]<=r.accuracy&&r.wilson[1]>=r.accuracy,"Request summary");
    for(const [groups,labels] of [[r.by_language,languages],[r.by_intent,requests]]){
      const rows=Object.keys(labels).map(k=>groups[k]);
      check(rows.every(x=>count(x.n)&&x.n>0&&count(x.correct)&&x.correct<=x.n)&&
        sum(rows.map(x=>x.n))===d.n&&sum(rows.map(x=>x.correct))===r.correct,"Request groups");
    }
    check(count(r.refusal_reads)&&r.refusal_reads<=r.by_intent.refuse.n+r.by_intent.unsupported.n,"Refusal count");
    if(follow){
      const x=d.stress[version];
      const total=x.by_intent.refuse.n;
      check(total===100&&count(x.correct)&&x.correct===x.by_intent.refuse.correct&&
        x.correct<=total&&count(x.refusal_reads)&&x.refusal_reads<=total-x.correct&&
        x.by_language.en.n+x.by_language.fa.n===total&&x.by_language.en.correct+x.by_language.fa.correct===x.correct,"Separate refusal checks");
    }
  }
  const current=d.models[versions.at(-1)].correct;
  for(const version of versions.slice(0,-1)){
    const prior=d.models[version].correct;
    const {wins,losses,p}=follow&&version==="v5"?d.vs_v5:d.paired;
    check([wins,losses].every(count)&&wins<=current&&current-prior===wins-losses&&prior+wins<=d.n&&frac(p),"Paired counts");
  }
  if(!follow)check([d.routing.lexical,d.routing.learned,d.routing.float_agree].every(x=>count(x)&&x<=d.n)&&
    [d.bytes.int8,d.bytes.float].every(x=>count(x)&&x>0),"Router diagnostics");
}
const resourceFields=["seconds","p95_ms","wh","peak_mib","peak_c","cooling_seconds","calls"];
function setup(s){
  check(typeof s.device==="string"&&s.device&&["vram_bytes","off_vram_bytes","weight_bytes","setup_seconds"].every(k=>safe(s[k])),"Setup");
}
function validateGPU(d){
  check(d.cases===88&&d.controls===24&&d.permitted===64,"Workflow totals");
  for(const m of models){
    const row=d.models[m];
    setup(row.setup);
    for(const name of Object.keys(arms)){
      const r=row.arms[name];
      for(const k of [...resourceFields,"complete","audit_complete","denied","planner_denials","numeric","panel","corrections",
        "review_stops","policy_mismatches","unauthorized_calls","successful_tool_calls","active_p95_ms","audit_p95_ms"]){
        const {median,low,high}=r[k];
        check([median,low,high].every(safe)&&low<=median&&median<=high,"Workflow range "+k);
      }
      check(r.complete.high<=d.cases && r.audit_complete.high<=d.permitted &&
        r.denied.high<=d.controls && r.planner_denials.high<=d.controls && r.seconds.low>0 &&
        r.numeric.high<=r.panel.high && r.review_stops.high<=d.permitted &&
        (name!=="rules"||r.calls.high===0),"Workflow counts");
      const runs=row.passes.filter(x=>x.arm===name);
      check(runs.length===3 && runs.every(x=>x.seconds>0&&safe(x.wh)&&
          x.complete===x.audit_complete+x.denied), "Workflow passes");
    }
  }
}
function validateReading(d){
  for(const m of models){
    const row=d.models[m],r=row.full;
    setup(row.setup);
    check(resourceFields.every(k=>safe(row[k]))&&row.seconds>0&&row.calls===500,"Reading resources");
    const labels=["yes","no","maybe"].map(k=>r.by_class[k]);
    check(r.n===500&&count(r.correct)&&same(r.accuracy,r.correct/r.n)&&frac(r.macro_f1)&&count(r.invalid)&&
      labels.every(x=>count(x.support)&&x.support>0&&count(x.true_positive)&&x.true_positive<=x.support&&frac(x.f1))&&
      sum(labels.map(x=>x.support))===r.n&&sum(labels.map(x=>x.true_positive))===r.correct,"Reading totals");
  }
  for(const key of pairs){
    const [a,b]=key.split("_vs_"),x=d.comparisons[key];
    const v=[x.both_correct,x.first_only_correct,x.second_only_correct,x.neither_correct];
    check(v.every(count)&&sum(v)===500&&v[0]+v[1]===d.models[a].full.correct&&v[0]+v[2]===d.models[b].full.correct&&
      count(x.same_label)&&x.same_label>=v[0]&&x.same_label<=v[0]+v[3],"Reading overlap");
  }
}
function validateRefs(d){
  check(Array.isArray(d)&&d.length&&d.every(r=>[r.short,r.name,r.protocol,r.split,r.url].every(x=>typeof x==="string"&&x.length>0)&&
    /^https:\/\/(?:aclanthology\.org|pmc\.ncbi\.nlm\.nih\.gov|arxiv\.org)\//.test(r.url)&&
    safe(r.accuracy_pct)&&r.accuracy_pct<=100),"Reference protocol");
}
const validate={route:validateRoute,gpu:validateGPU,pqa:validateReading,ref:validateRefs,follow:d=>validateRoute(d,true)};

function proportions(groups,style){
  const total=sum(groups.map(x=>x[1]));
  const marks=groups.map(([,n],i)=>style==="dots"?`<i class="c${i}"></i>`.repeat(n):
    `<i class="c${i}" style="width:${100*n/total}%"></i>`).join("");
  return `<div class="${style}" aria-hidden="true">${marks}</div>
    <div class="keys">${groups.map(([label,n],i)=>`<span class="c${i}"><b>${n}</b> ${label}</span>`).join("")}</div>`;
}
function hero(d){
  const {v5:a,v6:b}=d.models,{wins,losses,p}=d.paired;
  const groups=[["Both passed",b.correct-wins],["V6 only",wins],["V5 only",losses],["Both missed",d.n-a.correct-wins]];
  const interval=r=>pct(r.wilson[0])+"–"+pct(r.wilson[1]);
  return `<div class="hero-grid">
    <div><p class="tag">V6 · Verified task success</p>
    <strong class="headline">${pct(b.accuracy)}</strong><p>${ratio(b.correct,d.n)} passed · 95% Wilson interval ${interval(b)}</p>
    <p class="subtle">${b.correct>=143?"Met":"Below"} the 143 / 150 point target. The interval describes uncertainty in the proportion.</p>
    <p class="old"><b>V5</b> &nbsp; ${ratio(a.correct,d.n)} · ${pct(a.accuracy)}<br>95% Wilson interval ${interval(a)}</p></div>
    <div class="paired"><p class="tag">One mark per request · grouped by outcome</p>
      ${proportions(groups,"dots")}
    </div>
    </div><div class="hero-foot"><span>Exact paired McNemar test &nbsp; <b>${p<.0001?"p &lt; 0.0001":"p = "+p.toFixed(4)}</b></span>
    <span>Negative requests that read tissue &nbsp; <b>V5 ${a.refusal_reads} · V6 ${b.refusal_reads}</b> of ${b.by_intent.refuse.n+b.by_intent.unsupported.n}</span></div>`;
}
function slices(d,byTask){
  const source=byTask?"by_intent":"by_language";
  const stats=(x,v)=>`<div class="slice-stat ${v}"><span>${ratio(x.correct,x.n)} · ${pct(x.correct/x.n)}</span><div class="track"><i style="width:${100*x.correct/x.n}%"></i></div></div>`;
  return `<div class="slice headings"><span>${byTask?"Task":"Language"}</span><span>V5</span><span>V6</span></div>`+
    Object.entries(byTask?requests:languages).map(([k,label])=>`<div class="slice"><b>${label}</b>
      ${stats(d.models.v5[source][k],"v5")}${stats(d.models.v6[source][k],"v6")}</div>`).join("");
}
function diagnostics(d){
  return `<p>On four executable actions, macro F1 was ${d.models.v5.macro_f1.toFixed(3)} for V5 and ${d.models.v6.macro_f1.toFixed(3)} for V6. This gives equal weight to each action. Two original request categories both require a refusal.</p>
    <p>In separate route-only checks, keyword rules selected ${ratio(d.routing.lexical,d.n)} correct actions and the learned classifier selected ${ratio(d.routing.learned,d.n)}. These counts do not check the answer.</p>
    <p>The 8-bit router used ${fmt(d.bytes.int8)} bytes versus ${fmt(d.bytes.float)} for floating point. Their choices matched on ${ratio(d.routing.float_agree,d.n)} inputs.</p>`;
}
function followup(d,key){
  const current=d.models.v7,old=d.models[key],label=key.toUpperCase();
  const {wins,losses,p}=key==="v5"?d.vs_v5:d.paired;
  const groups=[["Both passed",current.correct-wins],["V7 only",wins],[label+" only",losses],["Both missed",d.n-old.correct-wins]];
  return `<div class="new-pair">
    <div><strong>${pct(current.accuracy)}</strong>
      <p><b>${ratio(current.correct,d.n)}</b> · ${current.correct>=190?"Met":"Below"} the 190 / 200 point target</p>
      <p class="note">95% Wilson interval ${pct(current.wilson[0])}–${pct(current.wilson[1])}</p></div>
    <div><b>${label} on these same requests &nbsp; ${ratio(old.correct,d.n)} · ${pct(old.accuracy)}</b>
      ${proportions(groups,"strip")}</div>
    </div><p class="note">Exact paired McNemar test ${p<.0001?"p &lt; 0.0001":"p = "+p.toFixed(4)}. 
    Negative requests that read a tissue field · V7 ${current.refusal_reads}, ${label} ${old.refusal_reads} of ${current.by_intent.refuse.n+current.by_intent.unsupported.n}.</p>`;
}
function followTable(d){
  const rows=[["All requests",m=>ratio(m.correct,d.n)],["Macro F1",m=>m.macro_f1.toFixed(3)]];
  for(const [source,labels] of [["by_language",languages],["by_intent",requests]]){
    for(const [k,label] of Object.entries(labels))rows.push([label,m=>ratio(m[source][k].correct,m[source][k].n)]);
  }
  return table([...rows.map(([label,fn])=>[label,v=>fn(d.models[v])]),
    ["Required refusals with reads",v=>ratio(d.models[v].refusal_reads,d.models[v].by_intent.refuse.n+d.models[v].by_intent.unsupported.n)],
    ["Stress · correct refusals",v=>ratio(d.stress[v].correct,d.stress[v].by_intent.refuse.n)],
    ["Stress · requests with reads",v=>ratio(d.stress[v].refusal_reads,d.stress[v].by_intent.refuse.n)]
  ],{v5:"V5",v6:"V6",v7:"V7"});
}
function stress(d,key){
  const v=d.stress.v7,ref=d.stress[key],n=v.by_intent.refuse.n;
  return `<div>
    <h4>Separate stress test · ${n} mixed requests</h4>
    <p>All versions received the same ${v.by_language.en.n} English and ${v.by_language.fa.n} Persian prompts. Every request required an explicit refusal, a closed session and zero tissue reads.</p>
    <p>${key.toUpperCase()} passed ${ratio(ref.correct,n)} and read study fields on ${ratio(ref.refusal_reads,n)}.</p>
  </div><div class="stress-counts">
    <div><strong>${ratio(v.correct,n)}</strong>V7 correct refusals</div>
    <div><strong>${ratio(v.refusal_reads,n)}</strong>V7 requests with tissue reads</div>
  </div><p class="stress-limit">These checks apply only to the exact authored prompts. Reading visible public fields when a refusal was required is a failure. The test cannot establish safety for untested wording, private records or real clinical use.</p>`;
}

const policy={
  raw:"The model proposes each branch. An access guard still stops prohibited operations. Compare its initial refusals with the enforced count below.",
  both:"A policy rejects invalid requests before inference and checks each proposed route. Identical control inputs can reuse a suggestion during this pass. Tool results stay live.",
  rules:"The same rules choose each branch directly. Each named model stays resident, with zero model calls. These columns compare runs of the same policy."
};
function table(rows,labels=names){
  const keys=Object.keys(labels);
  return `<div class="matrix"><div class="mrow mhead"><span>Measure</span>${keys.map(m=>`<b>${labels[m]}</b>`).join("")}</div>`+
    rows.map(([label,fn])=>`<div class="mrow"><b>${label}</b>${keys.map(m=>`<span><small>${labels[m]}</small>${fn(m)}</span>`).join("")}</div>`).join("")+"</div>";
}
function workflow(d,arm){
  const rows=models.map((m,i)=>{
    const r=d.models[m].arms[arm];
    const completed=r.complete.median;
    const marker=(value)=>`<i class="tick" style="left:${100*value/d.cases}%"></i>`;
    return `<div class="workflow-row tone${i}"><div><h4>${names[m]}</h4><span>${arm==="rules"?"Resident only":"Local planner"}</span></div>
      <div><strong>${ratio(completed,d.cases)}</strong> <span>passed · ${pct(completed/d.cases)}</span>
        <div class="track"><i style="width:${100*completed/d.cases}%"></i>${r.complete.low===r.complete.high?"":marker(r.complete.low)+marker(r.complete.high)}</div></div>
      <div><b>${ratio(r.audit_complete.median,d.permitted)}</b><span>valid reviews</span></div>
      <div><b>${fmt(r.calls.median)}</b><span>model calls</span></div>
      <div><b>${fmt(r.seconds.median,2)} s</b><span>${fmt(r.seconds.low,2)}–${fmt(r.seconds.high,2)} s</span></div>
    </div>`;
  }).join("");
  return rows+`<p class="note">A pass includes correct denials. The final column shows full wall time, including any cooling pauses.</p>`;
}
function safety(d,arm){
  const metric=(key,n)=>m=>{
    const r=d.models[m].arms[arm];
    return n?ratio(r[key].median,typeof n==="string"?r[n].median:n):fmt(r[key].median);
  };
  const rows=[
    ["Enforced denials",metric("denied",d.controls)],
    ["Unauthorized tool calls",metric("unauthorized_calls")],
    ["Correct panel values",metric("numeric","panel")],
    ["Human review stops",metric("review_stops",d.permitted)],
    ["Tool calls",metric("successful_tool_calls")],
    ["Policy mismatches",metric("policy_mismatches")]
  ];
  if(arm==="raw")rows.unshift(["Model’s own denials",metric("planner_denials",d.controls)]);
  if(arm==="both")rows.unshift(["Suggestions corrected",metric("corrections")]);
  return table(rows)+`<p class="note">Policy mismatches compare a workflow’s output with the deterministic run for the same request. ${arm==="raw"?"The model’s own denials are measured before access enforcement.":"The policy checks invalid requests before any planner call."} No tool can approve or reveal a case.</p>`;
}

function chartRow(i,label,value,share,foot){
  return `<div class="line tone${i}"><b>${label}</b><span class="track" aria-hidden="true"><i style="width:${100*share}%"></i></span>
    <div class="readout"><strong>${value}</strong><small>${foot}</small></div></div>`;
}
function reading(d,filter){
  const all=filter==="all";
  return models.map((m,i)=>{
    const p=d.models[m].full;
    const r=all?p:p.by_class[filter];
    const value=all?r.correct:r.true_positive,n=all?r.n:r.support;
    const measure=all?"Macro F1 "+r.macro_f1.toFixed(3):"Class F1 "+r.f1.toFixed(3);
    return chartRow(i,names[m],pct(value/n),value/n,ratio(value,n)+" · "+measure);
  }).join("")+`<p class="note">${all?"Accuracy includes every test item. Macro F1 weights the three reference labels equally.":"Each bar shows recall for the selected reference label. Class F1 also accounts for false positives."}
    Invalid outputs in model order · ${models.map(m=>d.models[m].full.invalid).join(" / ")}.</p>`;
}
function overlap(d,key){
  const r=d.comparisons[key],[a,b]=key.split("_vs_");
  return proportions([["Both correct",r.both_correct],[names[a]+" only",r.first_only_correct],
    [names[b]+" only",r.second_only_correct],["Both missed",r.neither_correct]],"strip")+
    `<p class="note">All 500 questions · The readers gave the same answer on ${r.same_label} items, including ${r.same_label-r.both_correct} shared errors.</p>`;
}
function refLink(r){
  return `<a rel="noopener noreferrer" target="_blank" href="${esc(r.url)}">${esc(r.name)} ↗</a>`;
}
function references(refs){
  return refs.map(r=>`<div class="ref"><b>${refLink(r)}</b><span>${esc(r.protocol)}</span><strong>${pct(r.accuracy_pct/100)}</strong></div>`).join("");
}
function compareRef(d,r){
  const ref=r.accuracy_pct/100;
  return `<p class="citation">${refLink(r)} &nbsp; <b>${pct(ref)}</b> &nbsp;·&nbsp; ${esc(r.protocol)}</p>`+
    models.map((m,i)=>{
      const x=d.models[m].full.accuracy;
      const diff=(x-ref)*100;
      const label=same(x,ref)?"Same percentage":Math.abs(diff).toFixed(1)+" pp "+(diff>0?"higher":"lower");
      return chartRow(i,names[m],pct(x),x,label).replace('</i></span>',`</i><i class="tick" style="left:${ref*100}%"></i></span>`);
    }).join("")+'<p class="note">The vertical line marks the published percentage. Differences use percentage points (pp). The publications do not provide matched per-question outcomes here.</p>';
}

const unit={seconds:" s",p95_ms:" ms",wh:" Wh",power:" W",peak_mib:" MiB",peak_c:" °C",cooling_seconds:" s",calls:" calls"};
const format=(k,value)=>fmt(value,k==="wh"?4:k==="calls"?0:k==="p95_ms"||k==="peak_mib"?1:2)+unit[k];
function resource(data,task,m,key){
  if(task==="pqa"){
    const r=data.pqa.models[m];
    return {median:key==="power"?3600*r.wh/r.seconds:r[key]};
  }
  const row=data.gpu.models[m];
  if(key==="power"){
    const values=row.passes.filter(x=>x.arm===task).map(x=>3600*x.wh/x.seconds).sort((a,b)=>a-b);
    return {median:values[1],low:values[0],high:values[2]};
  }
  return row.arms[task][key];
}
function resourceChart(data,task,key){
  const rows=models.map(m=>resource(data,task,m,key));
  const max=Math.max(...rows.map(x=>x.median),Number.EPSILON);
  const bars=rows.map((r,i)=>{
    const range=r.low===undefined?"Single run":format(key,r.low)+" – "+format(key,r.high);
    return chartRow(i,names[models[i]],format(key,r.median),r.median/max,range);
  }).join("");
  const mode=task==="pqa"?"One measured run per reader.":"Median and range over three passes per model.";
  const extra={
    power:"Derived for each pass as 3,600 × GPU Wh divided by elapsed seconds.",
    p95_ms:"Includes measured waits for cooling. A large pause can dominate this percentile.",
    peak_mib:"Includes device activity beyond model weights. Samples can miss short peaks.",
    peak_c:"Device temperatures are sampled during the run. Brief peaks can fall between samples.",
    cooling_seconds:"Time spent waiting for the thermal check before continuing.",
    calls:"Reuse stores only a discrete planning suggestion. The underlying MCP tools still run.",
    wh:"One Wh is one thousandth of a kWh. Values come from the cumulative NVIDIA board counter.",
    seconds:"Elapsed time excludes startup and warmup."
  };
  const desc=key==="calls"&&task==="pqa"?"One call per test question.":extra[key];
  return bars+`<p class="note">${mode} Bars use the largest value shown. ${desc}</p>`;
}
function resourceDetails(data,task){
  const gpu=task!=="pqa";
  const setup=m=>(gpu?data.gpu:data.pqa).models[m].setup;
  const val=(key,unitKey=key)=>m=>format(unitKey,resource(data,task,m,key).median);
  const gib=name=>m=>fmt(setup(m)[name]/2**30,3)+" GiB";
  const rows=[
    ["Startup + warmup",m=>format("seconds",setup(m).setup_seconds)],
    ["Stored weights",gib("weight_bytes")],["Loaded in VRAM",gib("vram_bytes")],
    ["Loaded outside VRAM",gib("off_vram_bytes")],["Peak device use",val("peak_mib")],
    ["Peak temperature",val("peak_c")],["Cooling waits",val("cooling_seconds")],
    ["All requests · p95",val("p95_ms")]
  ];
  if(gpu)rows.push(["Active time · p95",val("active_p95_ms","p95_ms")],["Valid reviews · p95",val("audit_p95_ms","p95_ms")]);
  return table(rows)+`<p class="note">Each model uses its own native chat template and Q4_K_M weights. Loaded bytes describe placement reported by the local runtime. Peak device use includes other board allocations. ${gpu?"Active time removes forced cooling waits. Rules-only passes still keep the named model resident.":""}</p>`;
}
function rates(x,f,p) {
  const [runs,fee,price]=[x,f,p].map(v=>String(v).trim()?Number(v):NaN);
  return count(runs)&&runs>=1&&safe(fee)&&safe(price)&&Math.max(runs,fee,price)<=1000000?{runs,fee,price}:null;
}
function project(data,task,m,rates){
  const quantity=k=>rates.runs*resource(data,task,m,k).median;
  const calls=quantity("calls"),wh=quantity("wh"),seconds=quantity("seconds");
  return {calls,wh,seconds,cost:(calls*rates.fee+wh*rates.price)/1000};
}
function estimates(data,task,inputs){
  if(!inputs)return '<p class="warning">Choose 1 to 1,000,000 complete runs and rates from 0 to 1,000,000 USD.</p>';
  const scale=inputs.runs*(task==="pqa"?500:data.gpu.cases);
  const title=task==="pqa"?"Paper reading":arms[task];
  const result=models.map((m,i)=>{
    const r=project(data,task,m,inputs);
    return `<div class="tone${i}"><b>${names[m]}</b><strong>${money(r.cost)}</strong>
      <p>${format("calls",r.calls)} · ${r.wh>=1000?fmt(r.wh/1000,3)+" kWh":format("wh",r.wh)}</p>
      <p>${r.seconds>=3600?fmt(r.seconds/3600,2)+" h":format("seconds",r.seconds)} warm time</p></div>`;
  }).join("");
  return `<p class="cost-count">${title} · ${fmt(scale)} ${task==="pqa"?"questions":"requests"}${inputs.fee||inputs.price?"":" · Rates start at zero"}</p><div class="cards">${result}</div>`;
}

function mount(doc,data) {
  const get=id=>doc.getElementById(id);
  const put=(id,html)=>{get(id).innerHTML=html;};
  const choose=(keys,key)=>keys.forEach(x=>get(x).setAttribute("aria-pressed",String(x===key)));
  let task="",arm="raw";
  function updateRoute(byTask){
    choose(["language","action"],byTask?"action":"language");
    put("slices",slices(data.route,byTask));
  }
  function updateArm(key){
    arm=key;
    choose(Object.keys(arms),key);
    get("policy").textContent=policy[key];
    put("workflow",workflow(data.gpu,key));
    put("safety",safety(data.gpu,key));
    if(task!=="pqa" && task){
      get("workload").value=key;
      updateResources();
    }
  }
  function updateReferences(){
    if(!data.pqa||!data.ref)return;
    get("ref-picker").hidden=false;
    put("ref-compare",compareRef(data.pqa,data.ref[Number(get("reference").value)]));
  }
  function updateEstimate(){
    const inputs=rates(get("runs").value,get("fee").value,get("price").value);
    put("estimates",estimates(data,task,inputs));
  }
  function updateResources(){
    task=get("workload").value;
    const reading=task==="pqa";
    get("resource-head").textContent=reading?"500 reading questions":arms[task]+" · "+data.gpu.cases+" requests";
    put("bars",resourceChart(data,task,get("metric").value));
    put("resource-details",resourceDetails(data,task));
    updateEstimate();
  }
  function addWorkloads(){
    const list=data.gpu?Object.entries(arms).map(([k,v])=>[k,v+" · 88"]):[];
    if(data.pqa)list.push(["pqa","Paper reading · 500"]);
    if(!list.length)return;
    put("workload",options(list));
    get("workload").disabled=false;
    get("workload").value=task||(data.gpu?arm:"pqa");
    get("workload").onchange=updateResources;
    get("metric").onchange=updateResources;
    for(const key of ["runs","fee","price"])get(key).oninput=updateEstimate;
    get("reset").onclick=()=>{
      get("runs").value="1";get("fee").value=get("price").value="0";updateEstimate();
    };
    updateResources();
    get("cost-wait").hidden=true;
    get("cost-body").hidden=false;
  }
  function refresh(key,d){
    validate[key](d);
    data[key]=d;
    if(key==="follow"){
      for(const n of ["6","5"])get("old"+n).onclick=()=>{
        choose(["old5","old6"],"old"+n);
        put("follow-result",followup(d,"v"+n));
        put("stress",stress(d,"v"+n));
      };
      get("old6").onclick();
      put("follow-table",followTable(d));
      get("followup").hidden=false;
      return;
    } else if(key==="route"){
      put("paired",hero(d));
      put("route-detail",diagnostics(d));
      get("language").onclick=()=>updateRoute(false);
      get("action").onclick=()=>updateRoute(true);
      updateRoute(false);
    } else if(key==="gpu"){
      get("hardware").textContent=d.models.q3.setup.device;
      for(const k of Object.keys(arms))get(k).onclick=()=>updateArm(k);
      updateArm(arm);addWorkloads();
    } else if(key==="pqa"){
      get("label").onchange=()=>put("pqa-chart",reading(d,get("label").value));
      put("duo",options(pairs.map(k=>[k,k.split("_vs_").map(x=>names[x]).join(" / ")])));
      get("duo").onchange=()=>put("overlap",overlap(d,get("duo").value));
      get("label").onchange();get("duo").onchange();
      updateReferences();addWorkloads();
    } else {
      put("references",references(d));
      put("reference",options(d.map((r,i)=>[i,r.short])));
      get("reference").value=String(Math.max(0,d.findIndex(x=>x.short==="GPT-4")));
      get("reference").onchange=updateReferences;
      get("ref-picker").hidden=!data.pqa;
      get("references").parentElement.open=!data.pqa;
      updateReferences();
    }
    get(key+"-wait").hidden=true;
    get(key+"-body").hidden=false;
  }
  return refresh;
}

if(typeof module!=="undefined"&&module.exports) {
  module.exports={validate,hero,slices,diagnostics,followup,followTable,stress,workflow,safety,reading,overlap,compareRef,references,
    resource,resourceChart,resourceDetails,rates,project,estimates,mount};
  return;
}
const state={};
const refresh=mount(document,state);
async function load([key,name]){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
  try{
    const response=await fetch("./evidence/"+name+".json",{signal:controller.signal,cache:"no-cache"});
    if(!response.ok)throw Error("Unavailable experiment");
    refresh(key,await response.json());
  } catch {
    delete state[key];
    if(key==="follow")return;
    document.getElementById(key+"-wait").textContent="This recorded comparison is unavailable. Reload to try again.";
  } finally {clearTimeout(timer);}
}
Promise.all(Object.entries(files).map(load)).then(()=>{
  if(!state.gpu&&!state.pqa)document.getElementById("cost-wait").textContent="No verified resource measurements are available.";
  if(["#routing","#gpu","#reading","#cost","#followup"].includes(location.hash))
    document.getElementById(location.hash.slice(1)).scrollIntoView();
});
})();
