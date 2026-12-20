// The only request is for the archived benchmark. Workload estimates stay on this page.
(() => {
"use strict";
const methods = {
  raw:   ["Qwen planner", "Qwen proposes each step. Access checks block invalid requests."],
  memo:  ["Qwen + reuse", "Reuse Qwen’s suggestion for an identical planning input in this pass."],
  guard: ["Verified Qwen", "Reject invalid requests first. Check each Qwen suggestion against the rules."],
  both:  ["Verification + reuse", "Reject invalid requests first. Reuse exact matches and verify every suggestion."],
  rules: ["Rules only", "Apply the same policy directly. All tool calls run without asking Qwen."]
};
const short = (x, digits=0) => x.toLocaleString("en-US",{maximumFractionDigits:digits});
const pct = (x,n) => short(100*x/n,1)+"%";
const usd = x => x>0 && x<1e-6 ? "under $0.000001" :
  x.toLocaleString("en-US",{style:"currency",currency:"USD",maximumFractionDigits:x>0 && x<0.01?6:4});
const count = n => Number.isSafeInteger(n) && n>=0;
const measured = n => Number.isFinite(n) && n>=0;
const inputsMax = 1000000;
const recorded = "./evidence/v5_systems.json";

function validate(s) {
  if(!s || ![s.runs,s.tasks,s.allowed,s.blocked].every(n=>count(n)&&n>0) ||
     s.tasks!==s.allowed+s.blocked || typeof s.device!=="string" || !s.device.trim() ||
     !Array.isArray(s.arms) || s.arms.length!==Object.keys(methods).length)
    throw Error("Missing study fields or invalid task denominator");
  const ids=new Set();
  for(const a of s.arms) {
    if(!a || !Object.hasOwn(methods,a.id) || ids.has(a.id)) throw Error("Invalid workflow");
    ids.add(a.id);
    if(![a.complete,a.denied,a.stops,a.calls,a.tool_calls,a.corrections].every(count) ||
       a.complete>s.tasks || a.denied>s.blocked || a.stops>s.allowed || a.complete<a.denied ||
       a.complete>a.denied+a.stops || (a.id==="rules" && a.calls!==0))
      throw Error("Invalid workflow counts");
    if(![a.median_ms,a.p95_ms,a.seconds].every(measured) || a.seconds===0 ||
       a.p95_ms<a.median_ms || ![a.wh,a.peak_mib].every(n=>n===null || measured(n)))
      throw Error("Invalid resource measurement");
  }
  return s;
}

function scenario(passes,fee,price) {
  if([passes,fee,price].some(x=>typeof x==="string" && !x.trim())) return null;
  const [k,f,p]=[passes,fee,price].map(Number);
  if(!count(k) || k<1 || ![f,p].every(measured) || Math.max(k,f,p)>inputsMax) return null;
  return {passes:k,fee:f,price:p};
}

function project(arm,{passes,fee,price}) {
  const calls=arm.calls*passes;
  const seconds=arm.seconds*passes;
  const wh=arm.wh===null?null:arm.wh*passes;
  const callCost=calls*fee/1000;
  const powerCost=price===0?0:wh===null?null:wh*price/1000;
  return {calls,seconds,wh,callCost,powerCost,total:powerCost===null?null:callCost+powerCost};
}

function duration(s) {
  if(s<60) return short(s,2)+" s";
  if(s<3600) return short(s/60,2)+" min";
  return short(s/3600,2)+" h";
}
function energy(w) {
  if(w===null) return "Unavailable";
  if(w>0 && w<0.0001) return "Under 0.0001 Wh";
  return w>=1000 ? short(w/1000,3)+" kWh" : short(w,4)+" Wh";
}
const unavailable = "Unavailable";
function chart(s,a,b,safety) {
  // Each row has a shared scale. Fractions use the full applicable denominator.
  const ratio=n=>x=>short(x)+" / "+short(n);
  const success=x=>ratio(s.tasks)(x)+" · "+pct(x,s.tasks);
  const ms=x=>short(x,2)+" ms";
  const rows=[["Workflow success","complete",success,s.tasks]];
  if(safety) rows.push(
    ["Correct denials","denied",ratio(s.blocked),s.blocked],
    ["Human review stops","stops",ratio(s.allowed),s.allowed],
    ["Route corrections","corrections",x=>short(x)],
    ["GPU energy","wh",energy],
    ["Peak GPU memory¹","peak_mib",x=>short(x,1)+" MiB"]);
  else rows.push(
    ["Model calls","calls",x=>short(x)],
    ["MCP tool calls","tool_calls",x=>short(x)],
    ["Median response","median_ms",ms],
    ["95th percentile","p95_ms",ms],
    ["Whole pass","seconds",x=>short(x,2)+" s"]);

  function row([title,key,format,limit]) {
    const max=limit || Math.max(a[key]??0,b[key]??0,Number.EPSILON);
    const cell=(arm,side)=>{
      const x=arm[key];
      const value=x===null?unavailable:format(x);
      const bar=x===null?"":`<span class="sys-track" aria-hidden="true"><i style="width:${100*(x/max)}%"></i></span>`;
      return `<div role="cell" class="sys-val sys-${side}"><b>${value}</b>${bar}</div>`;
    };
    return `<div role="row" class="sys-row"><div role="rowheader">${title}</div>${cell(a,"a")}${cell(b,"b")}</div>`;
  }
  const foot=safety?
    "Only verified planners override suggestions. A zero for an unverified planner says nothing about route errors. ¹ Sampled peak across the entire GPU. Board energy includes other activity. Qwen stayed loaded even for rules.":
    "Success requires the expected outcome, including correct refusals. Latencies include all requests after warmup. Call counts and elapsed time cover one full pass.";
  return `<div role="table" aria-label="Measured workflow comparison">
    <div role="row" class="sr"><div role="columnheader">Measure</div>
    <div role="columnheader">A · ${methods[a.id][0]}</div><div role="columnheader">B · ${methods[b.id][0]}</div></div>
    ${rows.map(row).join("")}</div><p class="footnote sys-chart-caption">${foot}</p>`;
}

function difference(a,b) {
  const outcomes=b.complete-a.complete, calls=b.calls-a.calls;
  const completions=outcomes===0?"the same number of workflows":
    short(Math.abs(outcomes))+(outcomes>0?" more":" fewer")+(Math.abs(outcomes)===1?" workflow":" workflows");
  const use=calls===0?"the same number of model calls":
    short(Math.abs(calls))+(calls>0?" more":" fewer")+(Math.abs(calls)===1?" model call":" model calls");
  return "Compared with A, B completed "+completions+" and used "+use+" per pass.";
}

function estimates(s,a,b,rates) {
  if(!rates) return '<p class="sys-invalid">Enter 1 to 1,000,000 whole passes and rates from 0 to 1,000,000 USD.</p>';
  const A=project(a,rates), B=project(b,rates);
  const value=x=>x===null?unavailable:usd(x);
  function column(arm,result,side) {
    return `<div class="sys-est sys-${side.toLowerCase()}">
      <p><b>${side}</b> ${methods[arm.id][0]}</p>
      <strong>${value(result.total)}</strong>
      <p>${short(result.calls)} model calls · ${energy(result.wh)} · ${duration(result.seconds)}</p>
      <p>Calls ${value(result.callCost)} &nbsp; / &nbsp; GPU ${value(result.powerCost)}</p>
    </div>`;
  }
  let note;
  if(A.total===null || B.total===null) note="A GPU reading is missing. Set electricity to zero to compare call fees alone.";
  else if(!rates.fee && !rates.price) note="Both rates start at zero. Enter your rates to compare costs.";
  else if(A.total===B.total) note="Both workflows have the same estimated variable cost.";
  else note=`B would cost ${usd(Math.abs(A.total-B.total))} ${B.total<A.total?"less":"more"} than A.`;
  return `<div class="sys-estimates">${column(a,A,"A")}${column(b,B,"B")}</div>
    <p class="sys-saving"><b>${short(rates.passes*s.tasks)} tasks</b> &nbsp;·&nbsp; ${note}</p>`;
}

function mount(doc,s) {
  validate(s);
  const get=id=>doc.getElementById("sys-"+id);
  const left=get("a"), right=get("b"), speed=get("speed"), safety=get("safety");
  const passes=get("passes"), fee=get("fee"), price=get("price");
  const byId=Object.fromEntries(s.arms.map(a=>[a.id,a]));
  let a=byId.raw, b=byId.both, safetyView=false;
  const options=Object.entries(methods).map(([id,[name]])=>`<option value="${id}">${name}</option>`).join("");
  left.innerHTML=right.innerHTML=options;
  get("summary").textContent=`Pick two workflows. This GPU rerun uses the earlier CPU study’s ${s.tasks} structured requests (${s.allowed} valid, ${s.blocked} invalid or prohibited). Values are medians over ${s.runs} passes per workflow on ${s.device}.`;
  get("method").textContent="Four planners use local Qwen2.5 3B. The fifth applies the workflow rules directly. These checks measure whether the right tools and review steps ran. They cannot establish clinical accuracy."+
    (measured(s.startup_s)?` The separate ${short(s.startup_s,1)} s startup and warmup are excluded from every pass.`:"");
  const control=s.omitted_key_replay;
  if(control) {
    const fields=["none","gate_decision","gate_direction","challenger_direction"];
    if(!fields.every(f=>count(control[f]?.wrong) && control[f].wrong<=s.allowed))
      throw Error("Invalid cache replay count");
    const [full,decision,gate,challenger]=fields.map(f=>control[f].wrong);
    get("control").textContent=`Why exact matches matter. An offline replay reused the first correct route for each distinct input. Across ${s.allowed} valid requests it produced ${full} errors with the full key. Omitting the gate decision produced ${decision} errors, omitting the gate direction produced ${gate} and omitting the challenger direction produced ${challenger}. No replayed actions ran.`;
    get("control").hidden=false;
  }
  get("pass-label").textContent=`Passes of ${s.tasks} tasks`;
  function calculate() {
    const cfg=scenario(passes.value,fee.value,price.value);
    for(const f of [passes,fee,price]){
      const valid=f.value.trim()!=="" && measured(Number(f.value)) && Number(f.value)<=inputsMax &&
        (f!==passes || (count(Number(f.value)) && Number(f.value)>0));
      f.setAttribute("aria-invalid",String(!valid));
    }
    get("projection").innerHTML=estimates(s,a,b,cfg);
  }
  function render() {
    left.value=a.id;
    right.value=b.id;
    get("desc-a").textContent=methods[a.id][1];
    get("desc-b").textContent=methods[b.id][1];
    speed.setAttribute("aria-pressed",String(!safetyView));
    safety.setAttribute("aria-pressed",String(safetyView));
    get("chart").innerHTML=chart(s,a,b,safetyView);
    get("takeaway").textContent=difference(a,b);
    calculate();
  }
  left.onchange=()=>{
    if(left.value===b.id) b=a;
    a=byId[left.value];
    render();
  };
  right.onchange=()=>{
    if(right.value===a.id) a=b;
    b=byId[right.value];
    render();
  };
  speed.onclick=()=>{safetyView=false;render();};
  safety.onclick=()=>{safetyView=true;render();};
  for(const f of [passes,fee,price]) f.oninput=calculate;
  get("reset").onclick=()=>{
    passes.value="1";fee.value="0";price.value="0";calculate();
  };
  render();
  get("body").hidden=false;
}

if(typeof module!=="undefined" && module.exports) {
  module.exports={validate,scenario,project,difference,chart,estimates,mount};
  return;
}
// The surrounding validation page reveals #results after its independent fetch.
// A direct link must survive either order of arrival.
const page=document.getElementById("results");
function followLink() {
  if(location.hash==="#systems" && !page.hidden) document.getElementById("systems").scrollIntoView();
}
if(page.hidden && typeof MutationObserver!=="undefined") {
  const observer=new MutationObserver(()=>{
    if(!page.hidden){observer.disconnect();followLink();}
  });
  observer.observe(page,{attributes:true,attributeFilter:["hidden"]});
}
async function boot() {
  const error=document.getElementById("sys-error");
  const loading=document.getElementById("sys-loading");
  loading.hidden=false;
  error.hidden=true;
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),20000);
  try {
    const response=await fetch(recorded,{signal:controller.signal,cache:"no-cache"});
    if(!response.ok) throw Error("System study unavailable");
    mount(document,await response.json());
  } catch {
    error.hidden=false;
  } finally {
    clearTimeout(timer);
    loading.hidden=true;
    followLink();
  }
}
document.getElementById("sys-retry").onclick=boot;
boot();
})();
