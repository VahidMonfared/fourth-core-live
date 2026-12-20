/* A bounded supervisor dispatches three policy-based agents.
   Each agent receives only its required tools. Human review stays outside the team. */
(()=>{
"use strict";
const pretty=pair=>pair.replace("_"," × ");
const pct=x=>(100*x).toFixed(1)+"%";
const fixed=x=>(x>=0?"+":"")+x.toFixed(3);
const names=["Directional balance","Checkability","Correct and checkable"];
const biggest=(rows,j)=>rows.reduce((a,b)=>Math.abs(a.values[j])>=Math.abs(b.values[j])?a:b);
function analyst({pair,observations},tools){
  const ranking=tools.score(observations),index=ranking.findIndex(item=>item.pair===pair);
  if(index===-1) throw Error("This panel cannot score that pair.");
  const best=ranking[index];
  return {role:"Analyst",pair,rank:index+1,p:best.p,direction:best.direction,score:best.score,
     action:index<8?"Shortlist":"Outside eight",needsReview:index>=8||best.score<.90};
}
function reviewer({draft,observations,ids},tools){
  const checks=ids.map((id,i)=>{
    const candidate=tools.rescore({pair:draft.pair,observations:observations.map(r=>r.filter((_,j)=>j!==i))});
    return {omitted:id,rank:candidate.rank,direction:candidate.direction,score:candidate.score};
  });
  const switches=checks.filter(x=>x.direction!==draft.direction);
  const crosses=checks.filter(x=>(draft.rank<=8)!==(x.rank<=8));
  const stable=!switches.length;
  return {role:"Reviewer",checks,stable,crosses:crosses.length,switches:switches.length,
    decision:(!draft.needsReview&&stable)?"Keep for review":"Defer",
    reason:draft.rank>8?"Outside this field’s top eight":draft.score<.90?"Below the 90% score threshold":!stable?"Direction changes on omission":"Score threshold met and direction survives all omissions",
    request:!stable?"direction":crosses.length?"priority":draft.score<.90?"support":"direction"};
}
function attribution({draft,challenge,archive},tools){
  const target={direction:0,support:1,priority:2}[challenge.request];
  const expected=[draft.p[1]-draft.p[0],1-draft.p[2],draft.score];
  const rows=archive.groups.map((key,i)=>({key,values:archive.rows[i].slice(0,3),removed:archive.rows[i].slice(3)}));
  const delta=expected.map((value,j)=>Math.abs(value-rows.reduce((s,r)=>s+r.values[j],archive.b[j])));
  if(rows.length!==5||!delta.every(x=>Number.isFinite(x)&&x<1e-6))throw Error("SHAP reconstruction failed. No attribution released.");
  const top=tools.importance(rows,target);
  return {role:"Explainer",focus:target,rows,baseline:archive.b,expected,residual:Math.max(...delta),
          top:top.key,change:top.values[target],without:top.removed[target]};
}
async function run(request,model,local,inputs){
  const {pair,hidden}=request;
  const i=model.pairs.indexOf(pair);
  if(i<0)return {unsupported:true,answer:"V4 uses five shared classes. The study lacks a comparable macrophage label. Select a non-macrophage pair to run the SHAP team. The original 21-pair audit remains available."};
  const {ids,observations}=await inputs(request,model.pairs);
  if(ids.includes(hidden)||ids.length!==3||new Set(ids).size!==3)throw Error("Invalid visible evidence.");
  const score=x=>FourthScore.rank(x,model);
  const draft=analyst({pair,observations},{score});
  const review=reviewer({draft,observations,ids},{rescore:job=>analyst(job,{score})});
  const audit=attribution({draft,challenge:review,archive:{b:local.b,groups:local.groups,rows:local.cases[hidden][i]}},{importance:biggest});
  const title=pretty(pair)+" · "+(draft.direction?"Enrichment":"Depletion")+" · "+draft.rank+" of 15";
  const answer=title+". Estimated correct and verifiable score "+pct(draft.score)+".\n\n"+review.decision+" · "+review.reason+". "+review.switches+"/3 omissions change direction, "+review.crosses+"/3 cross the eight-slot boundary.\n\n"+names[audit.focus]+" is most sensitive by |SHAP| to "+audit.top.toLowerCase()+" ("+fixed(audit.change)+"). V4 was trained on breast tissue. This is a transfer example in colorectal tissue. The original study decision remains separate.";
  const trace=[{tool:"Supervisor → Analyst",detail:"Use only "+ids.join(", ")+". Two-step forecast across 15 pairs. "+title+"."},
    {tool:"Reviewer → Analyst",detail:"Requested three leave-one-out reruns. "+review.checks.map(c=>c.omitted+" omitted → rank "+c.rank).join(" · ")},
    {tool:"Reviewer → Explainer",detail:"Check "+review.request+" using 32 exact coalitions and the 2,220-row training background."},
    {tool:"Supervisor · "+review.decision,detail:"All three SHAP sums verified. "+review.reason+". Human approval required to reveal."}];
  return {draft,review,audit,trace,answer,ids};
}
function follow(team,key){
  if(key==="drop")return team.review.checks.map(c=>"Without "+c.omitted+" · "+(c.direction?"enrichment":"depletion")+", rank "+c.rank+", "+pct(c.score)).join("\n");
  const j=key==="verify"?1:0;
  const row=biggest(team.audit.rows,j);
  return names[j]+" · "+row.key+" contributes "+fixed(row.values[j])+". Replacing that group with training values changes the output from "+fixed(team.audit.expected[j])+" to "+fixed(row.removed[j])+". This is model sensitivity.";
}
function show(parent,team){
  if(team.unsupported)return;
  const node=(tag,label,cls="")=>{const n=document.createElement(tag);n.className=cls;n.textContent=label;return n;};
  const panel=node("div","","explain-v4"),a=team.audit;
  panel.append(node("div","Analyst  →  Reviewer  →  Explainer","v4-role"));
  const select=node("select","");
  select.setAttribute("aria-label","SHAP output");
  names.forEach((n,j)=>{const option=node("option",n);option.value=j;select.append(option);});
  select.value=a.focus;
  const body=node("div",""), guide=node("p","","v4-note");
  function paint(){
    const j=Number(select.value);
    const ordered=[...a.rows].sort((x,y)=>Math.abs(y.values[j])-Math.abs(x.values[j]));
    body.replaceChildren(node("p","Baseline "+fixed(a.baseline[j])+" → case "+fixed(a.expected[j]),"v4-line"));
    const scale=Math.max(...ordered.map(r=>Math.abs(r.values[j])),.0001);
    for(const row of ordered){
      const v=row.values[j],q=node("div","","v4-effect"),t=node("span","","v4-track"),bar=node("i","","");
      const width=Math.abs(v)/scale*49;
      bar.style.width=width+"%";bar.style.left=(v>=0?50:50-width)+"%";
      bar.style.background=v>=0?"#087668":"#c05536";t.append(bar);
      q.append(node("span",row.key),t,node("b",Math.abs(v)<.0005?"0.000":fixed(v)));
      body.append(q);
    }
    const top=ordered[0];
    guide.textContent=(j===0?"Teal pushes toward enrichment and orange toward depletion. ":j===1?"Teal increases the chance of a checkable result. ":"Teal increases the estimated chance of a verifiable, correct result. ")+
        "Averaging over training values in place of "+top.key.toLowerCase()+" gives "+fixed(top.removed[j])+". Effects describe this model. They do not establish causation.";
  }
  select.onchange=paint;paint();
  const details=node("details","");details.append(node("summary","Inspect three reruns"));
  details.append(node("p",follow(team,"drop"),"answer"));
  panel.append(select,body,guide,details);parent.append(panel);
}
globalThis.FourthTeam=Object.freeze({run,follow,show});
})();
