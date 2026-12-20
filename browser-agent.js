/* Static deployment adapter. The only network requests read public assets. */
(()=>{
"use strict";
const base = new URL(".", document.currentScript?.src || document.baseURI);
const repo="https://github.com/VahidMonfared/fourth-core-live";
const evidence = new Map();
let model, study, v2, tonic, routing, world;
const about={
  grid:"Check local background", features:"Explain fusion weights", support:"Count observed and expected links",
  explain:"Read the decision rule", budget:"Compare fixed review capacity", phenotype:"Check sensitivity to sampling",
  neuron:"Ablate neural units", runtime:"Inspect the GPU benchmark", compare:"Compare model performance",
  external:"Verify transfer to breast cancer", stack:"Compare the two ranking policies", world:"Compare forecasts across studies",
  attribution:"Explain a case with the SHAP team",reliability:"Assess V4 evidence limits"
};
async function get(file) {
  const r=await fetch(new URL(file,base),{cache:"no-cache"});
  if(!r.ok) throw Error("Missing study asset. Please reload.");
  return r.json();
}
async function catalog(){
  [study,model,v2,tonic,routing]=await Promise.all([FourthStudy.catalog(),get("intent-model.json"),get("replay.json"),get("evidence/external.json"),get("evidence/routing.json")]);
  study.edge=true;
  const [data,limits,repeated]=await Promise.all([get("evidence/world.json"),get("evidence/world_limits.json"),get("evidence/thousand.json")]);
  const [v4,trained,local,checked]=await Promise.all(["v4","v4_model","v4_local","v4_audit"].map(f=>get("evidence/"+f+".json")));
  const [tree,shap]=await Promise.all([get("evidence/v4_tree.json"),get("evidence/v4_shap.json")]);
  world={data,limits,repeated,v4,trained,local,checked,tree,shap};
  study.figures.unshift(
    {title:"How many forecasts survive a stricter review?",url:"evidence/v4_summary.png",detail:"Tietscher breast IMC · 224 correct in 229 retained calls, 155 deferred. The retained set covers just five pair types out of 15."},
    {title:"When does the decision tree disagree?",url:"evidence/v4_tree.png",detail:"The depth-three student matches the teacher on 693 of 720 directions, yet shares only 277 of 384 slots. Use it to explain decisions."},
    {title:"Where do features interact in XGBoost?",url:"evidence/v4_interactions.png",detail:"Native TreeSHAP for the separate XGBoost comparator. Effects explain model margins and do not establish biological mechanisms."});
  study.sources.push({title:"Tietscher et al. · Breast IMC study",url:"https://doi.org/10.1038/s41467-022-35238-w"},
      {title:"PATH samples · public protein IMC data",url:"https://doi.org/10.5281/zenodo.4911135"});
  study.figures.push(
    {title:"When does adding spatial information help?",url:"evidence/thousand.png",detail:"In 1,000 matched training and test splits, adding contacts improved the phenotype ranking 658 times, tied 165 times and worsened it 177 times. The same 35 participants recur across splits."},
    {title:"What transfers to melanoma?",url:"evidence/world.png",detail:"A new test in 18 people. The three-state model made one more correct forecast than the simple update in 576 review slots. The difference is uncertain."},
    {title:"How much does spatial information add?",url:"evidence/phenotype_world.png",detail:"Across 35 colorectal patients, adding spatial contacts correctly ordered five more patient pairs out of 306. Composition remains a strong baseline. This is a separate phenotype task."});
  study.sources.push({title:"Xiao et al. · PUCH melanoma IMC",url:"https://doi.org/10.1038/s43856-022-00197-2"},
    {title:"PUCH data · Zenodo",url:"https://doi.org/10.5281/zenodo.6838169"},
    {title:"COZIpy · reference implementation",url:"https://github.com/SchapiroLabor/COZIpy"});
  study.examples.push({title:"Extra review candidate",patient:"P01",pair:"CD4_CD8",hidden:"1_B"});
  study.figures.unshift(
    {title:"Does the rule travel?",url:"evidence/external.png",detail:"Independent TONIC transfer · 37 donors with primary breast tumor imaging. Agreement is conditional on which forecasts can be verified. The 69 uncheckable reports still count against yield."},
    {title:"What changes when a wrong call costs more?",url:"evidence/upgrade.png",detail:"A nested ensemble on the original 35 patients. At eight slots, prioritizing fewer errors reduced mistakes from 110 to 89 and increased uncheckable requests from 100 to 122. Simple pair models remain competitive."}
  );
  study.figures.splice(2,0,
    {title:"Can one region tip a prediction?",url:"evidence/three_core.png",detail:"Omitting a single region changed the predicted immune phenotype in 9 of 35 people. Recalculating all 1,225 earlier two- and four-core scores produced exactly the same values."},
    {title:"How fast can we rebuild the graphs?",url:"evidence/scaling.png",detail:"60 timed batches, 8 to 140 real regions, one to four CPU threads. All 796,950 numeric checks matched. This measures warm graph computation on a single laptop."});
  study.sources.push({title:"Greenwald, Nederlof et al. · TONIC, archived data v1",url:tonic.archive},
    {title:"Study methods, reproducibility and code",url:repo},
    {title:"SmolLM2 · open model card",url:"https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct"});
  return study;
}
function outside(q) {
  // PUCH is available only for an archived comparison. Preserve file and personal-data checks.
  return FourthScope.unsupported(/\bpuch\b/i.test(q)?q.replace(/\bmelanoma\b/ig,"PUCH"):q);
}
function worldQuery(q){return /\b(puch|three studies|three cohorts|common panel|three.state model)\b|سه مطالعه|سه مجموعه|سه گروه/i.test(q);}
function attributionQuery(q){return /\b(shap|shapley|feature deletion|review team|multi.agent)\b|شپ|حذف ویژگی/i.test(q);}
function evidenceQuery(q){return /\b(tietscher|v4|reliability|selective yield|distillation|surrogate tree)\b|قابلیت اعتماد|تقطیر/i.test(q);}
function resolve(question,current) {
  const q=question.normalize("NFKC").replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776));
  const initial=FourthRouter.plan(q,model);
  if (outside(q)||initial.reason==="Scope boundary"||worldQuery(q)||evidenceQuery(q)||(!attributionQuery(q)&&initial.topic==="refuse"))return current;
  const id=Array.from(q.matchAll(/\b(?:P|patient\s*#?\s*)0*(\d{1,3})\b/ig),m=>"P"+m[1].padStart(2,"0"));
  const region=Array.from(q.matchAll(/\b(\d+_[A-Za-z])\b/g),m=>m[1].toUpperCase());
  if(new Set(id).size>1 || new Set(region).size>1) throw Error("Use one study patient and one held-out core per question.");
  const patient = id[0] || (region.length ? study.patients.find(p=>p.cores.includes(region[0]))?.id : current.patient);
  const p=study.patients.find(p=>p.id===patient);
  if(!p || (region.length&&!p.cores.includes(region[0]))) throw Error("Choose a listed patient and a core from that patient.");
  const hidden=region[0] || (patient===current.patient ? current.hidden : p.cores.at(-1));
  let pair=current.pair;
  const tokens=Array.from(q.replace(/\b\d+_[A-Za-z]\b/g,"").replaceAll("_"," ").matchAll(/\b(B|CD[48]|mac(?:rophages?)?|tumou?r|stroma[l]?)\b/ig),m=>{
    const t=m[1].toLowerCase();
    return t.startsWith("mac")?"Mac":t.startsWith("tum")?"Tumor":t.startsWith("str")?"Stroma":t.toUpperCase();
  });
  if(tokens.length>2) throw Error("Select a single pair or name exactly two supported cell types.");
  if(tokens.length===2) pair=study.pairs.find(x=>x.a===tokens[0]&&x.b===tokens[1] || x.b===tokens[0]&&x.a===tokens[1]).id;
  if(tokens.length===1 && !pair.split("_").includes(tokens[0])) throw Error("Name the second cell type too, or select the pair from the menu.");
  return {patient,pair,hidden};
}
function percent(n){return (n*100).toFixed(2)+"%";}
function transfer(pair){
  const g=tonic.results.gate, v=tonic.results.vote, b=tonic.results.joint_8, c=tonic.results.fusion_8;
  const p=v2.pairs[pair];
  return "TONIC · "+tonic.n_patients+" donors, "+tonic.n_fields+" MIBI fields of primary breast tumors. The frozen rule agreed on "+g.correct.toLocaleString("en-US")+" of "+g.checked.toLocaleString("en-US")+" scorable forecasts ("+percent(g.accuracy)+", 95% donor interval "+g.accuracy_ci.map(percent).join("–")+"). It covered "+percent(g.coverage)+" of scorable cases. Voting on all scored "+percent(v.accuracy)+". "+(g.requested-g.checked)+" reports were uncheckable.\n\nWith eight slots per field, checkability × confidence delivered "+b.correct+" correct of "+b.requested+" vs "+c.correct+" for confidence alone. The advantage over a stronger pair baseline is uncertain.\n\n"+pair.replace("_"," × ")+" alone · "+p[0]+" correct of "+p[1]+" scorable reports, "+p[2]+" issued. Small subgroups are unstable. These results measure spatial agreement only.";
}
function stack(){
  const p=v2.policies;
  return "Eight slots per hidden core · 1,120 total. Outcomes below are correct / wrong / uncheckable.\n"+
    [["upgrade","Nested ensemble"],["wrong_averse","Higher error penalty"],["joint","Original logistic"],["simple","Pair prior"]].map(([k,t])=>t+"   "+[p[k].correct,p[k].wrong,p[k].uncheckable].join(" / ")).join("\n")+
    "\n\nThe ensemble improves on the original logistic ranking by two correct slots. That difference is inconclusive. Penalizing errors favors same-type pairs and leaves more slots unverifiable.";
}
function report(topic,pair) {return topic==="external"?transfer(pair):stack();}
function transferBudget(){
  const a=v2.transfer.upgrade,b=v2.transfer.update;
  return "TONIC · eight slots per field. The colorectal ensemble delivered "+a.correct+" correct of "+a.issued+" ("+percent(a.yield_all)+" yield), with "+a.wrong+" wrong and "+a.uncheckable+" uncheckable. A simple three-field update delivered "+b.correct+" correct ("+percent(b.yield_all)+"). The difference is uncertain. No model was fitted to TONIC.";
}
function rank(r,policy) {
  const order=policy==="averse"?4:3;
  return study.pairs.map(p=>{
    const a=v2.folds[r.hidden][p.id];
    return {pair:p.id,joint:a[2],rank:a[order]};
  }).sort((a,b)=>a.rank-b.rank).slice(0,8);
}
async function ask(request,preset,progress,preview) {
  const start=performance.now();
  const guard=!preset && outside(request.question);
  const route=preset?{topic:preset,reason:"Shortcut"}:guard?{topic:"refuse",reason:"Scope boundary"}:FourthRouter.plan(request.question,model);
  let topic=route.topic;
  if(!preset && route.reason!=="Scope boundary") {
    if (evidenceQuery(request.question)) topic="reliability";
    else if (attributionQuery(request.question)) topic="attribution";
    else if (worldQuery(request.question)) topic="world";
    else if (/\b(tonic|tnbc|transfer|external validation|external cohort)\b|اعتبارسنجی خارجی/i.test(request.question)) topic="external";
    else if (/\b(ensemble|v2|wrong.averse|stacking|error penalty)\b/i.test(request.question)) topic="stack";
  }
  const extra=["stack","external","world","reliability"].includes(topic);
  const data=await FourthStudy.ask(request,extra?"compare":topic==="attribution"?"audit":topic,preset?"Direct tool":"Local router");
  data.topic=topic;
  data.trace[0].detail=route.reason+" · "+topic+" · "+request.patient+" · "+request.pair;
  if(guard) data.answer="I can check the public study examples and compare archived results. I cannot process personal data, run outside workflows, or load other studies. Try 'How did the models perform on PUCH?'";
  if(topic==="attribution"){
    const packet=await FourthTeam.run(request,world.trained,world.local,FourthStudy.visibleInputs);
    data.answer=packet.answer;
    data.team=packet;
    if(!packet.unsupported)data.trace.splice(-1,0,...packet.trace);
    else data.trace.splice(-1,0,{tool:"V4 unavailable",detail:"No common macrophage panel. V1 audit only."});
  } else if(topic==="reliability"){
    data.answer=FourthReliability.answer(world,request.question);
    data.trace[0].detail="Study-level evidence · no individual case used";
    data.trace[1]={tool:about.reliability,detail:"Previously frozen rule · 37 TONIC training participants · independent IMC and held-out MIBI panels."};
  } else if(topic==="world"){
    data.panel=FourthChallenge.panelFor(request.question);
    data.answer=FourthChallenge.describe(world,data.panel);
    data.trace[0].detail="Archived benchmark · "+data.panel.cohort+" · "+data.panel.policy;
    data.trace[1]={tool:about.world,detail:"Eight slots per field · five common cell classes · 10,000 donor resamples."};
  } else if(extra){
    data.answer=report(topic,request.pair);
    if(topic==="external" && /eight|slots|budget|rank|ensemble|v2|ظرفیت|بودجه/i.test(request.question)) data.answer=transferBudget()+"\n\n"+data.answer;
    data.trace[1]={tool:about[topic],detail:topic==="stack"?"Archived nested patient-excluded scores.":"Aggregate only · independent TONIC archive · 5,000 donor resamples."};
  }
  if(topic==="phenotype"){
    data.answer+="\n\nWith three cores, AUROC was "+v2.three.roc_auc.toFixed(3)+". Omitting one region could change the classification of 9 of 35 people.";
    const {combined:a,composition:b}=world.repeated.methods;
    data.answer+="\n\nIn a separate test across "+world.repeated.n_splits.toLocaleString("en-US")+" overlapping splits of these 35 people, the four-core model had mean AUROC "+a.mean_auc.toFixed(3)+" versus "+b.mean_auc.toFixed(3)+" for composition alone. It improved in "+b.combined_wins+" splits, tied in "+b.ties+" and declined in "+b.combined_losses+".";
  }
  if(topic==="runtime"){
    const [one,,four]=v2.scaling;
    data.answer+="\n\nSeparate graph benchmark · 251,028 cells. One CPU thread took "+one.median_s.toFixed(3)+" s and four took "+four.median_s.toFixed(3)+" s (medians of five warm runs). Peak sampled process memory with four threads was "+four.max_sampled_mib.toFixed(1)+" MiB. Training and network time excluded.";
  }
  if(data.audit) {
    const [probability,qc,joint,rank8,averse]=v2.folds[request.hidden][request.pair];
    data.audit.second.v2={probability,qc,joint,rank8,averse};
    if(data.audit.decision==="defer" && qc>=.80 && Math.max(probability,1-probability)>=.80){
      data.audit.supplemental={direction:probability>=.5?"enriched":"depleted",qc,confidence:Math.max(probability,1-probability)};
      data.trace.splice(-1,0,{tool:"Flag for additional review",detail:"Both V2 estimates reached 80%. The original deferral stands."});
    }
    data.trace.splice(-1,0,{tool:"Replay the nested ensemble",detail:"Archived with "+request.patient+" excluded. Review priority "+rank8+"/21, or "+averse+"/21 with a higher error penalty."});
  }
  if(request.use_llm && topic!=="refuse" && !data.team?.unsupported){
    if (preview) preview(data);
    const menu=({"compare":["external","budget","phenotype","runtime"],"sources":["external","compare","budget"],"audit":["grid","features","support","explain"],"explain":["features","support","grid","neuron"]})[data.intent];
    const options=topic==="attribution"?[["drop","Omit one region"],["verify","Check evidence support"],["direction","Explain sign sensitivity"]]:
      topic==="reliability"?[["tree","Measure tree fidelity"],["sparse","Review sparse sampling"],["threshold","Check deferrals"]]:
      topic==="world"?[["cap","Explain the limit on checkable slots"],["diff","Require different cell types"],["pocket","Try the 45-count alternative"]]:menu.filter(k=>k!==topic).slice(0,3).map(k=>[k,about[k]]);
    try{
      const {select}=await import("./copilot.mjs?v=2");
      const chosen=await select(request.question,data.answer,options,progress);
      if(!options.some(([k])=>k===chosen.key)) throw Error("Unknown tool");
      const answer=topic==="attribution"?FourthTeam.follow(data.team,chosen.key):
        topic==="reliability"?FourthReliability.answer(world,"",chosen.key):
        topic==="world"?FourthChallenge.describe(world,data.panel,chosen.key):chosen.key==="external"?transfer(request.pair):
        topic==="external"&&chosen.key==="budget"?transferBudget():
        (topic==="external"?"Colorectal source study · ":"")+await FourthStudy.supplement(data.run,chosen.key);
      data.follow={...chosen,answer};
      data.engine="SmolLM2 · 135M + tools";
      data.trace.push({tool:"On-device SmolLM2",detail:chosen.choice+" · "+chosen.label+" · "+chosen.ms+" ms inference · numeric output supplied by tool. Relative token weights A/B/C "+chosen.relativeTokenWeights.map(x=>x.toFixed(3)).join(" / ")+". These are not probabilities of being correct.",ms:Math.round(performance.now()-start)});
    }catch(err){
      data.warning="SmolLM2 could not run on this device. The primary analysis used the local tools only. Check your connection and retry.";
      data.trace.push({tool:"LLM unavailable",detail:String(err.message).slice(0,160)});
    }
  }
  evidence.set(data.run,JSON.parse(JSON.stringify(data,(key,val)=>key==="cells"?undefined:val)));
  return data;
}
function record(run){
  const current=FourthStudy.record(run);
  return structuredClone({...current,runtime:"browser-v4",topic:evidence.get(run).topic,result:evidence.get(run),replay:v2.hashes,code:repo});
}
function curve(n){
  return [["upgrade","V2 · yield"],["wrong_averse","V2 · error penalty"],["update","Updated rates"],["joint","Live logistic"],["vote","Majority by margin"]].map(
    ([method,label])=>[label,...v2.curves[method][n]]);
}
globalThis.BrowserAgent={catalog,resolve,ask,rank,curve,record,review:FourthStudy.review,repo,about,benchmark:()=>routing,world:()=>world};
})();
