"use strict";
const byId = id => document.getElementById(id);
const write = (id, value) => { byId(id).textContent = value; };
const percent = n => n == null ? "—" : (100*n).toFixed(1) + "%";
const make = (name, text, cls) => {
  const e = document.createElement(name);
  if (text != null) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
function row(id, data, main=false) {
  const r = make("tr",null,main?"main":"");
  data.forEach((s,i)=>{
    const c = make(i?"td":"th",s);
    if (!i) c.scope="row";
    r.append(c);
  });
  byId(id).append(r);
}
function ribbon(d) {
  const svg=byId("ribbon");
  svg.replaceChildren();
  const draw=(tag,attr,txt)=>{
    const e=document.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [k,v] of Object.entries(attr))e.setAttribute(k,v);
    if(txt)e.textContent=txt;
    svg.append(e);
  };
  const word=(x,y,s,detail=false)=>draw("text",{x,y,class:detail?"detail":""},s);
  const scale=.316, wrong="#ff9a78",right="#5de0cc",n=d.n;
  const send=18, keep=send+n*scale+30, good=21, bad=good+404*scale+24;
  const band=(from,to,size,color,opacity)=>{
    const h=size*scale;
    draw("path",{d:["M 124",from,"C 265",from,290,to,424,to,"v",h,"C 290",to+h,265,from+h,124,from+h,"Z"].join(" "),fill:color,opacity});
    for(const [x,y] of [[117,from],[424,to]])draw("rect",{x,y,width:7,height:h,fill:color});
  };
  band(good+d.correct*scale,keep,d.retained_correct,right,.29);
  band(bad+d.errors*scale,keep+d.retained_correct*scale,96-d.errors,wrong,.65);
  band(good,send,d.correct,right,.65);
  band(bad,send+d.correct*scale,d.errors,wrong,.92);
  word(4,good+65,"404 right");word(4,bad+20,"96 wrong");
  word(446,Math.max(18,send+n*scale/2),"Review "+n);
  word(446,Math.max(39,send+n*scale/2+21),d.errors+" wrong",true);
  word(446,keep+d.retained*scale/2,"Leave "+d.retained);
  word(446,keep+d.retained*scale/2+21,(96-d.errors)+" wrong",true);
  svg.setAttribute("aria-label",d.correct+" correct and "+d.errors+" incorrect answers sent for review. "+d.retained_correct+" correct and "+(96-d.errors)+" incorrect answers remain.");
}
const METHODS={
  mean_entropy:"Rank by the entropy of the average probabilities. A close split between answers raises uncertainty even when every top answer agrees.",
  confidence:"Rank the original two-model answers from lowest to highest top probability.",
  ambiguity:"Put the highest probabilities for “maybe” first. A correct “maybe” can also enter this queue.",
  dispersion:"Rank by how much the three probability distributions differ, using Jensen–Shannon divergence.",
  disagreement_first:"Start with changed top answers, then use the two-model confidence to break ties."
};
function simulate(panel,method) {
  const d=panel.methods[method], n=d.n, diff=d.errors-panel.methods.confidence.errors;
  write("method",METHODS[method]);
  write("found",d.errors+" / "+n);
  write("recall",percent(d.error_recall));
  write("advantage",method==="confidence" ? "Baseline for this budget. Random review would find "+(n*.192).toFixed(1)+" errors on average." :
        (diff===0?"Same error count as":Math.abs(diff)+" "+(diff>0?"more":"fewer")+" "+(Math.abs(diff)===1?"error":"errors")+" than")+" low confidence at the same budget.");
  write("remainder",(96-d.errors)+" errors remain among "+d.retained+" unchecked answers. This queue finds "+d.lift_over_random.toFixed(2)+"× the number expected from random review.");
  write("ideal",percent(d.ceiling_if_review_perfect/500));
  write("keep",percent(d.retained_accuracy));
  write("whatif", d.needed_correct_in_review>n ?
     "Even perfect review would leave the system "+(450-d.ceiling_if_review_perfect)+" correct answers short of 450." :
     "Reviewers would need to return at least "+d.needed_correct_in_review+" correct answers out of "+n+", a net gain of 46.");
  ribbon(d);
}
function run(full,review,pool,triage,risk,timing,ceiling,active) {
  const form=byId("choose");
  const update=()=>simulate(triage.panels.find(p=>p.n===Number(form.elements.budget.value)),byId("route").value);
  form.addEventListener("change",update);
  form.addEventListener("submit",e=>e.preventDefault());
  update();
  const g=triage.groups, f=triage.flips;
  write("flips","Removing headings changed "+f.heading.changed+" of 500 answers. Focusing on results changed "+f.subset.changed+" of "+f.subset.n+" shortened abstracts, fixing "+f.subset.gains+" answers and losing "+f.subset.losses+". The other "+f.fallback.n+" kept the full text.");
  write("stability","Even when all three readings agreed, the two-model rule missed "+g.stable.errors+" answers. A switch in top answer alone would flag just "+(96-g.stable.errors)+" of the 96 errors.");
  for (const [key,label] of [["stable","All agree"],["heading_changed","Headings only"],["focus_changed","Results only"],["both_changed","Both edits"]]) {
    const a=g[key],m=make("div",null,"metric");
    m.append(make("span",label),make("b",a.errors+" / "+a.n+" · "+percent(a.errors/a.n)));
    const t=make("div",null,"track"),b=make("span");
    b.style.width=percent(a.errors/a.n);t.append(b);byId("strata").append(m,t);
  }
  byId("strata").append(make("p","Small groups give imprecise rates. The counts above are wrong answers divided by group size.","small note"));
  const v=full.models, p=pool.models;
  const avg=risk.primary.test.all.observed;
  const classes=["yes","no","maybe"];
  const macro=classes.reduce((total,k)=>{
    const called=classes.reduce((n,l)=>n+avg.truth_by_action[l][k],0);
    return total+2*avg.by_reference[k].correct/(avg.by_reference[k].n+called);
  },0)/3;
  const simple={accuracy:avg.accuracy,correct:avg.correct,macro_f1:macro,by_class:{maybe:{
    true_positive:avg.by_reference.maybe.correct,predicted:avg.maybe_called,precision:avg.maybe_precision}}};
  const readers=[
    ["Question alone",v.question],["Full text · Fiorillo",v.canonical],["Without headings",v.noheader],
    ["Results focus",v.focus],["Three readings · 2∶1∶1",v.multiview],["Three readings · equal",simple],["Fitted classifier",v.local_head],
    ["V9 · Question discount",p.discount],["V9 · Higher weight for maybe",review.models.cost_only],
    ["V10 · Five inputs",p.pooled],["Five inputs, maybe ×3",p.pooled_x3],
    ["Without BioGPT",p.without_bio],["Without question discount",p.without_question],
    ["Geometric average with priors",p.anchor],["Fitted weights",p.adapted],["Fitted weights, maybe ×3",p.adapted_x3]
  ];
  for(const [label,m] of readers) {
    const b=m.by_class.maybe;
    row("allReaders",[label,m.correct,percent(m.accuracy),m.macro_f1.toFixed(3),b.predicted?percent(b.precision):"—",b.true_positive+" / 55"],m===p.pooled);
  }
  const paired=p.pooled.paired_discount;
  write("comparison","The main five-input rule changed "+paired.changed+" of the V9 discount decisions. Of these changes, "+paired.wins+" fixed an error and "+paired.losses+" introduced an error (paired exact p = "+paired.p.toFixed(3)+"). It scored "+p.pooled.correct+"/500, "+(450-p.pooled.correct)+" short of 90%.");
  const limits=ceiling.models;
  write("ceiling","Across all fixed class weights, the upper bounds are "+limits.discount.upper_correct+"/500 for the V9 discount rule, "+limits.pooled.upper_correct+"/500 for the five-input rule and "+limits.multiview.upper_correct+"/500 for the weighted three-view average. Reaching 90% requires 450.");
  write("matches",active.matching+" / 500 final labels matched");
  write("requests","After three shared passes, only "+active.requests.R+" questions needed the results view. Of those, "+active.requests.H+" also needed the version without headings.");
  const tally=active.combined;
  const change=(v,metric)=>percent(Math.abs(v))+(v>=0?" less ":" more ")+metric;
  write("saving","Across all five inputs we measured "+change(tally.change.wh,"GPU board energy")+" and "+change(tally.change.wall_s,"elapsed inference time")+". The two additional views alone used "+active.extra.conditional.wh.toFixed(2)+" Wh versus "+active.extra.eager.wh.toFixed(2)+" Wh.");
  for (const [label,c] of [["Three shared passes",active.common],["Two extra views · all",active.extra.eager],["Two extra views · conditional",active.extra.conditional],["Total · all",tally.eager],["Total · conditional",tally.conditional]]) {
    row("early",[label,c.n,c.wall_s.toFixed(1)+" s",c.cooling_s.toFixed(1)+" s",c.wh.toFixed(2)+" Wh"],c===tally.conditional);
  }
  const policy=risk.primary.test, q=policy.bounded, obs=q.observed;
  write("riskstory",q.cut===null?"No candidate met the development requirement. The main rule deferred every question.":
        "At "+q.cut.toFixed(2)+", accuracy among retained questions fell from "+percent(risk.primary.development.observed.bounded.accuracy)+" on development to "+percent(obs.accuracy)+" on the test. The rule kept "+obs.kept+" questions, got "+obs.correct+" right and deferred "+obs.deferred+". The one-sided 95% lower accuracy bound on the retained answers was "+percent(q.pointwise_lower)+".");
  const fixed=policy.fixed_080.observed;
  write("riskerror","At the preset 0.80 cutoff, "+fixed.by_reference.maybe.errors+" of the "+fixed.errors+" remaining errors were inconclusive references given a definite answer. The accuracy on retained questions was "+percent(fixed.accuracy)+" with a one-sided 95% lower bound of "+percent(policy.fixed_080.pointwise_lower)+".");
  for(const [k,label] of [["bounded","Lower bound"],["empirical","Point estimate"],["fixed_080","Fixed at 0.80"],["all","No deferral"]]) {
    const r=policy[k].observed, item=make("div");
    item.append(make("b",label),make("span",r.kept?percent(r.accuracy)+" accurate":"No answers kept"),make("p",r.correct+" correct of "+r.kept+" kept · "+percent(r.coverage)+" coverage","small"));
    byId("riskrows").append(item);
  }
  for (const [k,label] of [["canonical","Full text"],["question","Question alone"],["bio","BioGPT"]]) {
    const s=timing.shots[k], a=s.original_battery,b=s.ac;
    row("energy",[label,s.same_label+" / 500",a.wall_s.toFixed(1)+" s",b.wall_s.toFixed(1)+" s",a.wh.toFixed(2),b.wh.toFixed(2),b.peak_c+" °C"]);
  }
  const power=timing.totals, pauses=Object.values(timing.shots).reduce((acc,x)=>acc+x.ac.cooling_s,0);
  write("energyNote","The three AC passes took "+power.ac.sum_seconds.toFixed(1)+" s in total, including "+pauses.toFixed(1)+" s of cooling. The board used "+power.ac.sum_wh.toFixed(2)+" Wh on AC and "+power.original_battery.sum_wh.toFixed(2)+" Wh on battery.");
  const dec=timing.decoder_check,limit=dec.allow_one_tokenizer_row;
  write("decode","A separate BioGPT check found "+(dec.counts.stable||0)+" matching answer paths under greedy decoding. Allowing for all unresolved paths and one tokenizer difference, the upper bound is "+limit.max_correct+"/500. "+(limit.excludes_405?"These two factors alone cannot explain the gap from 379 to the published 405.":"This check cannot rule out those differences as an explanation for the published score."));
  byId("loading").hidden=true;
  byId("study").hidden=false;
}
const FILES=["v9_full","v9_review","v10_pool","v10_triage","v10_risk","v10_timing","v10_ceiling","v10_active"];
Promise.all(FILES.map(async name=>{
  const r=await fetch("./evidence/"+name+".json",{cache:"no-cache"});
  if(!r.ok)throw Error(name);
  return r.json();
})).then(data=>run(...data)).catch(()=>{
  write("loading","Recorded measurements could not be loaded. Check your connection and reload the page.");
});
