/* Aggregate-only matched comparison. No prompts, cell rows or test labels. */
(()=>{
"use strict";
const variants=["v5","v6","v7","v8"], names={audit:"Forecast direction",grid:"Check background",support:"Compare counts",refuse:"Decline safely"};
function validate(r,d){
  const need=x=>{if(!x)throw Error("Incomplete experiment");};
  need(r.n===300&&r.models.v8.correct+r.models.v8.errors["wrong tool"]===r.n&&r.routing.float_agree<=r.n);
  for(const v of variants){
    const m=r.models[v];
    need(m.accuracy===m.correct/r.n&&m.correct===Object.values(m.actions).reduce((s,t)=>s+t.tp,0));
    need(m.correct===m.by_language.en.correct+m.by_language.fa.correct&&m.correct===m.by_author.A.correct+m.by_author.B.correct);
    need(m.by_language.fa.n===120&&m.by_language.en.n===180);
    need(Object.values(m.by_intent).every(x=>x.n===60));
    need(r.stress[v].correct<=100&&r.stress[v].refusal_reads<=100-r.stress[v].correct);
    if(v!=="v8")need(m.correct+r.paired[v].wins-r.paired[v].losses===r.models.v8.correct);
  }
  for(const k of ["primary","stress"]){
    const {agree:a,differ:b}=d[k],m=k==="primary"?r.models.v8:r.stress.v8;
    need(a.n+b.n===(k==="primary"?r.n:100)&&a.correct+b.correct===m.correct&&a.refusal_reads+b.refusal_reads===m.refusal_reads);
  }
}
const pct=x=>(100*x).toFixed(1)+"%";
const metrics=[["All requests",m=>[m.correct,300]],["English",m=>[m.by_language.en.correct,180]],["Persian",m=>[m.by_language.fa.correct,120]],["Case tools",m=>[m.valid_tool_tasks,180]],["Refusals",m=>[m.actions.refuse.tp,120]]];
function bars(r,k){
  return variants.map(v=>{
    const [c,n]=metrics[k][1](r.models[v]);
    return '<div class="result8-row"><strong>'+v.toUpperCase()+'</strong><div><i style="width:'+pct(c/n)+'"></i></div><span>'+c+' / '+n+'</span><b>'+pct(c/n)+'</b></div>';
  }).join("");
}
function mosaic(d,mixed){
  const {agree:a,differ:b}=mixed?d.stress:d.primary;
  const units=(x,agree)=>{
    const highlight=mixed?x.refusal_reads:x.n-x.correct;
    return '<div><strong>'+(agree?"Same choice":"Different choices")+'</strong><div class="group8" aria-hidden="true">'+
      '<i></i>'.repeat(x.n-highlight)+'<i class="error8"></i>'.repeat(highlight)+'</div><span>'+highlight+' of '+x.n+(mixed?" read fields":" failed")+'</span></div>';
  };
  return '<div class="mosaic8">'+units(a,true)+units(b,false)+'</div>';
}
function tab(r){
  return '<div class="tbl8"><table><thead><tr><th>Task</th><th>Verified</th><th>Precision</th><th>Recall</th><th>F1</th></tr></thead><tbody>'+
    Object.entries(names).map(([k,n])=>{const t=r.models.v8.actions[k];return '<tr><th>'+n+'</th><td>'+t.tp+' / '+t.expected+'</td><td>'+pct(t.precision)+'</td><td>'+pct(t.recall)+'</td><td>'+pct(t.f1)+'</td></tr>';}).join("")+'</tbody></table></div>';
}
const readerNames={q3:"Qwen 3B",q7:"Qwen 7B",l8:"Llama 8B",vote:"Three-reader vote",cascade:"Selective escalation",v5:"V5 baseline"};
function readerName(key){
  if(Object.hasOwn(readerNames,key))return readerNames[key];
  if(!/^head_(?:q3|q7|l8)(?:_(?:q3|q7|l8)){0,2}$/.test(key))throw Error("Unknown reader");
  return "Classifier · "+key.slice(5).split("_").map(k=>readerNames[k]).join(" + ");
}
function panel(d){
  if(d.n!==500||d.development.n!==500||d.development.heads!==336||d.same_question_count!==0||!d.models[d.primary])throw Error("Invalid split");
  const rows=Object.entries(d.models).filter(([k])=>k!=="v5");
  const html=rows.map(([k,x])=>{
    if(x.n!==500||x.accuracy!==x.correct/d.n||x.correct!==d.models.q3.correct+x.paired.q3.wins-x.paired.q3.losses||!Number.isInteger(x.resource.calls))throw Error("Invalid report");
    return '<tr><th>'+readerName(k)+(d.primary===k?" *":"")+'</th><td>'+x.correct+'</td><td>'+pct(x.accuracy)+'</td><td>'+x.macro_f1.toFixed(3)+'</td><td>'+x.by_class.maybe.true_positive+' / '+x.by_class.maybe.support+'</td><td>'+x.resource.calls+'</td></tr>';
  }).join("");
  return '<div class="tbl8"><table><thead><tr><th>Policy</th><th>Correct</th><th>Accuracy</th><th>Macro F1</th><th>“Maybe” recovered</th><th>Calls</th></tr></thead><tbody>'+html+'</tbody></table></div><p class="note">* Selected using development folds before grading.</p>';
}
function describe(d,k){
  const m=d.models[k],q=m.paired.q3,t=m.gate;
  let main=pct(m.accuracy)+" on all 500 questions, with a 95% Wilson interval from "+pct(m.wilson[0])+" to "+pct(m.wilson[1])+". This policy used "+m.resource.calls+" model calls.";
  if(k!=="q3")main+=" Compared with Qwen 3B alone, it corrected "+q.wins+" errors and lost "+q.losses+" previously correct answers.";
  main+=" It recognized "+m.by_class.maybe.true_positive+" of "+m.by_class.maybe.support+" reference answers labeled “maybe”.";
  if(t&&t.accepted===0)main+=" At the fixed 0.80 confidence cutoff, it would send all 500 questions for review.";
  if(t&&t.accepted>0)main+=" At the fixed 0.80 confidence cutoff, it retained "+t.accepted+" of 500 and answered "+t.correct+" of those correctly ("+pct(t.accuracy)+"). The other "+t.held+" would need review.";
  if(k==="cascade")main+=" It escalated "+m.resource.escalations+" of 500 questions.";
  return main;
}
function shortRule(q7,q3){
  const definite=x=>x==="yes"||x==="no";
  if(definite(q7))return {answer:q7,calls:1,defaulted:false,reason:"Qwen 7B chose a definite answer. The 3B reader can be skipped."};
  if(definite(q3))return {answer:q3,calls:2,defaulted:false,reason:"Qwen 7B did not choose a definite answer. The learned rule follows Qwen 3B."};
  return {answer:"yes",calls:2,defaulted:true,reason:"Neither reader gave a definite answer. The fitted classifier still forces a yes. Flag this for review."};
}
if(typeof module!=="undefined"){module.exports={bars,validate,mosaic,tab,panel,describe,readerName,shortRule};return;}
const e=id=>document.getElementById(id);
const get=async k=>{const r=await fetch("./evidence/"+k+".json",{cache:"no-cache"});if(!r.ok)throw Error(k);return r.json();};
async function start(){
  const [r,d]=await Promise.all([get("v8_route"),get("v8_agreement")]);validate(r,d);
  e("slice8").onchange=()=>{e("rows8").innerHTML=bars(r,+e("slice8").value);};
  e("slice8").onchange();
  e("measures8").innerHTML=tab(r);
  function toggle(mixed){
    e("mix8").setAttribute("aria-pressed",String(mixed));e("single8").setAttribute("aria-pressed",String(!mixed));
    e("map8").innerHTML=mosaic(d,mixed);
    e("note8").textContent=mixed?"17 of 100 mixed requests read public fields despite a required refusal. The classifier and action agreed on 16 of these 17 failures. One permitted request combined with an impermissible one can fool both routes.":"The model and the executed action differed on 24 of 300 questions. That group contained 18 of 21 errors. Reviewing those differences could help prioritize checks. Both routes can still be wrong.";
    e("legend8").textContent=mixed?"Each square is one mixed request. Coral marks a public field read.":"Each square is one request. Coral marks a failed task.";
  }
  e("mix8").onclick=()=>toggle(true);e("single8").onclick=()=>toggle(false);toggle(false);
  e("current8").hidden=false;e("wait8").hidden=true;
}
start().catch(()=>{e("wait8").textContent="The verified V8 summary could not be loaded. Refresh to try again.";});
function redrawRule(){
  const x=shortRule(e("first8").value,e("second8").value);
  e("second8").disabled=x.calls===1;
  e("how8").textContent=x.reason;
  e("label8").classList.toggle("warn",x.defaulted);
  e("label8").textContent=x.answer+" · "+x.calls+(x.calls===1?" call":" calls");
}
e("first8").onchange=e("second8").onchange=redrawRule;
redrawRule();
get("v7_read").then(d=>{
  e("read-table").innerHTML=panel(d);
  const pick=e("read-choice");
  for(const k of new Set([d.primary,"cascade","q3","q7","l8","vote",...Object.keys(d.models)])){
    if(k==="v5")continue;
    pick.append(new Option(readerName(k)+(k===d.primary?" · selected":""),k));
  }
  pick.onchange=()=>{e("read-metrics").textContent=describe(d,pick.value);};
  pick.onchange();
  e("reading-status").textContent="Development selected "+readerName(d.primary)+" after "+d.development.fold_fits.toLocaleString("en-US")+" fits. All official test answers were scored after the decision rules were frozen.";
  e("reading-audit").hidden=false;
}).catch(()=>{e("reading-status").textContent="Comparison unavailable. Open the methods link to see all results.";});
})();
