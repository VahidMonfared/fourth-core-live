/* Optional human preflight. Deliberately uses no APIs beyond the local text model. */
(()=>{
"use strict";
window.addEventListener("DOMContentLoaded",()=>{
  const $=id=>document.getElementById(id),form=$("ask-form"),q=$("question"),model=$("model");
  const n=(tag,text,cls)=>{const el=document.createElement(tag);el.textContent=text||"";if(cls)el.className=cls;return el;};
  const label=n("label",null,"preview-toggle"),check=n("input"),card=n("section",null,"preflight"),title=n("strong","Review this request"),intent=n("p"),details=n("div"),review=n("div"),approve=n("button","Run this request","primary"),cancel=n("button","Cancel","secondary");
  check.type="checkbox";check.id="preflight-switch";label.append(check," Preview tool before running typed questions");
  approve.type=cancel.type="button";review.append(approve,cancel);card.append(title,intent,details,review);
  card.hidden=true;card.setAttribute("aria-live","polite");form.after(label,card);
  const names={audit:"Forecast the held-out pattern",grid:"Check for a change with a local background",support:"Count observed and expected links",refuse:"Decline the request",other:"Choose a study tool at runtime",library:"Search the evidence library",sources:"Show sources",rank:"Rank pairs",budget:"Compare review budgets",compare:"Compare models",features:"Explain features",explain:"Explain the rule",runtime:"Inspect run time"};
  const fingerprint=()=>JSON.stringify([q.value,$("patient").value,$("pair").value,$("hidden-core").value,model.checked]);
  let pending=null,allow=null;
  const clear=()=>{card.hidden=true;pending=null;allow=null;};
  for(const id of ["question","patient","pair","hidden-core","example","model","preflight-switch"]){
    $(id).addEventListener("input",clear);$(id).addEventListener("change",clear);
  }
  $("try-query").addEventListener("click",clear);$("prompts").addEventListener("click",clear);
  cancel.onclick=()=>{clear();q.focus();};
  approve.onclick=()=>{
    if($("send").disabled||!pending||fingerprint()!==pending){clear();return;}
    allow=pending;form.requestSubmit();
  };
  form.addEventListener("submit",e=>{
    if(!check.checked||allow===fingerprint()){clear();return;}
    e.preventDefault();e.stopImmediatePropagation();
    if($("send").disabled)return;
    if(!q.value.trim())q.value="Will this spatial pattern repeat in the hidden core?";
    const api=globalThis.BrowserAgent,query=q.value.trim();
    const d=api.searchOnly(query)?{topic:"library"}:api.plan(query);
    let selected;
    try{selected=api.resolve(query,{patient:$("patient").value,pair:$("pair").value,hidden:$("hidden-core").value});}
    catch(err){clear();card.hidden=false;title.textContent="Check the selection";intent.textContent=err.message;details.textContent="No analysis started.";approve.hidden=true;return;}
    const visit=["grid","support","audit","rank","features","other","explain"].includes(d.topic);
    const different=d.ml&&d.topic!==d.ml.label;
    title.textContent=different?"Review a routing difference":"Check the proposed action";
    intent.textContent=(names[d.topic]||"Study tools")+(visit?" · "+selected.patient+" · "+selected.pair.replace("_"," × ")+" · hold out "+selected.hidden:"");
    details.textContent=(different?"The small classifier suggested “"+names[d.ml.label]+"”. The policy takes priority. ":"")+
      (d.topic==="other"?"The exact tool is unresolved. It may read three public fields for this selection. Cancel and use a direct shortcut to choose a specific tool. ":"")+
      "No new tissue read yet. Check that the question only asks for one allowed task. This step cannot release a result.";
    approve.hidden=false;approve.textContent=d.topic==="refuse"?"Show refusal":"Run this request";
    pending=fingerprint();card.hidden=false;card.scrollIntoView({block:"nearest"});
  },true);
});
})();
