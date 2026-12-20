"use strict";
(()=>{
  const classes=["yes","no","maybe"],labels=["Accuracy","Macro F1","Balanced accuracy"];
  const metrics=["accuracy","macro_f1","balanced_accuracy"];
  const fmt=(k,x)=>k==="macro_f1"?x.toFixed(4):(x*100).toFixed(2)+"%";
  const delta=x=>(x>0?"+":"")+x;
  function compute(data,rule,name) {
    const [memory,matched,intl,smooth]=data;
    const ours=memory.models[rule],other=intl.panels.full.models[name],d=matched.models[rule];
    const pair=d.paired[name],x=pair.accuracy;
    const ok=b=>{if(!b)throw Error("A measurement failed validation");};
    ok(matched.protocol.n===500&&matched.protocol.draws===100000&&intl.protocol.peers.length===10);
    ok(ours.correct===x.both_correct+x.wins&&other.correct===x.both_correct+x.losses&&x.wins+x.losses+x.both_correct+x.neither_correct===500);
    ok(smooth.raw.correct===memory.models.loss.correct&&smooth.raw.correct===smooth.smooth.correct);
    const counts=classes.map(k=>ours.by_class[k].true_positive-other.by_class[k].correct);
    ok(counts.reduce((a,b)=>a+b,0)===x.net);
    const values=metrics.map((k,i)=>{
      const metric=k==="balanced_accuracy"?"balanced":k;
      const a=ours[metric],b=other[k],p=pair[k].p_holm_72;
      ok(Math.abs(a-b-(i===0?x.difference_pp/100:pair[k].difference))<1e-9&&p>=0&&p<=1);
      const rank=1+intl.protocol.peers.filter(m=>intl.panels.full.models[m][k]>a).length;
      const h=d.bootstrap[k];
      ok(h.ours_first_alone+h.ours_first_shared===h.rank_count[0]);
      return {label:labels[i],local:fmt(k,a),peer:fmt(k,b),p:p.toFixed(4),rank,alone:fmt("accuracy",h.ours_first_alone/100000)};
    });
    return {ours,other,x,values,counts};
  }
  if(typeof module!=="undefined"&&module.exports){module.exports={compute};return;}
  const el=id=>document.getElementById(id);
  const put=(id,text)=>{el(id).textContent=text;};
  function render(data){
    const r=el("memory13rule").value,m=el("memory13peer").value;
    const {ours,other,x,values,counts}=compute(data,r,m);
    put("memory13lead",ours.correct+" / 500");
    put("memory13ref",m+" got "+other.correct+" correct. The net difference was "+delta(x.net)+" for the selected rule.");
    put("memory13switch","Only the selected rule was correct on "+x.wins+". Only "+m+" was correct on "+x.losses+". Both missed "+x.neither_correct+".");
    put("memory13class",counts.map((n,i)=>classes[i]+"  "+delta(n)).join("    ·    "));
    put("memory13name",m);
    put("memory13size",r==="loss"?"64 neighbors · reader probabilities":"32 neighbors · hidden states");
    put("memory13maybe",ours.by_class.maybe.true_positive+" of 55 mixed answers identified. The V9 baseline identified 11.");
    const body=el("memory13rows");
    body.replaceChildren();
    for(const v of values){
      const tr=document.createElement("tr");
      for(const [i,val] of [v.label,v.local,v.peer,v.p,v.rank+" / 11",v.alone].entries()){
        const c=document.createElement(i?"td":"th");if(!i)c.scope="row";
        c.textContent=val;tr.append(c);
      }
      body.append(tr);
    }
    const note=values.filter(v=>Number(v.p)<.05).map(v=>v.label);
    put("memory13note",note.length?"Differences passing the exploratory Holm correction for this comparison: "+note.join(", ")+".":"No difference against this comparator passed the exploratory Holm correction.");
  }
  const read=async key=>{
    const r=await fetch("./evidence/"+key+".json",{credentials:"omit",mode:"same-origin",referrerPolicy:"no-referrer"});
    if(!r.ok)throw Error("Missing evidence");return r.json();
  };
  Promise.all(["v13_memory","v13_matched","v13_international","v13_smooth"].map(read)).then(data=>{
    const box=el("memory13peer");
    for(const name of [...data[2].protocol.peers,"Peer plurality","V9"]){
      const option=document.createElement("option");option.textContent=name;option.value=name;box.append(option);
      for(const rule of ["loss","primary"])compute(data,rule,name);
    }
    box.value="Qwen 3.7 Plus";
    for(const id of ["memory13rule","memory13peer"])el(id).addEventListener("change",()=>render(data));
    render(data);el("memory13body").hidden=false;el("memory13status").hidden=true;
  }).catch(()=>{put("memory13status","The retrieval study could not be verified. The V9 results below are separate.");});
})();
