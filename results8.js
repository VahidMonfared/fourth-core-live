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
if(typeof module!=="undefined"){module.exports={bars,validate,mosaic,tab};return;}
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
})();
