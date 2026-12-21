"use strict";
(()=>{
  const ticks=[0,5,10,15,20,25,30,35,40,45,50,60,70,80];
  const modes={loss_gap:"Smallest probability gap",plus_one:"Extra weight for missed maybe",plus_two:"Double extra weight",v9_blend:"Add V9 evidence",v9_on_loss:"V9 gap on the same answers",loss_entropy:"Highest entropy",loss_one_minus_max:"Lowest top probability"};
  const ok=b=>{if(!b)throw Error("Invalid counts");};
  function measure([review,triage],key,pct){
    ok(ticks.includes(pct)&&Object.hasOwn(modes,key));
    const a=(["v9_on_loss","loss_entropy","loss_one_minus_max"].includes(key)?review:triage).models[key][pct],base=review.models.loss_gap[pct],b=triage.models.loss_gap[pct];
    for(const r of [a,base,b]){
      ok(r.kept+r.reviewed===500&&r.reviewed===5*pct&&r.correct+r.wrong===r.kept);
      ok(r.errors_caught+r.wrong===88&&r.correct<=412&&r.errors_caught<=r.reviewed);
      ok(r.missed_maybe>=0&&r.missed_maybe<=46&&r.missed_maybe<=r.wrong);
      ok(r.maybe_support>=r.missed_maybe&&r.maybe_support<=55&&Math.abs(r.accuracy-r.correct/r.kept)<1e-10);
      ok(r.wilson[0]<=r.accuracy&&r.wilson[1]>=r.accuracy);
    }
    for(const m of ["kept","reviewed","correct","wrong","missed_maybe","maybe_support"])ok(base[m]===b[m]);
    return {a,base,equal:base.wrong-a.wrong,weighted:base.wrong+base.missed_maybe-a.wrong-a.missed_maybe};
  }
  if(typeof module!=="undefined"&&module.exports){module.exports={ticks,modes,measure};return;}
  const el=id=>document.getElementById(id),set=(id,str)=>{el(id).textContent=str;};
  const rate=v=>(v*100).toFixed(1)+"%",delta=v=>v>0?"+"+v:String(v);
  function draw(data){
    const mode=el("triage13").value,pct=ticks[Number(el("budget13").value)];
    const {a,base,equal,weighted}=measure(data,mode,pct);
    el("budget13").setAttribute("aria-valuetext",pct+" percent, "+a.reviewed+" questions");
    set("percent13",pct+"% · "+a.reviewed+" of 500 referred");
    set("retained13",a.correct+" / "+a.kept);
    set("risk13",rate(a.accuracy)+" accuracy among retained answers, with "+rate(a.kept/500)+" coverage. Wilson interval "+rate(a.wilson[0])+"–"+rate(a.wilson[1])+".");
    set("unsafe13",a.wrong+" errors remain. The reference was “maybe” for "+a.maybe_support+" retained questions. The reader missed "+a.missed_maybe+" of them.");
    set("reviewsaved13",a.errors_caught+" of 88 errors referred");
    set("deferred13",(46-a.missed_maybe)+" of 46 missed “maybe” answers referred");
    set("reviewsame13",base.wrong+" errors would remain with the gap rule, including "+base.missed_maybe+" missed “maybe” answers.");
    set("weighted13","Change in errors caught vs the gap rule, at equal weight "+delta(equal)+", with missed “maybe” counted twice "+delta(weighted)+".");
    el("catch13").value=a.errors_caught;el("ambig13").value=46-a.missed_maybe;
  }
  Promise.all(["review","triage"].map(async key=>{
    const r=await fetch("./evidence/v13_"+key+".json",{credentials:"omit",mode:"same-origin",referrerPolicy:"no-referrer"});
    if(!r.ok)throw Error("Unavailable");return r.json();
  })).then(data=>{
    for(const [key,name] of Object.entries(modes)){
      for(const pct of ticks)measure(data,key,pct);
      const option=document.createElement("option");option.value=key;option.textContent=name;el("triage13").append(option);
    }
    el("triage13").value="loss_gap";
    el("triage13").addEventListener("change",()=>draw(data));
    el("budget13").addEventListener("input",()=>draw(data));
    draw(data);el("queue13").hidden=false;el("review13status").hidden=true;
  }).catch(()=>set("review13status","The review counts could not be verified. The full 500-question results remain separate."));
})();
