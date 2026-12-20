"use strict";
(async function(){
 const el=id=>document.getElementById(id);
 const pct=x=>(x*100).toFixed(1)+"%";
 const fixed=x=>x.toFixed(3);
 const text=(id,value)=>{el(id).textContent=value};
 const width=(a,b)=>pct(a)+"–"+pct(b);
 const cards={primary:"V11 · Learned correction",baseline:"V9 · Cost-sensitive",discount:"V9 · Original weights",contrast:"Context contrast",contrast_cost:"Contrast with class cost",no_text:"Without text cues",no_hidden:"Without state similarity",no_depth:"Without depth scores",scores:"Scores only",bio_student:"Learned BioGPT readout",full:"Fiorillo · Full context",bio:"BioGPT · Full context",bio_contrast:"BioGPT · Contrast",empty:"BioGPT · Question only"};
 const need=x=>{if(!x)throw Error("Inconsistent study tables")};
 const load=async name=>{const r=await fetch("./evidence/v11"+name+".json");need(r.ok);return r.json()};
 try{
  const [v,peers,audit,patch,repeat,balance]=await Promise.all(["","_peers","_audit","_patch","_repeat","_balance"].map(load));
  const pqa=v.panels.test;
  const options=Object.entries(peers.reference_correct).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  need(v.n===500&&peers.matched_ids_per_model===500&&options.length===10&&peers.local_predictions_sha256===pqa.seal.predictions);
  for(const [key,p] of Object.entries(v.panels)){
   need(p.seal.predictions===patch.source_seals[key].predictions&&p.models.bio.correct===patch.panels[key].full.correct);
  }
  for(const [name] of options){
   const option=document.createElement("option");
   option.textContent=option.value=name;
   el("peer").append(option);
  }
  el("peer").value=options[0][0];
  function compare(){
   const rule=el("local").value,name=el("peer").value;
   const rec=peers.models[rule],comp=rec.comparisons[name],right=peers.reference_correct[name];
   const counts=[comp.both_correct,comp.wins,comp.losses,comp.neither_correct];
   const labels=["Both right","Local only","Archive only","Both wrong"];
   const colors=["#76969f","#55e0bf","#ff9875","#f1e4c8"];
   need(counts.reduce((a,b)=>a+b)===500&&rec.correct===pqa.models[rule].correct&&rec.correct===counts[0]+counts[1]&&right===counts[0]+counts[2]);
   let dots="",legend="",i=0;
   counts.forEach((n,j)=>{
    for(let k=0;k<n;k++,i++){
     const x=10+i%25*20,y=6+Math.floor(i/25)*12.6;
     dots+='<circle cx="'+x+'" cy="'+y.toFixed(1)+'" r="4.7" fill="'+colors[j]+'"/>';
    }
    legend+='<div><i style="background:'+colors[j]+'"></i>'+labels[j]+'<b>'+n+'</b></div>';
   });
   el("dots").innerHTML=dots;
   el("legend").innerHTML=legend;
   text("delta",(comp.net>0?"+":"")+comp.difference_pp.toFixed(1)+" pp");
   const score=(title,n)=>'<div><span>'+title+'</span><strong>'+pct(n/500)+'</strong><span>'+n+' / 500</span></div>';
   el("scores").innerHTML=score(rule==="primary"?"V11 local":"V9 local",rec.correct)+score("Archived",right);
   text("headline",counts[1]+" right only locally, "+counts[2]+" only in the archive.");
   text("pairdetail","The two readers differed in correctness on "+(counts[1]+counts[2])+" questions. The exact paired p-value is "+fixed(comp.p_exact)+" and the Holm-adjusted value is "+fixed(comp.p_holm)+". "+(comp.p_holm<.05?"The adjusted difference meets the 0.05 cutoff.":"The adjusted difference falls short of statistical significance."));
   text("targets","The local 95% Wilson interval is "+width(...pqa.models[rule].wilson)+". A net gain of "+(411-rec.correct)+" answers would exceed the reported 82.0% for Medprompt. Reaching 85% takes "+(425-rec.correct)+".");
  }
  function panel(){
   const key=el("panel").value;
   const data=key==="test"?pqa:v.panels.transfer;
   const rows=key==="binary"?data.binary:data.models;
   const a=rows.primary,b=rows.baseline;
   need(Object.keys(rows).length===Object.keys(cards).length);
   text("panelinfo","Majority class "+pct(data.majority/500)+". V11 got "+a.correct+" right vs "+b.correct+" with V9. At a 0.80 score threshold, V11 kept "+a.gate.kept+" of 500 and got "+a.gate.correct+" right ("+pct(a.gate.accuracy)+" among those kept).");
   el("models").innerHTML=Object.entries(cards).map(([k,title])=>{
    const r=rows[k];
    need(r.correct===b.correct+r.paired.wins-r.paired.losses);
    return '<tr><th scope="row">'+title+'</th>'+[r.correct+"/500",pct(r.accuracy),fixed(r.macro_f1),r.paired.wins,r.paired.losses,fixed(r.nll)].map(x=>"<td>"+x+"</td>").join("")+"</tr>";
   }).join("");
  }
  function channels(){
   el("patch").innerHTML=["test","transfer"].map(key=>{
    const data=patch.panels[key],row=data.patches[el("size").value],x=row.target,r=row.random.flipped;
    const title=key==="test"?"PubMedQA":"BioASQ";
    return '<div class="paper"><h3>'+title+'</h3><span class="big">'+x.flipped+' answers changed</span>Random selections changed '+r.mean.toFixed(1)+' on average (range '+r.p025.toFixed(1)+'–'+r.p975.toFixed(1)+').<p>Correct answers went from '+data.full.correct+' to '+x.correct+' out of 500. The replacement fixed '+x.fixed+' errors and lost '+x.lost+' correct answers.</p></div>';
   }).join("");
  }
  const a=audit.archive,q=audit.coverage.test;
  need(a.reduce((sum,k)=>sum+k.n,0)===500&&q.found+q.missed===500-pqa.models.baseline.correct);
  const scale=120/Math.max(...a.map(j=>j.n));
  el("difficulty").innerHTML=a.map(j=>'<div title="'+j.both_miss+' shared misses out of '+j.n+'">'+j.n+'<span style="height:'+(scale*j.n)+'px"><b style="height:'+(scale*j.both_miss)+'px"></b></span>'+j.peer_correct+'</div>').join("");
  text("shared","All ten archived runs missed "+a[0].n+" questions. V9 answered "+a[0].baseline+" of these correctly and V11 answered "+a[0].primary+". Both missed "+a[0].both_miss+" and only "+a[0].flagged_both_miss+" of those were flagged for review.");
  el("queue").innerHTML='<span class="big">'+q.found+' of '+(q.found+q.missed)+' errors flagged</span>Reviewing '+q.flagged+' of 500 answers would surface '+pct(q.recall)+' of all V9 errors. A random queue of the same size would contain '+q.expected_random.toFixed(1)+' errors on average.';
  text("bound","Even with the key, choosing the better of V9 and V11 for each question could yield at most "+q.pair+"/500. With both standalone specialists also available, the ceiling rises to "+q.four+"/500. Neither ceiling is an achieved score.");
  const rep=repeat.full,first=v.panels.transfer.models.full;
  text("repeat","First panel "+first.correct+"/500 ("+pct(first.accuracy)+"). Follow-up "+rep.correct+"/"+rep.n+" ("+pct(rep.accuracy)+", 95% Wilson interval "+width(...repeat.wilson)+"). Always answering the majority class would score "+pct(repeat.majority/rep.n)+" on the follow-up. At the fixed 0.80 threshold the reader kept "+repeat.accepted.n+" answers and matched "+repeat.accepted.correct+" reference labels.");
  for(const [id,fn] of Object.entries({local:compare,peer:compare,panel,size:channels}))el(id).addEventListener("change",fn);
  function sensitivity(){
   const w=Number(el("weight").value),loss=[];
   text("penalty",w.toFixed(2));
   el("costs").innerHTML=["baseline","balanced"].map((k,j)=>{
    const r=balance[k],z=r.by_class;
    need(r.n===rep.n&&z.no.support===116&&z.yes.support===356);
    const value=w*(z.no.support-z.no.true_positive)+z.yes.support-z.yes.true_positive;
    loss.push(value);
    return '<div>Cutoff '+(j?"0.16":"0.50")+'<strong class="big">'+value.toFixed(2)+' penalty points</strong>'+pct(r.accuracy)+' accuracy · '+pct(r.balanced)+' balanced accuracy<br>“No” recall '+pct(z.no.recall)+' · precision '+pct(z.no.precision)+'</div>';
   }).join("");
   text("trade",Math.abs(loss[0]-loss[1])<1e-7?"At 1.05 the penalties are equal.":("The "+(loss[0]>loss[1]?"0.16":"0.50")+" cutoff incurs "+Math.abs(loss[0]-loss[1]).toFixed(2)+" fewer points. The break-even penalty is 1.05."));
  }
  el("weight").addEventListener("input",sensitivity);
  compare();panel();channels();sensitivity();
  el("loading").hidden=true;
  el("report").hidden=false;
 }catch(error){
  text("loading","Study tables could not be verified. Reload this page over HTTPS or open the score tables below.");
  console.error(error);
 }
})();
